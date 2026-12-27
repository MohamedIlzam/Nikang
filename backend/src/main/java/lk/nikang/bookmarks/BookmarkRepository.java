package lk.nikang.bookmarks;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookmarkRepository extends JpaRepository<BookmarkEntity, BookmarkId> {

    List<BookmarkEntity> findByIdUserIdOrderByCreatedAtDesc(UUID userId);
}
