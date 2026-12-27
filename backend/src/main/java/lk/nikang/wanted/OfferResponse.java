package lk.nikang.wanted;

import java.time.Instant;
import java.util.UUID;

public record OfferResponse(
    UUID id,
    UUID requestId,
    String requestTitle,
    String itemSummary,
    String town,
    String availability,
    OfferStatus status,
    Instant createdAt
) {
}
