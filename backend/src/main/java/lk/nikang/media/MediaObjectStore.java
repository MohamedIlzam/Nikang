package lk.nikang.media;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface MediaObjectStore {

    Optional<byte[]> getObject(String key);

    void putObject(String key, byte[] bytes, String contentType);

    boolean exists(String key);

    void deleteObject(String key);

    List<String> listKeysOlderThan(String prefix, Instant cutoff);
}
