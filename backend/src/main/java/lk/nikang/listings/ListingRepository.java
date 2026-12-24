package lk.nikang.listings;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ListingRepository extends JpaRepository<ListingEntity, UUID> {

    List<ListingEntity> findByGiverIdOrderByCreatedAtDesc(UUID giverId);

    @Query(value = """
        SELECT EXISTS (
            SELECT 1 FROM item_requests
            WHERE listing_id = :listingId
              AND requester_id = :userId
              AND status = 'ACCEPTED'
        )
        """, nativeQuery = true)
    boolean isAcceptedRequester(@Param("listingId") UUID listingId, @Param("userId") UUID userId);
}
