package lk.nikang.bookmarks;

import java.util.List;
import java.util.UUID;
import lk.nikang.listings.ListingRepository;
import lk.nikang.shared.exception.ResourceNotFoundException;
import lk.nikang.shared.security.AuthenticatedUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookmarkService {

    private final BookmarkRepository bookmarkRepository;
    private final ListingRepository listingRepository;

    public BookmarkService(BookmarkRepository bookmarkRepository, ListingRepository listingRepository) {
        this.bookmarkRepository = bookmarkRepository;
        this.listingRepository = listingRepository;
    }

    @Transactional(readOnly = true)
    public List<UUID> listSavedListingIds(AuthenticatedUser actor) {
        return bookmarkRepository.findByIdUserIdOrderByCreatedAtDesc(actor.id()).stream()
            .map(b -> b.getId().getListingId())
            .toList();
    }

    @Transactional
    public List<UUID> toggle(AuthenticatedUser actor, UUID listingId) {
        ensureListingExists(listingId);
        BookmarkId id = new BookmarkId(actor.id(), listingId);
        if (bookmarkRepository.existsById(id)) {
            bookmarkRepository.deleteById(id);
        } else {
            bookmarkRepository.saveAndFlush(new BookmarkEntity(actor.id(), listingId));
        }
        return listSavedListingIds(actor);
    }

    @Transactional
    public void save(AuthenticatedUser actor, UUID listingId) {
        ensureListingExists(listingId);
        BookmarkId id = new BookmarkId(actor.id(), listingId);
        if (!bookmarkRepository.existsById(id)) {
            bookmarkRepository.saveAndFlush(new BookmarkEntity(actor.id(), listingId));
        }
    }

    @Transactional
    public void remove(AuthenticatedUser actor, UUID listingId) {
        BookmarkId id = new BookmarkId(actor.id(), listingId);
        if (bookmarkRepository.existsById(id)) {
            bookmarkRepository.deleteById(id);
        }
    }

    private void ensureListingExists(UUID listingId) {
        if (!listingRepository.existsById(listingId)) {
            throw new ResourceNotFoundException("LISTING_NOT_FOUND", "Listing not found.");
        }
    }
}
