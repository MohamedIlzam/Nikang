package lk.nikang.messaging;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConversationRepository extends JpaRepository<ConversationEntity, UUID> {

    List<ConversationEntity> findByIdInOrderByLastMessageAtDesc(Collection<UUID> ids);

    Optional<ConversationEntity> findByListingIdAndParticipantPairKey(UUID listingId, String participantPairKey);

    Optional<ConversationEntity> findByWantedRequestIdAndParticipantPairKey(UUID wantedRequestId, String participantPairKey);
}
