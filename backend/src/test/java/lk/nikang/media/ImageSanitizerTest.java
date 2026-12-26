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
    void sanitizesWebpStrippingMetadataAndRejectsOversizedDimensions() {
        byte[] validWebp = buildVp8xWebp(16, 16, true);
        byte[] sanitized = ImageSanitizer.stripMetadata(validWebp, "image/webp");
        String asAscii = new String(sanitized, java.nio.charset.StandardCharsets.US_ASCII);
        assertThat(asAscii).startsWith("RIFF").contains("WEBP").contains("VP8X");
        assertThat(asAscii).doesNotContain("EXIF").doesNotContain("XMP ");
        assertThat(sanitized[20] & 0x2C).isZero();

        byte[] bombWebp = buildVp8xWebp(7000, 16, false);
        assertThatThrownBy(() -> ImageSanitizer.stripMetadata(bombWebp, "image/webp"))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("dimensions");
    }

    private byte[] buildVp8xWebp(int width, int height, boolean includeExif) {
        ByteArrayOutputStream payload = new ByteArrayOutputStream();
        // VP8X chunk (10 bytes data)
        payload.writeBytes(new byte[] {'V', 'P', '8', 'X', 10, 0, 0, 0});
        byte flags = includeExif ? (byte) 0x0C : (byte) 0x00; // EXIF + XMP
        int wm1 = width - 1;
        int hm1 = height - 1;
        payload.writeBytes(new byte[] {
            flags, 0, 0, 0,
            (byte) (wm1 & 0xFF), (byte) ((wm1 >> 8) & 0xFF), (byte) ((wm1 >> 16) & 0xFF),
            (byte) (hm1 & 0xFF), (byte) ((hm1 >> 8) & 0xFF), (byte) ((hm1 >> 16) & 0xFF)
        });
        if (includeExif) {
            payload.writeBytes(new byte[] {'E', 'X', 'I', 'F', 4, 0, 0, 0, 'G', 'P', 'S', '!'});
            payload.writeBytes(new byte[] {'X', 'M', 'P', ' ', 4, 0, 0, 0, 'x', 'm', 'p', '!'});
        }
        byte[] body = payload.toByteArray();
        ByteBuffer buf = ByteBuffer.allocate(12 + body.length).order(java.nio.ByteOrder.LITTLE_ENDIAN);
        buf.put(new byte[] {'R', 'I', 'F', 'F'});
        buf.putInt(4 + body.length);
        buf.put(new byte[] {'W', 'E', 'B', 'P'});
        buf.put(body);
        return buf.array();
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
