package lk.nikang.categories;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "categories")
public class CategoryEntity {

    @Id
    @Column(name = "code", length = 32, nullable = false)
    private String code;

    @Column(name = "icon", length = 48, nullable = false)
    private String icon;

    @Column(name = "featured", nullable = false)
    private boolean featured;

    @Column(name = "sort_order", nullable = false)
    private short sortOrder;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected CategoryEntity() {
    }

    public String getCode() {
        return code;
    }

    public String getIcon() {
        return icon;
    }

    public boolean isFeatured() {
        return featured;
    }

    public short getSortOrder() {
        return sortOrder;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
