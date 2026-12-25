package lk.nikang.listings;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "listing_images")
public class ListingImageEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "listing_id", nullable = false)
    private ListingEntity listing;

    @Column(name = "object_key", length = 255, nullable = false, unique = true)
    private String objectKey;

    @Column(name = "public_url", length = 512, nullable = false)
    private String publicUrl;

    @Column(name = "alt_text", length = 160, nullable = false)
    private String altText;

    @Column(name = "content_type", length = 32, nullable = false)
    private String contentType;

    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;

    @Column(name = "sort_order", nullable = false)
    private short sortOrder;

    @Column(name = "validated", nullable = false)
    private boolean validated;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected ListingImageEntity() {
    }

    public ListingImageEntity(
        String objectKey,
        String publicUrl,
        String altText,
        String contentType,
        long sizeBytes,
        short sortOrder,
        boolean validated
    ) {
        this.objectKey = objectKey;
        this.publicUrl = publicUrl;
        this.altText = altText == null ? "" : altText;
        this.contentType = contentType;
        this.sizeBytes = sizeBytes;
        this.sortOrder = sortOrder;
        this.validated = validated;
    }

    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
    }

    void attachTo(ListingEntity listing) {
        this.listing = listing;
    }

    public UUID getId() {
        return id;
    }

    public String getObjectKey() {
        return objectKey;
    }

    public String getPublicUrl() {
        return publicUrl;
    }

    public String getAltText() {
        return altText;
    }

    public String getContentType() {
        return contentType;
    }

    public long getSizeBytes() {
        return sizeBytes;
    }

    public short getSortOrder() {
        return sortOrder;
    }

    public boolean isValidated() {
        return validated;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
