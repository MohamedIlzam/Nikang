package lk.nikang.listings;

public record ListingSearchQuery(
    String q,
    String category,
    ListingCondition condition,
    String town,
    Integer radiusKm,
    boolean urgentOnly,
    ListingStatus status,
    String sort,
    int page,
    int size
) {
}
