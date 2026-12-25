package lk.nikang.media;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import javax.imageio.ImageIO;
import lk.nikang.shared.exception.BadRequestException;
import org.junit.jupiter.api.Test;

class ImageSanitizerTest {

    @Test
    void acceptsAndReencodesValidPngAndJpeg() throws IOException {
        byte[] pngBytes = createImageBytes("png");
        byte[] sanitizedPng = ImageSanitizer.stripMetadata(pngBytes, "image/png");
        assertThat(sanitizedPng).isNotEmpty();
        assertThat(sanitizedPng[0] & 0xFF).isEqualTo(0x89);

        byte[] jpgBytes = createImageBytes("jpg");
        byte[] sanitizedJpg = ImageSanitizer.stripMetadata(jpgBytes, "image/jpeg");
        assertThat(sanitizedJpg).isNotEmpty();
        assertThat(sanitizedJpg[0] & 0xFF).isEqualTo(0xFF);
        assertThat(sanitizedJpg[1] & 0xFF).isEqualTo(0xD8);
    }

    @Test
    void acceptsValidWebpMagicSignature() {
        byte[] webpHeader = new byte[] {
            'R', 'I', 'F', 'F', 0x24, 0x00, 0x00, 0x00,
            'W', 'E', 'B', 'P', 'V', 'P', '8', ' '
        };
        byte[] result = ImageSanitizer.stripMetadata(webpHeader, "image/webp");
        assertThat(result).isEqualTo(webpHeader);
    }

    @Test
    void rejectsUnsupportedMimeTypeAndMismatchedMagicBytes() throws IOException {
        assertThatThrownBy(() -> ImageSanitizer.validateMetadata("image/svg+xml", 128, ImageSanitizer.MAX_FILE_SIZE_BYTES))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("JPEG, PNG, and WebP");

        byte[] pngBytes = createImageBytes("png");
        assertThatThrownBy(() -> ImageSanitizer.validateMagicBytes(pngBytes, "image/jpeg"))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("signature");

        assertThatThrownBy(() -> ImageSanitizer.validateMetadata("image/png", ImageSanitizer.MAX_FILE_SIZE_BYTES + 1, ImageSanitizer.MAX_FILE_SIZE_BYTES))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("size");
    }

    @Test
    void rejectsOversizedPngDimensionsBeforeDecodingPixels() throws IOException {
        byte[] pngBytes = createImageBytes("png");
        // Tamper IHDR width (bytes 16..19) to 7000 px (> MAX_DIMENSION_PX 6000) without allocating huge bitmap
        ByteBuffer.wrap(pngBytes).putInt(16, 7000);
        assertThatThrownBy(() -> ImageSanitizer.stripMetadata(pngBytes, "image/png"))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("dimensions");
    }

    private byte[] createImageBytes(String format) throws IOException {
        BufferedImage img = new BufferedImage(4, 4, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(img, format, out);
        return out.toByteArray();
    }
}
