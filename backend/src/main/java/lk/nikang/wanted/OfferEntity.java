package lk.nikang.wanted;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "offers")
public class OfferEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "wanted_request_id", nullable = false, updatable = false)
    private UUID wantedRequestId;

    @Column(name = "offerer_id", nullable = false, updatable = false)
    private UUID offererId;

    @Column(name = "item_summary", length = 160, nullable = false)
    private String itemSummary;

    @Column(name = "town_code", length = 48, nullable = false)
    private String townCode;

    @Column(name = "availability", length = 120, nullable = false)
    private String availability;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 24, nullable = false)
    private OfferStatus status;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected OfferEntity() {
    }

    public OfferEntity(
        UUID wantedRequestId,
        UUID offererId,
        String itemSummary,
        String townCode,
        String availability
    ) {
        this.wantedRequestId = wantedRequestId;
        this.offererId = offererId;
        this.itemSummary = itemSummary;
        this.townCode = townCode;
        this.availability = availability;
        this.status = OfferStatus.PENDING;
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getWantedRequestId() {
        return wantedRequestId;
    }

    public UUID getOffererId() {
        return offererId;
    }

    public String getItemSummary() {
        return itemSummary;
    }

    public String getTownCode() {
        return townCode;
    }

    public String getAvailability() {
        return availability;
    }

    public OfferStatus getStatus() {
        return status;
    }

    public void setStatus(OfferStatus status) {
        this.status = status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
