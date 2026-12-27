package lk.nikang.shared.api;

import java.time.Instant;
import java.util.Map;

/**
 * Consistent JSON error envelope aligned with frontend ApiError (frontend/src/lib/api/httpClient.ts).
 */
public record ApiErrorResponse(
    String code,
    String message,
    Instant timestamp,
    String requestId,
    Map<String, String> details
) {
    public static ApiErrorResponse of(String code, String message, String requestId) {
        return new ApiErrorResponse(code, message, Instant.now(), requestId, Map.of());
    }

    public static ApiErrorResponse of(String code, String message, String requestId, Map<String, String> details) {
        return new ApiErrorResponse(code, message, Instant.now(), requestId, details == null ? Map.of() : details);
    }
}
