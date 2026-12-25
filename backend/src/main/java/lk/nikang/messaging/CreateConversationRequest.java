package lk.nikang.messaging;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateConversationRequest(
    UUID listingId,
    UUID wantedRequestId,
    UUID counterpartUserId,
    @NotBlank(message = "Initial message is required.")
    @Size(max = 1000, message = "Message must be at most 1000 characters.")
    String initialMessage
) {
}
