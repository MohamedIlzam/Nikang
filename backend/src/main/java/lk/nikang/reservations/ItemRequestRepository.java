package lk.nikang.reservations;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ItemRequestRepository extends JpaRepository<ItemRequestEntity, UUID> {

    List<ItemRequestEntity> findByRequesterIdOrderByCreatedAtDesc(UUID requesterId);

    List<ItemRequestEntity> findByListingIdOrderByCreatedAtDesc(UUID listingId);

    List<ItemRequestEntity> findByListingIdInOrderByCreatedAtDesc(Collection<UUID> listingIds);

    boolean existsByListingIdAndRequesterIdAndStatusIn(
        UUID listingId,
        UUID requesterId,
        Collection<ItemRequestStatus> statuses
    );
}
