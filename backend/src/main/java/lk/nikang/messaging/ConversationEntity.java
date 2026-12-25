package lk.nikang.messaging;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Entity
@Table(name = "conversations")
public class ConversationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "listing_id")
    private UUID listingId;

    @Column(name = "wanted_request_id")
    private UUID wantedRequestId;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", length = 16, nullable = false)
    private ConversationType type;

    @Column(name = "last_message_text", length = 1000, nullable = false)
    private String lastMessageText;

    @Column(name = "last_message_at", nullable = false)
    private Instant lastMessageAt;

    @Column(name = "participant_pair_key", length = 73)
    private String participantPairKey;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected ConversationEntity() {
    }

    public ConversationEntity(
        UUID listingId,
        UUID wantedRequestId,
        ConversationType type,
        String lastMessageText,
        Instant lastMessageAt,
        String participantPairKey
    ) {
        this.listingId = listingId;
        this.wantedRequestId = wantedRequestId;
        this.type = type;
        this.lastMessageText = lastMessageText == null ? "" : lastMessageText;
        this.lastMessageAt = lastMessageAt;
        this.participantPairKey = participantPairKey;
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now().truncatedTo(ChronoUnit.MICROS);
        this.createdAt = now;
        if (this.lastMessageAt == null) {
            this.lastMessageAt = now;
        }
    }

    public UUID getId() {
        return id;
    }

    public UUID getListingId() {
        return listingId;
    }

    public UUID getWantedRequestId() {
        return wantedRequestId;
    }

    public ConversationType getType() {
        return type;
    }

    public String getLastMessageText() {
        return lastMessageText;
    }

    public void setLastMessageText(String lastMessageText) {
        this.lastMessageText = lastMessageText;
    }

    public Instant getLastMessageAt() {
        return lastMessageAt;
    }

    public void setLastMessageAt(Instant lastMessageAt) {
        this.lastMessageAt = lastMessageAt;
    }

    public String getParticipantPairKey() {
        return participantPairKey;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
