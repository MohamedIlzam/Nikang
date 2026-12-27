package lk.nikang.messaging;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ConversationDto(
    UUID id,
    UUID listingId,
    UUID wantedRequestId,
    String counterpartName,
    String itemTitle,
    String town,
    String lastMessage,
    Instant lastMessageAt,
    List<UUID> participantIds,
    List<UUID> unreadByParticipantIds,
    String type
) {
}
