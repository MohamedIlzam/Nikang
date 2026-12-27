package lk.nikang.reservations;

import java.time.Instant;
import java.util.UUID;
import lk.nikang.users.PublicUserSummary;

public record ItemRequestResponse(
    UUID id,
    UUID itemId,
    UUID requesterId,
    PublicUserSummary requester,
    String note,
    ItemRequestStatus status,
    Instant createdAt,
    Instant updatedAt
) {
}
