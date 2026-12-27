package lk.nikang.listings;

import jakarta.validation.constraints.NotNull;

public record UpdateListingStatusRequest(
    @NotNull(message = "Status is required.")
    ListingStatus status
) {
}
