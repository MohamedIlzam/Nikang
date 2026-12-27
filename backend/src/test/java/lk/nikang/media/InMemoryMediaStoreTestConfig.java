package lk.nikang.media;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

@TestConfiguration
public class InMemoryMediaStoreTestConfig {

    public static final class InMemoryMediaObjectStore implements MediaObjectStore {
        private final Map<String, byte[]> objects = new ConcurrentHashMap<>();
        private final Map<String, Instant> timestamps = new ConcurrentHashMap<>();

        @Override
        public Optional<byte[]> getObject(String key) {
            return Optional.ofNullable(objects.get(key));
        }

        @Override
        public void putObject(String key, byte[] bytes, String contentType) {
            objects.put(key, bytes);
            timestamps.put(key, Instant.now());
        }

        public void putObjectAt(String key, byte[] bytes, Instant lastModified) {
            objects.put(key, bytes);
            timestamps.put(key, lastModified);
        }

        @Override
        public boolean exists(String key) {
            return objects.containsKey(key);
        }

        @Override
        public void deleteObject(String key) {
            objects.remove(key);
            timestamps.remove(key);
        }

        @Override
        public List<String> listKeysOlderThan(String prefix, Instant cutoff) {
            return timestamps.entrySet().stream()
                .filter(e -> e.getKey().startsWith(prefix) && e.getValue().isBefore(cutoff))
                .map(Map.Entry::getKey)
                .toList();
        }

        public void clear() {
            objects.clear();
            timestamps.clear();
        }
    }

    @Bean
    @Primary
    MediaObjectStore inMemoryMediaObjectStore() {
        return new InMemoryMediaObjectStore();
    }
}
