package lk.nikang.messaging;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Entity
@Table(name = "conversation_participants")
public class ConversationParticipantEntity {

    @EmbeddedId
    private ConversationParticipantId id;

    @Column(name = "last_read_at")
    private Instant lastReadAt;

    @Column(name = "joined_at", nullable = false, updatable = false)
    private Instant joinedAt;

    protected ConversationParticipantEntity() {
    }

    public ConversationParticipantEntity(UUID conversationId, UUID userId, Instant lastReadAt) {
        this.id = new ConversationParticipantId(conversationId, userId);
        this.lastReadAt = lastReadAt;
    }

    @PrePersist
    void onCreate() {
        this.joinedAt = Instant.now().truncatedTo(ChronoUnit.MICROS);
    }

    public ConversationParticipantId getId() {
        return id;
    }

    public Instant getLastReadAt() {
        return lastReadAt;
    }

    public void setLastReadAt(Instant lastReadAt) {
        this.lastReadAt = lastReadAt;
    }

    public Instant getJoinedAt() {
        return joinedAt;
    }
}
