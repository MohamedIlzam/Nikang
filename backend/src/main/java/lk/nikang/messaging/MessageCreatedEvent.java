package lk.nikang.messaging;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public record MessageCreatedEvent(
    List<UUID> participantIds,
    Map<String, Object> payload
) {
}
