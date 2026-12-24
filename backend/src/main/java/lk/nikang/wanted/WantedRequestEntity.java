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
import org.locationtech.jts.geom.Point;

@Entity
@Table(name = "wanted_requests")
public class WantedRequestEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "requester_id", nullable = false, updatable = false)
    private UUID requesterId;

    @Column(name = "title", length = 90, nullable = false)
    private String title;

    @Column(name = "category_code", length = 32, nullable = false)
    private String categoryCode;

    @Column(name = "description", columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(name = "town_code", length = 48, nullable = false)
    private String townCode;

    @Column(name = "public_point", columnDefinition = "geography(Point,4326)", nullable = false)
    private Point publicPoint;

    @Column(name = "radius_km", nullable = false)
    private int radiusKm;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 24, nullable = false)
    private WantedStatus status;

    @Column(name = "needed_by_at")
    private Instant neededByAt;

    @Column(name = "needed_by_label", length = 80, nullable = false)
    private String neededByLabel;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected WantedRequestEntity() {
    }

    public WantedRequestEntity(
        UUID requesterId,
        String title,
        String categoryCode,
        String description,
        String townCode,
        Point publicPoint,
        int radiusKm,
        Instant neededByAt,
        String neededByLabel
    ) {
        this.requesterId = requesterId;
        this.title = title;
        this.categoryCode = categoryCode;
        this.description = description;
        this.townCode = townCode;
        this.publicPoint = publicPoint;
        this.radiusKm = radiusKm;
        this.status = WantedStatus.OPEN;
        this.neededByAt = neededByAt;
        this.neededByLabel = neededByLabel == null || neededByLabel.isBlank() ? "Flexible timing" : neededByLabel;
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

    public UUID getRequesterId() {
        return requesterId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getCategoryCode() {
        return categoryCode;
    }

    public void setCategoryCode(String categoryCode) {
        this.categoryCode = categoryCode;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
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

    public int getRadiusKm() {
        return radiusKm;
    }

    public void setRadiusKm(int radiusKm) {
        this.radiusKm = radiusKm;
    }

    public WantedStatus getStatus() {
        return status;
    }

    public void setStatus(WantedStatus status) {
        this.status = status;
    }

    public Instant getNeededByAt() {
        return neededByAt;
    }

    public void setNeededByAt(Instant neededByAt) {
        this.neededByAt = neededByAt;
    }

    public String getNeededByLabel() {
        return neededByLabel;
    }

    public void setNeededByLabel(String neededByLabel) {
        this.neededByLabel = neededByLabel;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
