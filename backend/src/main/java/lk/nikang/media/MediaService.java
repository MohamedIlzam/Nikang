package lk.nikang.media;

import jakarta.annotation.PreDestroy;
import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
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

    private final MediaProperties properties;
    private volatile S3Presigner presigner;

    public MediaService(MediaProperties properties) {
        this.properties = properties;
    }

    public PresignUploadResponse presignUpload(UUID userId, PresignUploadRequest request) {
        String contentType = request.contentType().trim().toLowerCase();
        ImageSanitizer.validateMetadata(contentType, request.sizeBytes(), properties.maxFileSizeBytes());
        String ext = ImageSanitizer.extensionFor(contentType);

        String objectKey = "listings/" + userId + "/" + UUID.randomUUID() + "." + ext;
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
            buildPublicUrl(objectKey),
            expiresAt,
            Map.of("Content-Type", contentType)
        );
    }

    public boolean isValidObjectKeyForUser(String objectKey, UUID userId) {
        if (objectKey == null || objectKey.isBlank() || userId == null) {
            return false;
        }
        if (objectKey.contains("..") || objectKey.startsWith("/")) {
            return false;
        }
        String prefix = "listings/" + userId + "/";
        return objectKey.startsWith(prefix)
            && (objectKey.endsWith(".jpg") || objectKey.endsWith(".png") || objectKey.endsWith(".webp"));
    }

    public String buildPublicUrl(String objectKey) {
        String base = properties.publicBaseUrl();
        while (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        return base + "/" + objectKey;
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
