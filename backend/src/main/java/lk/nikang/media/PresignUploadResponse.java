package lk.nikang.media;

import java.time.Instant;
import java.util.Map;

public record PresignUploadResponse(
    String objectKey,
    String uploadUrl,
    String publicUrl,
    Instant expiresAt,
    Map<String, String> requiredHeaders
) {
}
