package lk.nikang.users;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
public class UserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "oidc_subject", length = 128, nullable = false, unique = true)
    private String oidcSubject;

    @Column(name = "display_name", length = 60, nullable = false)
    private String displayName;

    @Column(name = "home_town_code", length = 48)
    private String homeTownCode;

    @Column(name = "role_label", length = 80, nullable = false)
    private String roleLabel;

    @Column(name = "is_verified", nullable = false)
    private boolean isVerified;

    @Column(name = "account_status", length = 24, nullable = false)
    private String accountStatus;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected UserEntity() {
    }

    public UserEntity(String oidcSubject, String displayName, String homeTownCode, String roleLabel) {
        this.oidcSubject = oidcSubject;
        this.displayName = displayName;
        this.homeTownCode = homeTownCode;
        this.roleLabel = roleLabel;
        this.isVerified = false;
        this.accountStatus = "ACTIVE";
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

    public String getOidcSubject() {
        return oidcSubject;
    }

    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public String getHomeTownCode() {
        return homeTownCode;
    }

    public void setHomeTownCode(String homeTownCode) {
        this.homeTownCode = homeTownCode;
    }

    public String getRoleLabel() {
        return roleLabel;
    }

    public void setRoleLabel(String roleLabel) {
        this.roleLabel = roleLabel;
    }

    public boolean isVerified() {
        return isVerified;
    }

    public String getAccountStatus() {
        return accountStatus;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
