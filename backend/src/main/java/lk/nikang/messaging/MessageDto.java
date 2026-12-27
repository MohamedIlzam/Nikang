package lk.nikang.messaging;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record MessageDto(
    UUID id,
    UUID conversationId,
    UUID senderId,
    String sender,
    String text,
    Instant createdAt,
    List<UUID> readByParticipantIds
) {
}
