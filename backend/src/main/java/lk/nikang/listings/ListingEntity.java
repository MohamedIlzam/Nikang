package lk.nikang.listings;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.locationtech.jts.geom.Point;

@Entity
@Table(name = "listings")
public class ListingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "giver_id", nullable = false, updatable = false)
    private UUID giverId;

    @Column(name = "title", length = 90, nullable = false)
    private String title;

    @Column(name = "summary", length = 160, nullable = false)
    private String summary;

    @Column(name = "description", columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(name = "category_code", length = 32, nullable = false)
    private String categoryCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "condition", length = 24, nullable = false)
    private ListingCondition condition;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 24, nullable = false)
    private ListingStatus status;

    @Column(name = "is_urgent", nullable = false)
    private boolean isUrgent;

    @Column(name = "deadline_at")
    private Instant deadlineAt;

    @Column(name = "town_code", length = 48, nullable = false)
    private String townCode;

    @Column(name = "public_point", columnDefinition = "geography(Point,4326)", nullable = false)
    private Point publicPoint;

    @Column(name = "handover_spot", length = 140, nullable = false)
    private String handoverSpot;

    @Column(name = "pickup_notes", length = 400, nullable = false)
    private String pickupNotes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "listing", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    private List<ListingImageEntity> images = new ArrayList<>();

    protected ListingEntity() {
    }

    public ListingEntity(
        UUID giverId,
        String title,
        String summary,
        String description,
        String categoryCode,
        ListingCondition condition,
        ListingStatus status,
        boolean isUrgent,
        Instant deadlineAt,
        String townCode,
        Point publicPoint,
        String handoverSpot,
        String pickupNotes
    ) {
        this.giverId = giverId;
        this.title = title;
        this.summary = summary;
        this.description = description;
        this.categoryCode = categoryCode;
        this.condition = condition;
        this.status = status;
        this.isUrgent = isUrgent;
        this.deadlineAt = deadlineAt;
        this.townCode = townCode;
        this.publicPoint = publicPoint;
        this.handoverSpot = handoverSpot == null ? "" : handoverSpot;
        this.pickupNotes = pickupNotes == null ? "" : pickupNotes;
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

    public void replaceImages(List<ListingImageEntity> nextImages) {
        this.images.clear();
        for (ListingImageEntity img : nextImages) {
            img.attachTo(this);
            this.images.add(img);
        }
    }

    public UUID getId() {
        return id;
    }

    public UUID getGiverId() {
        return giverId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategoryCode() {
        return categoryCode;
    }

    public void setCategoryCode(String categoryCode) {
        this.categoryCode = categoryCode;
    }

    public ListingCondition getCondition() {
        return condition;
    }

    public void setCondition(ListingCondition condition) {
        this.condition = condition;
    }

    public ListingStatus getStatus() {
        return status;
    }

    public void setStatus(ListingStatus status) {
        this.status = status;
    }

    public boolean isUrgent() {
        return isUrgent;
    }

    public void setUrgent(boolean urgent) {
        isUrgent = urgent;
    }

    public Instant getDeadlineAt() {
        return deadlineAt;
    }

    public void setDeadlineAt(Instant deadlineAt) {
        this.deadlineAt = deadlineAt;
    }

    public String getTownCode() {
        return townCode;
    }

    public void setTownCode(String townCode) {
        this.townCode = townCode;
    }

    public Point getPublicPoint() {
        return publicPoint;
    }

    public void setPublicPoint(Point publicPoint) {
        this.publicPoint = publicPoint;
    }

    public String getHandoverSpot() {
        return handoverSpot;
    }

    public void setHandoverSpot(String handoverSpot) {
        this.handoverSpot = handoverSpot == null ? "" : handoverSpot;
    }

    public String getPickupNotes() {
        return pickupNotes;
    }

    public void setPickupNotes(String pickupNotes) {
        this.pickupNotes = pickupNotes == null ? "" : pickupNotes;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public boolean isExpired(Instant now) {
        return this.deadlineAt != null && !this.deadlineAt.isAfter(now);
    }

    public List<ListingImageEntity> getImages() {
        return images;
    }
}
