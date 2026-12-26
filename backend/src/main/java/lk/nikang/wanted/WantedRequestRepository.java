package lk.nikang.wanted;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface WantedRequestRepository extends JpaRepository<WantedRequestEntity, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT w FROM WantedRequestEntity w WHERE w.id = :id")
    Optional<WantedRequestEntity> findByIdForUpdate(@Param("id") UUID id);

    @Query("""
        SELECT w FROM WantedRequestEntity w
        WHERE w.status = :status
          AND (:category = '' OR w.categoryCode = :category)
          AND (:townCode = '' OR w.townCode = :townCode)
          AND (:pattern = '%'
               OR LOWER(w.title) LIKE :pattern
               OR LOWER(w.description) LIKE :pattern)
        ORDER BY w.createdAt DESC
        """)
    Page<WantedRequestEntity> search(
        @Param("status") WantedStatus status,
        @Param("category") String category,
        @Param("townCode") String townCode,
        @Param("pattern") String pattern,
        Pageable pageable
    );
}
