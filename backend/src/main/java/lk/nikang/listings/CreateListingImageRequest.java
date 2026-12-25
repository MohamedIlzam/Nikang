package lk.nikang.listings;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lk.nikang.media.ImageSanitizer;

public record CreateListingImageRequest(
    @NotBlank(message = "Image object key is required.")
    @Size(max = 255)
    String objectKey,
    @Size(max = 160)
    String alt,
    @NotBlank(message = "Image content type is required.")
    String contentType,
    @Min(value = 1, message = "Image size must be greater than 0.")
    @Max(value = ImageSanitizer.MAX_FILE_SIZE_BYTES, message = "Image size cannot exceed 5 MB.")
    long sizeBytes
) {
}
