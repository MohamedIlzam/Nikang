package lk.nikang.media;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import javax.imageio.ImageIO;
import lk.nikang.shared.exception.BadRequestException;
import org.junit.jupiter.api.Test;

class MediaServiceTest {

    private final MediaProperties properties = new MediaProperties(
        "http://localhost:9000",
        "http://localhost:9000/nikang-media",
        "us-east-1",
        "nikang-media",
        "test-key",
        "test-secret",
        5L * 1024L * 1024L,
        10L
    );

    @Test
    void publishesStagedPngStripsStagingAndSupportsIdempotentRetry() throws IOException {
        InMemoryMediaStoreTestConfig.InMemoryMediaObjectStore store =
            new InMemoryMediaStoreTestConfig.InMemoryMediaObjectStore();
        MediaService service = new MediaService(properties, store);
        UUID userId = UUID.randomUUID();

        String stagingKey = "staging/" + userId + "/sample.png";
        store.putObject(stagingKey, validPngBytes(), "image/png");

        PublishedMedia published = service.publishStagedImage(stagingKey, userId, "image/png", 100);
        assertThat(published.objectKey()).isEqualTo("published/" + userId + "/sample.png");
        assertThat(published.publicUrl()).isEqualTo("http://localhost:9000/nikang-media/published/" + userId + "/sample.png");
        assertThat(store.exists(stagingKey)).isFalse();
        assertThat(store.exists(published.objectKey())).isTrue();

        // Retry with same staging key succeeds idempotently from published/
        PublishedMedia retry = service.publishStagedImage(stagingKey, userId, "image/png", 100);
        assertThat(retry.objectKey()).isEqualTo(published.objectKey());

        // Retain already-published key succeeds
        PublishedMedia retained = service.publishStagedImage(published.objectKey(), userId, "image/png", published.sizeBytes());
        assertThat(retained.objectKey()).isEqualTo(published.objectKey());
    }

    @Test
    void rejectsWrongOwnerMissingObjectAndSpoofedContent() {
        InMemoryMediaStoreTestConfig.InMemoryMediaObjectStore store =
            new InMemoryMediaStoreTestConfig.InMemoryMediaObjectStore();
        MediaService service = new MediaService(properties, store);
        UUID owner = UUID.randomUUID();
        UUID stranger = UUID.randomUUID();

        String key = "staging/" + owner + "/fake.png";
        store.putObject(key, "not-actually-a-png-file".getBytes(StandardCharsets.UTF_8), "image/png");

        assertThatThrownBy(() -> service.publishStagedImage(key, stranger, "image/png", 20))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("does not belong");

        assertThatThrownBy(() -> service.publishStagedImage("staging/" + owner + "/missing.png", owner, "image/png", 20))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("not found");

        assertThatThrownBy(() -> service.publishStagedImage(key, owner, "image/png", 20))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("signature");
    }

    @Test
    void cleansUpOnlyAbandonedStagingObjects() {
        InMemoryMediaStoreTestConfig.InMemoryMediaObjectStore store =
            new InMemoryMediaStoreTestConfig.InMemoryMediaObjectStore();
        MediaService service = new MediaService(properties, store);

        String oldKey = "staging/" + UUID.randomUUID() + "/old.png";
        String freshKey = "staging/" + UUID.randomUUID() + "/fresh.png";
        String publishedKey = "published/" + UUID.randomUUID() + "/keep.png";

        store.putObjectAt(oldKey, new byte[] {1, 2, 3}, Instant.now().minus(Duration.ofHours(3)));
        store.putObjectAt(freshKey, new byte[] {1, 2, 3}, Instant.now());
        store.putObjectAt(publishedKey, new byte[] {1, 2, 3}, Instant.now().minus(Duration.ofDays(2)));

        int deleted = service.cleanupAbandonedStaging(Duration.ofHours(1));
        assertThat(deleted).isEqualTo(1);
        assertThat(store.exists(oldKey)).isFalse();
        assertThat(store.exists(freshKey)).isTrue();
        assertThat(store.exists(publishedKey)).isTrue();
    }

    private byte[] validPngBytes() throws IOException {
        BufferedImage img = new BufferedImage(8, 8, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(img, "png", out);
        return out.toByteArray();
    }
}
