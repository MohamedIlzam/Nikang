package lk.nikang.wanted;

import java.time.Instant;
import java.util.UUID;
import lk.nikang.users.PublicUserSummary;

public record WantedRequestResponse(
    UUID id,
    String title,
    String category,
    String description,
    String town,
    String district,
    int radiusKm,
    PublicUserSummary requester,
    WantedStatus status,
    Instant neededByAt,
    String neededByLabel,
    Instant createdAt,
    boolean isMine
) {
}
