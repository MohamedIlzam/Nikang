package lk.nikang.listings;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public record CreateListingRequest(
    @NotBlank(message = "Title is required.")
    @Size(min = 3, max = 90, message = "Title must be between 3 and 90 characters.")
    String title,
    @NotBlank(message = "Description is required.")
    @Size(min = 10, max = 1200, message = "Description must be between 10 and 1200 characters.")
    String description,
    @NotBlank(message = "Category is required.")
    String category,
    @NotNull(message = "Condition is required.")
    ListingCondition condition,
    @NotBlank(message = "Town is required.")
    String town,
    boolean isUrgent,
    Instant deadlineAt,
    @Size(max = 140, message = "Handover spot must be at most 140 characters.")
    String handoverSpot,
    @Size(max = 400, message = "Pickup notes must be at most 400 characters.")
    String pickupNotes,
    @Size(max = 5, message = "At most 5 images are allowed per listing.")
    List<@Valid CreateListingImageRequest> images
) {
}
