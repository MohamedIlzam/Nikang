package lk.nikang.media;

public record PublishedMedia(
    String objectKey,
    String publicUrl,
    String contentType,
    long sizeBytes
) {
}
