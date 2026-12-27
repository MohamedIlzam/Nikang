package lk.nikang.listings;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ListingRepository extends JpaRepository<ListingEntity, UUID> {

    List<ListingEntity> findByGiverIdOrderByCreatedAtDesc(UUID giverId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT l FROM ListingEntity l WHERE l.id = :id")
    Optional<ListingEntity> findByIdForUpdate(@Param("id") UUID id);

    @Query(value = """
        SELECT EXISTS (
            SELECT 1 FROM item_requests
            WHERE listing_id = :listingId
              AND requester_id = :userId
              AND status = 'ACCEPTED'
        )
        """, nativeQuery = true)
    boolean isAcceptedRequester(@Param("listingId") UUID listingId, @Param("userId") UUID userId);

    @Query(value = "SELECT COUNT(*) FROM listing_images WHERE object_key = :objectKey", nativeQuery = true)
    long countImageReferences(@Param("objectKey") String objectKey);

    @Query(value = """
        SELECT EXISTS (
            SELECT 1 FROM reservations
            WHERE listing_id = :listingId
              AND status IN ('PENDING', 'CONFIRMED')
        )
        """, nativeQuery = true)
    boolean hasActiveReservation(@Param("listingId") UUID listingId);
}
