package lk.nikang.messaging;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConversationParticipantRepository
    extends JpaRepository<ConversationParticipantEntity, ConversationParticipantId> {

    List<ConversationParticipantEntity> findByIdUserId(UUID userId);

    List<ConversationParticipantEntity> findByIdConversationId(UUID conversationId);

    List<ConversationParticipantEntity> findByIdConversationIdIn(Collection<UUID> conversationIds);
}
