package lk.nikang.bookmarks;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "bookmarks")
public class BookmarkEntity {

    @EmbeddedId
    private BookmarkId id;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected BookmarkEntity() {
    }

    public BookmarkEntity(UUID userId, UUID listingId) {
        this.id = new BookmarkId(userId, listingId);
    }

    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
    }

    public BookmarkId getId() {
        return id;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
