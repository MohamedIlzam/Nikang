package lk.nikang.wanted;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public record CreateWantedRequest(
    @NotBlank(message = "Title is required.")
    @Size(min = 3, max = 90, message = "Title must be between 3 and 90 characters.")
    String title,
    @NotBlank(message = "Category is required.")
    String category,
    @NotBlank(message = "Description is required.")
    @Size(min = 10, max = 1200, message = "Description must be between 10 and 1200 characters.")
    String description,
    @NotBlank(message = "Town is required.")
    String town,
    @Min(value = 1, message = "Radius must be at least 1 km.")
    @Max(value = 200, message = "Radius cannot exceed 200 km.")
    Integer radiusKm,
    @Size(max = 80, message = "Needed-by label must be at most 80 characters.")
    String neededByLabel,
    Instant neededByAt
) {
}
