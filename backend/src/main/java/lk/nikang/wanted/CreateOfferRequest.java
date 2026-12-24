package lk.nikang.wanted;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateOfferRequest(
    @NotBlank(message = "Item summary is required.")
    @Size(min = 3, max = 160, message = "Item summary must be between 3 and 160 characters.")
    String itemSummary,
    @NotBlank(message = "Town is required.")
    String town,
    @NotBlank(message = "Availability is required.")
    @Size(min = 3, max = 120, message = "Availability must be between 3 and 120 characters.")
    String availability
) {
}
