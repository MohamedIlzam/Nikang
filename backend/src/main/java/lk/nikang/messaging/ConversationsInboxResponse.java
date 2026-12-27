package lk.nikang.messaging;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public record ConversationsInboxResponse(
    List<ConversationDto> messages,
    Map<UUID, List<MessageDto>> chatThreads
) {
}
