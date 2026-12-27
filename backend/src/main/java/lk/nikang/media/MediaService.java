package lk.nikang.media;

import jakarta.annotation.PreDestroy;
import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lk.nikang.shared.exception.BadRequestException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedPutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

@Service
public class MediaService {

    public static final String STAGING_PREFIX = "staging/";
    public static final String PUBLISHED_PREFIX = "published/";

    private static final Logger log = LoggerFactory.getLogger(MediaService.class);

    private final MediaProperties properties;
    private final MediaObjectStore objectStore;
    private volatile S3Presigner presigner;

    public MediaService(MediaProperties properties, MediaObjectStore objectStore) {
        this.properties = properties;
        this.objectStore = objectStore;
    }

    public PresignUploadResponse presignUpload(UUID userId, PresignUploadRequest request) {
        String contentType = request.contentType().trim().toLowerCase();
        ImageSanitizer.validateMetadata(contentType, request.sizeBytes(), properties.maxFileSizeBytes());
        String ext = ImageSanitizer.extensionFor(contentType);

        String objectKey = STAGING_PREFIX + userId + "/" + UUID.randomUUID() + "." + ext;
        Duration expiry = Duration.ofMinutes(properties.presignExpiryMinutes());
        Instant expiresAt = Instant.now().plus(expiry);

        PutObjectRequest objectRequest = PutObjectRequest.builder()
            .bucket(properties.bucket())
            .key(objectKey)
            .contentType(contentType)
            .contentLength(request.sizeBytes())
            .build();

        PutObjectPresignRequest presignRequest = PutObjectPresignRequest.builder()
            .signatureDuration(expiry)
            .putObjectRequest(objectRequest)
            .build();

        PresignedPutObjectRequest presigned = getPresigner().presignPutObject(presignRequest);

        return new PresignUploadResponse(
            objectKey,
            presigned.url().toString(),
            buildPublicUrl(toPublishedKey(objectKey)),
            expiresAt,
            Map.of("Content-Type", contentType)
        );
    }

    /**
     * Verifies ownership, existence, magic signature, and image dimensions of a
     * staged upload, strips EXIF/GPS metadata, and publishes to the public
     * {@code published/} prefix. Retry-safe and idempotent.
     */
    public PublishedMedia publishStagedImage(
        String objectKey,
        UUID userId,
        String declaredContentType,
        long fallbackSizeBytes
    ) {
        if (objectKey == null || objectKey.isBlank() || userId == null
            || objectKey.contains("..") || objectKey.startsWith("/")) {
            throw new BadRequestException(
                "INVALID_IMAGE_KEY",
                "Image object key is invalid or does not belong to the current user."
            );
        }

        String normalizedKey = objectKey.trim();
        String contentType = declaredContentType == null ? "" : declaredContentType.trim().toLowerCase();
        ImageSanitizer.extensionFor(contentType);

        String userPublishedPrefix = PUBLISHED_PREFIX + userId + "/";
        String userStagingPrefix = STAGING_PREFIX + userId + "/";

        // Idempotent retry / edit retaining an already-published image owned by this user
        if (normalizedKey.startsWith(userPublishedPrefix) && hasAllowedExtension(normalizedKey)) {
            if (!objectStore.exists(normalizedKey)) {
                throw new BadRequestException(
                    "STAGED_IMAGE_NOT_FOUND",
                    "Referenced listing image does not exist in storage."
                );
            }
            return new PublishedMedia(normalizedKey, buildPublicUrl(normalizedKey), contentType, fallbackSizeBytes);
        }

        if (!normalizedKey.startsWith(userStagingPrefix) || !hasAllowedExtension(normalizedKey)) {
            throw new BadRequestException(
                "INVALID_IMAGE_KEY",
                "Image object key is invalid or does not belong to the current user."
            );
        }

        String publishedKey = toPublishedKey(normalizedKey);
        byte[] rawBytes = objectStore.getObject(normalizedKey).orElseGet(() -> {
            // If a prior retry already moved the object from staging -> published, reuse it
            return objectStore.getObject(publishedKey).orElse(null);
        });
        if (rawBytes == null) {
            throw new BadRequestException(
                "STAGED_IMAGE_NOT_FOUND",
                "Uploaded image was not found in staging storage."
            );
        }

        ImageSanitizer.validateMetadata(contentType, rawBytes.length, properties.maxFileSizeBytes());
        byte[] sanitized = ImageSanitizer.stripMetadata(rawBytes, contentType);
        objectStore.putObject(publishedKey, sanitized, contentType);

        try {
            objectStore.deleteObject(normalizedKey);
        } catch (RuntimeException ex) {
            log.warn("Failed to remove staged upload {} after publishing", normalizedKey, ex);
        }

        return new PublishedMedia(publishedKey, buildPublicUrl(publishedKey), contentType, sanitized.length);
    }

    public boolean isValidObjectKeyForUser(String objectKey, UUID userId) {
        if (objectKey == null || objectKey.isBlank() || userId == null) {
            return false;
        }
        if (objectKey.contains("..") || objectKey.startsWith("/")) {
            return false;
        }
        return (objectKey.startsWith(STAGING_PREFIX + userId + "/")
            || objectKey.startsWith(PUBLISHED_PREFIX + userId + "/"))
            && hasAllowedExtension(objectKey);
    }

    public void deleteObjectQuietly(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return;
        }
        try {
            objectStore.deleteObject(objectKey);
        } catch (RuntimeException ex) {
            log.warn("Failed to delete orphaned media object {}", objectKey, ex);
        }
    }

    public int cleanupAbandonedStaging(Duration maxAge) {
        Instant cutoff = Instant.now().minus(maxAge);
        List<String> staleKeys = objectStore.listKeysOlderThan(STAGING_PREFIX, cutoff);
        int deleted = 0;
        for (String key : staleKeys) {
            try {
                objectStore.deleteObject(key);
                deleted++;
            } catch (RuntimeException ex) {
                log.warn("Failed to delete abandoned staged upload {}", key, ex);
            }
        }
        return deleted;
    }

    public String buildPublicUrl(String objectKey) {
        String base = properties.publicBaseUrl();
        while (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        return base + "/" + objectKey;
    }

    private String toPublishedKey(String stagingKey) {
        if (stagingKey.startsWith(STAGING_PREFIX)) {
            return PUBLISHED_PREFIX + stagingKey.substring(STAGING_PREFIX.length());
        }
        return stagingKey;
    }

    private boolean hasAllowedExtension(String key) {
        return key.endsWith(".jpg") || key.endsWith(".png") || key.endsWith(".webp");
    }

    private S3Presigner getPresigner() {
        S3Presigner current = this.presigner;
        if (current == null) {
            synchronized (this) {
                current = this.presigner;
                if (current == null) {
                    current = S3Presigner.builder()
                        .endpointOverride(URI.create(properties.endpoint()))
                        .region(Region.of(properties.region()))
                        .credentialsProvider(StaticCredentialsProvider.create(
                            AwsBasicCredentials.create(properties.accessKey(), properties.secretKey())
                        ))
                        .serviceConfiguration(S3Configuration.builder()
                            .pathStyleAccessEnabled(true)
                            .build())
                        .build();
                    this.presigner = current;
                }
            }
        }
        return current;
    }

    @PreDestroy
    void closePresigner() {
        S3Presigner current = this.presigner;
        if (current != null) {
            current.close();
        }
    }
}
