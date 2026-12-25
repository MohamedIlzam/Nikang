package lk.nikang.messaging;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SendMessageRequest(
    @NotBlank(message = "Message text is required.")
    @Size(max = 1000, message = "Message must be at most 1000 characters.")
    String text
) {
}
