package lk.nikang.bookmarks;

import java.util.List;
import java.util.UUID;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.shared.security.CurrentUserResolver;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/bookmarks")
public class BookmarkController {

    private final BookmarkService bookmarkService;
    private final CurrentUserResolver currentUserResolver;

    public BookmarkController(BookmarkService bookmarkService, CurrentUserResolver currentUserResolver) {
        this.bookmarkService = bookmarkService;
        this.currentUserResolver = currentUserResolver;
    }

    @GetMapping
    public List<UUID> list(Authentication authentication) {
        AuthenticatedUser actor = currentUserResolver.requireCurrentUser(authentication);
        return bookmarkService.listSavedListingIds(actor);
    }

    @PostMapping("/{listingId}/toggle")
    public List<UUID> toggle(Authentication authentication, @PathVariable UUID listingId) {
        AuthenticatedUser actor = currentUserResolver.requireCurrentUser(authentication);
        return bookmarkService.toggle(actor, listingId);
    }

    @PutMapping("/{listingId}")
    public ResponseEntity<Void> save(Authentication authentication, @PathVariable UUID listingId) {
        AuthenticatedUser actor = currentUserResolver.requireCurrentUser(authentication);
        bookmarkService.save(actor, listingId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{listingId}")
    public ResponseEntity<Void> remove(Authentication authentication, @PathVariable UUID listingId) {
        AuthenticatedUser actor = currentUserResolver.requireCurrentUser(authentication);
        bookmarkService.remove(actor, listingId);
        return ResponseEntity.noContent().build();
    }
}
