package lk.nikang.media;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "nikang.media")
public record MediaProperties(
    String endpoint,
    String publicBaseUrl,
    String region,
    String bucket,
    String accessKey,
    String secretKey,
    long maxFileSizeBytes,
    long presignExpiryMinutes
) {
}
