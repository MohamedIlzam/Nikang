package lk.nikang.listings;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lk.nikang.users.PublicUserSummary;

/**
 * Matches frontend MarketplaceItem contract.
 * privateHandover is null (and omitted from JSON) unless the viewer is the owner
 * or an accepted requester.
 */
public record ListingResponse(
    UUID id,
    String title,
    String summary,
    String description,
    String category,
    ListingCondition condition,
    ListingStatus status,
    boolean isUrgent,
    Instant deadlineAt,
    List<ListingImageDto> images,
    PublicLocationDto location,
    PrivateHandoverDto privateHandover,
    PublicUserSummary giver,
    Instant createdAt,
    Instant updatedAt,
    boolean isMine
) {
}
