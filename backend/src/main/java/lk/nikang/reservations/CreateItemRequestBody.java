package lk.nikang.reservations;

import jakarta.validation.constraints.Size;

public record CreateItemRequestBody(
    @Size(max = 400, message = "Request note must be at most 400 characters.")
    String note
) {
}
