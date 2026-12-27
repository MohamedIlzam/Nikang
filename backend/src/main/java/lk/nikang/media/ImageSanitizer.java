package lk.nikang.media;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import lk.nikang.shared.exception.BadRequestException;

public final class ImageSanitizer {

    public static final long MAX_FILE_SIZE_BYTES = 5L * 1024L * 1024L;
    public static final int MAX_DIMENSION_PX = 6_000;
    public static final long MAX_TOTAL_PIXELS = 25_000_000L;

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
     * Checks image dimensions before full decoding to reject decompression bombs.
     * Re-encodes JPEG/PNG via ImageIO to strip EXIF/GPS metadata.
     * For WebP, validates VP8/VP8L/VP8X dimensions and strips EXIF/XMP/ICCP RIFF chunks
     * (standard JDK ImageIO does not bundle a WebP encoder).
     */
    public static byte[] stripMetadata(byte[] bytes, String contentType) {
        validateMagicBytes(bytes, contentType);
        if ("image/webp".equals(contentType)) {
            return sanitizeWebp(bytes);
        }
        validateDimensions(bytes);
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

    private static byte[] sanitizeWebp(byte[] bytes) {
        if (bytes.length < 20) {
            throw new BadRequestException("INVALID_IMAGE_CONTENT", "WebP image is truncated or corrupted.");
        }
        ByteArrayOutputStream chunks = new ByteArrayOutputStream(bytes.length);
        boolean dimensionsVerified = false;
        int offset = 12;

        while (offset + 8 <= bytes.length) {
            String fourcc = new String(bytes, offset, 4, java.nio.charset.StandardCharsets.US_ASCII);
            long chunkSize = readUInt32LE(bytes, offset + 4);
            long paddedSize = chunkSize + (chunkSize & 1L);
            if (chunkSize < 0 || offset + 8L + paddedSize > bytes.length) {
                throw new BadRequestException("INVALID_IMAGE_CONTENT", "WebP chunk length is invalid.");
            }
            int dataOffset = offset + 8;
            int chunkSizeInt = (int) chunkSize;

            if ("VP8X".equals(fourcc)) {
                if (chunkSizeInt < 10) {
                    throw new BadRequestException("INVALID_IMAGE_CONTENT", "Invalid VP8X header.");
                }
                int width = 1 + readUInt24LE(bytes, dataOffset + 4);
                int height = 1 + readUInt24LE(bytes, dataOffset + 7);
                assertSafeDimensions(width, height);
                dimensionsVerified = true;

                byte[] cleanChunk = new byte[8 + (int) paddedSize];
                System.arraycopy(bytes, offset, cleanChunk, 0, cleanChunk.length);
                // Clear ICC (0x20), EXIF (0x08), and XMP (0x04) metadata flags in VP8X
                cleanChunk[8] = (byte) (cleanChunk[8] & ~0x2C);
                chunks.writeBytes(cleanChunk);
            } else if ("VP8 ".equals(fourcc)) {
                if (chunkSizeInt < 10) {
                    throw new BadRequestException("INVALID_IMAGE_CONTENT", "Invalid VP8 bitstream chunk.");
                }
                if ((bytes[dataOffset + 3] & 0xFF) == 0x9D
                    && (bytes[dataOffset + 4] & 0xFF) == 0x01
                    && (bytes[dataOffset + 5] & 0xFF) == 0x2A) {
                    int width = readUInt16LE(bytes, dataOffset + 6) & 0x3FFF;
                    int height = readUInt16LE(bytes, dataOffset + 8) & 0x3FFF;
                    assertSafeDimensions(width, height);
                    dimensionsVerified = true;
                }
                chunks.write(bytes, offset, 8 + (int) paddedSize);
            } else if ("VP8L".equals(fourcc)) {
                if (chunkSizeInt < 5 || (bytes[dataOffset] & 0xFF) != 0x2F) {
                    throw new BadRequestException("INVALID_IMAGE_CONTENT", "Invalid VP8L bitstream chunk.");
                }
                int b1 = bytes[dataOffset + 1] & 0xFF;
                int b2 = bytes[dataOffset + 2] & 0xFF;
                int b3 = bytes[dataOffset + 3] & 0xFF;
                int b4 = bytes[dataOffset + 4] & 0xFF;
                int width = 1 + (((b2 & 0x3F) << 8) | b1);
                int height = 1 + (((b4 & 0x0F) << 10) | (b3 << 2) | ((b2 & 0xC0) >> 6));
                assertSafeDimensions(width, height);
                dimensionsVerified = true;
                chunks.write(bytes, offset, 8 + (int) paddedSize);
            } else if ("EXIF".equals(fourcc) || "XMP ".equals(fourcc) || "ICCP".equals(fourcc)) {
                // Drop metadata chunks to protect uploader privacy
            } else {
                chunks.write(bytes, offset, 8 + (int) paddedSize);
            }

            offset += 8 + (int) paddedSize;
        }

        if (!dimensionsVerified) {
            throw new BadRequestException("INVALID_IMAGE_CONTENT", "WebP dimensions could not be verified.");
        }

        byte[] payload = chunks.toByteArray();
        int riffSize = 4 + payload.length;
        byte[] result = new byte[12 + payload.length];
        result[0] = 'R';
        result[1] = 'I';
        result[2] = 'F';
        result[3] = 'F';
        writeUInt32LE(result, 4, riffSize);
        result[8] = 'W';
        result[9] = 'E';
        result[10] = 'B';
        result[11] = 'P';
        System.arraycopy(payload, 0, result, 12, payload.length);
        return result;
    }

    private static void assertSafeDimensions(int width, int height) {
        if (width <= 0 || height <= 0) {
            throw new BadRequestException("INVALID_IMAGE_CONTENT", "Image dimensions are invalid.");
        }
        if (width > MAX_DIMENSION_PX || height > MAX_DIMENSION_PX
            || (long) width * height > MAX_TOTAL_PIXELS) {
            throw new BadRequestException(
                "IMAGE_DIMENSIONS_EXCEEDED",
                "Image dimensions exceed allowed safety limits."
            );
        }
    }

    private static int readUInt16LE(byte[] b, int off) {
        return (b[off] & 0xFF) | ((b[off + 1] & 0xFF) << 8);
    }

    private static int readUInt24LE(byte[] b, int off) {
        return (b[off] & 0xFF) | ((b[off + 1] & 0xFF) << 8) | ((b[off + 2] & 0xFF) << 16);
    }

    private static long readUInt32LE(byte[] b, int off) {
        return (b[off] & 0xFFL)
            | ((b[off + 1] & 0xFFL) << 8)
            | ((b[off + 2] & 0xFFL) << 16)
            | ((b[off + 3] & 0xFFL) << 24);
    }

    private static void writeUInt32LE(byte[] b, int off, int value) {
        b[off] = (byte) (value & 0xFF);
        b[off + 1] = (byte) ((value >>> 8) & 0xFF);
        b[off + 2] = (byte) ((value >>> 16) & 0xFF);
        b[off + 3] = (byte) ((value >>> 24) & 0xFF);
    }

    private static void validateDimensions(byte[] bytes) {
        try (ImageInputStream iis = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
            if (iis == null) {
                throw new BadRequestException("INVALID_IMAGE_CONTENT", "Unable to read image stream.");
            }
            Iterator<ImageReader> readers = ImageIO.getImageReaders(iis);
            if (!readers.hasNext()) {
                throw new BadRequestException("INVALID_IMAGE_CONTENT", "Unsupported or corrupted image data.");
            }
            ImageReader reader = readers.next();
            try {
                reader.setInput(iis, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width <= 0 || height <= 0) {
                    throw new BadRequestException("INVALID_IMAGE_CONTENT", "Image dimensions are invalid.");
                }
                if (width > MAX_DIMENSION_PX || height > MAX_DIMENSION_PX
                    || (long) width * height > MAX_TOTAL_PIXELS) {
                    throw new BadRequestException(
                        "IMAGE_DIMENSIONS_EXCEEDED",
                        "Image dimensions exceed allowed safety limits."
                    );
                }
            } finally {
                reader.dispose();
            }
        } catch (IOException ex) {
            throw new BadRequestException("INVALID_IMAGE_CONTENT", "Failed to inspect image dimensions.");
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
