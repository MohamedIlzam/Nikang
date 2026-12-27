package lk.nikang.media;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PresignUploadRequest(
    @NotBlank(message = "Content type is required.")
    String contentType,
    @Min(value = 1, message = "File size must be greater than 0.")
    @Max(value = ImageSanitizer.MAX_FILE_SIZE_BYTES, message = "File size cannot exceed 5 MB.")
    long sizeBytes,
    @NotBlank(message = "Filename is required.")
    @Size(max = 255, message = "Filename is too long.")
    String filename
) {
}
