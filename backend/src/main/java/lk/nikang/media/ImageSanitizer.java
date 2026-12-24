package lk.nikang.media;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Map;
import java.util.Set;
import javax.imageio.ImageIO;
import lk.nikang.shared.exception.BadRequestException;

public final class ImageSanitizer {

    public static final long MAX_FILE_SIZE_BYTES = 5L * 1024L * 1024L;

    public static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
        "image/jpeg",
        "image/png",
        "image/webp"
    );

    private static final Map<String, String> EXTENSIONS = Map.of(
        "image/jpeg", "jpg",
        "image/png", "png",
        "image/webp", "webp"
    );

    private ImageSanitizer() {
    }

    public static String extensionFor(String contentType) {
        String ext = EXTENSIONS.get(contentType);
        if (ext == null) {
            throw new BadRequestException(
                "UNSUPPORTED_IMAGE_TYPE",
                "Only JPEG, PNG, and WebP images are supported."
            );
        }
        return ext;
    }

    public static void validateMetadata(String contentType, long sizeBytes, long maxBytes) {
        extensionFor(contentType);
        if (sizeBytes <= 0 || sizeBytes > maxBytes) {
            throw new BadRequestException(
                "INVALID_IMAGE_SIZE",
                "Image size must be between 1 byte and " + (maxBytes / (1024 * 1024)) + " MB."
            );
        }
    }

    public static void validateMagicBytes(byte[] bytes, String contentType) {
        extensionFor(contentType);
        if (bytes == null || bytes.length < 12) {
            throw new BadRequestException("INVALID_IMAGE_CONTENT", "Image file is empty or corrupted.");
        }
        boolean matches = switch (contentType) {
            case "image/jpeg" -> isJpeg(bytes);
            case "image/png" -> isPng(bytes);
            case "image/webp" -> isWebp(bytes);
            default -> false;
        };
        if (!matches) {
            throw new BadRequestException(
                "IMAGE_CONTENT_MISMATCH",
                "Image file signature does not match declared content type."
            );
        }
    }

    /**
     * Re-encodes JPEG and PNG images via ImageIO to strip EXIF/GPS metadata.
     * WebP bytes are validated by magic signature and returned as-is because
     * the standard JDK ImageIO does not bundle a WebP encoder.
     */
    public static byte[] stripMetadata(byte[] bytes, String contentType) {
        validateMagicBytes(bytes, contentType);
        if ("image/webp".equals(contentType)) {
            return bytes;
        }
        try {
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(bytes));
            if (image == null) {
                throw new BadRequestException("INVALID_IMAGE_CONTENT", "Unable to decode image content.");
            }
            String formatName = "image/jpeg".equals(contentType) ? "jpg" : "png";
            ByteArrayOutputStream output = new ByteArrayOutputStream(bytes.length);
            if (!ImageIO.write(image, formatName, output)) {
                throw new BadRequestException("IMAGE_PROCESSING_FAILED", "Failed to sanitize image.");
            }
            return output.toByteArray();
        } catch (IOException ex) {
            throw new BadRequestException("IMAGE_PROCESSING_FAILED", "Failed to process image data.");
        }
    }

    private static boolean isJpeg(byte[] bytes) {
        return (bytes[0] & 0xFF) == 0xFF
            && (bytes[1] & 0xFF) == 0xD8
            && (bytes[2] & 0xFF) == 0xFF;
    }

    private static boolean isPng(byte[] bytes) {
        int[] header = {0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A};
        for (int i = 0; i < header.length; i++) {
            if ((bytes[i] & 0xFF) != header[i]) {
                return false;
            }
        }
        return true;
    }

    private static boolean isWebp(byte[] bytes) {
        return bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
            && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';
    }
}
