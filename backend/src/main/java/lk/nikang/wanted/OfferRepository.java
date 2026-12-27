package lk.nikang.wanted;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OfferRepository extends JpaRepository<OfferEntity, UUID> {

    List<OfferEntity> findByWantedRequestIdOrderByCreatedAtDesc(UUID wantedRequestId);

    List<OfferEntity> findByOffererIdOrderByCreatedAtDesc(UUID offererId);
}
