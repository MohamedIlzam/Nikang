package lk.nikang.reservations;

import java.time.Instant;
import java.util.UUID;

public record ReservationResponse(
    UUID id,
    UUID listingId,
    UUID requestId,
    UUID requesterId,
    UUID giverId,
    ReservationStatus status,
    Instant scheduledAt,
    Instant expiresAt,
    Instant createdAt,
    Instant updatedAt
) {
}
