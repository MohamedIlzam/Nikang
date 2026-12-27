package lk.nikang.listings;

import java.util.UUID;

public record ListingImageDto(
    UUID id,
    String url,
    String alt,
    int sortOrder
) {
}
