package lk.nikang.media;

import jakarta.annotation.PreDestroy;
import java.net.URI;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.ResponseBytes;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.HeadObjectRequest;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Request;
import software.amazon.awssdk.services.s3.model.ListObjectsV2Response;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;
import software.amazon.awssdk.services.s3.model.S3Object;

@Component
public class S3MediaObjectStore implements MediaObjectStore {

    private final MediaProperties properties;
    private volatile S3Client s3Client;

    public S3MediaObjectStore(MediaProperties properties) {
        this.properties = properties;
    }

    @Override
    public Optional<byte[]> getObject(String key) {
        try {
            ResponseBytes<GetObjectResponse> response = getClient().getObjectAsBytes(
                GetObjectRequest.builder()
                    .bucket(properties.bucket())
                    .key(key)
                    .build()
            );
            return Optional.of(response.asByteArray());
        } catch (NoSuchKeyException ex) {
            return Optional.empty();
        } catch (S3Exception ex) {
            if (ex.statusCode() == 404) {
                return Optional.empty();
            }
            throw ex;
        }
    }

    @Override
    public void putObject(String key, byte[] bytes, String contentType) {
        getClient().putObject(
            PutObjectRequest.builder()
                .bucket(properties.bucket())
                .key(key)
                .contentType(contentType)
                .contentLength((long) bytes.length)
                .build(),
            RequestBody.fromBytes(bytes)
        );
    }

    @Override
    public boolean exists(String key) {
        try {
            getClient().headObject(
                HeadObjectRequest.builder()
                    .bucket(properties.bucket())
                    .key(key)
                    .build()
            );
            return true;
        } catch (NoSuchKeyException ex) {
            return false;
        } catch (S3Exception ex) {
            if (ex.statusCode() == 404) {
                return false;
            }
            throw ex;
        }
    }

    @Override
    public void deleteObject(String key) {
        getClient().deleteObject(
            DeleteObjectRequest.builder()
                .bucket(properties.bucket())
                .key(key)
                .build()
        );
    }

    @Override
    public List<String> listKeysOlderThan(String prefix, Instant cutoff) {
        List<String> keys = new ArrayList<>();
        String continuationToken = null;
        do {
            ListObjectsV2Response response = getClient().listObjectsV2(
                ListObjectsV2Request.builder()
                    .bucket(properties.bucket())
                    .prefix(prefix)
                    .continuationToken(continuationToken)
                    .build()
            );
            for (S3Object obj : response.contents()) {
                if (obj.lastModified() != null && obj.lastModified().isBefore(cutoff)) {
                    keys.add(obj.key());
                }
            }
            continuationToken = response.isTruncated() ? response.nextContinuationToken() : null;
        } while (continuationToken != null);
        return keys;
    }

    private S3Client getClient() {
        S3Client current = this.s3Client;
        if (current == null) {
            synchronized (this) {
                current = this.s3Client;
                if (current == null) {
                    current = S3Client.builder()
                        .endpointOverride(URI.create(properties.endpoint()))
                        .region(Region.of(properties.region()))
                        .credentialsProvider(StaticCredentialsProvider.create(
                            AwsBasicCredentials.create(properties.accessKey(), properties.secretKey())
                        ))
                        .serviceConfiguration(S3Configuration.builder()
                            .pathStyleAccessEnabled(true)
                            .build())
                        .build();
                    this.s3Client = current;
                }
            }
        }
        return current;
    }

    @PreDestroy
    void closeClient() {
        S3Client current = this.s3Client;
        if (current != null) {
            current.close();
        }
    }
}
