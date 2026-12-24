package lk.nikang.reservations;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReservationRepository extends JpaRepository<ReservationEntity, UUID> {

    List<ReservationEntity> findByListingIdAndStatusIn(
        UUID listingId,
        Collection<ReservationStatus> statuses
    );

    List<ReservationEntity> findByGiverIdOrRequesterIdOrderByCreatedAtDesc(UUID giverId, UUID requesterId);
}
