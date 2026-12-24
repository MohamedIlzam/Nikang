package lk.nikang.listings;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lk.nikang.shared.api.PageResponse;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.shared.security.CurrentUserResolver;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/listings")
public class ListingController {

    private final ListingService listingService;
    private final CurrentUserResolver currentUserResolver;

    public ListingController(ListingService listingService, CurrentUserResolver currentUserResolver) {
        this.listingService = listingService;
        this.currentUserResolver = currentUserResolver;
    }

    @GetMapping
    public PageResponse<ListingResponse> browse(
        Authentication authentication,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) ListingCondition condition,
        @RequestParam(required = false) String town,
        @RequestParam(required = false) Integer radiusKm,
        @RequestParam(defaultValue = "false") boolean urgentOnly,
        @RequestParam(required = false) ListingStatus status,
        @RequestParam(defaultValue = "newest") String sort,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        AuthenticatedUser viewer = currentUserResolver.resolveOptional(authentication).orElse(null);
        ListingSearchQuery query = new ListingSearchQuery(
            q, category, condition, town, radiusKm, urgentOnly, status, sort, page, size
        );
        return listingService.search(query, viewer);
    }

    @GetMapping("/mine")
    public List<ListingResponse> myListings(Authentication authentication) {
        AuthenticatedUser currentUser = currentUserResolver.requireCurrentUser(authentication);
        return listingService.getMine(currentUser);
    }

    @GetMapping("/{id}")
    public ListingResponse getById(Authentication authentication, @PathVariable UUID id) {
        AuthenticatedUser viewer = currentUserResolver.resolveOptional(authentication).orElse(null);
        return listingService.getById(id, viewer);
    }

    @PostMapping
    public ResponseEntity<ListingResponse> create(
        Authentication authentication,
        @Valid @RequestBody CreateListingRequest request
    ) {
        AuthenticatedUser currentUser = currentUserResolver.requireCurrentUser(authentication);
        ListingResponse created = listingService.create(currentUser, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}")
    public ListingResponse update(
        Authentication authentication,
        @PathVariable UUID id,
        @Valid @RequestBody UpdateListingRequest request
    ) {
        AuthenticatedUser currentUser = currentUserResolver.requireCurrentUser(authentication);
        return listingService.update(currentUser, id, request);
    }

    @PatchMapping("/{id}/status")
    public ListingResponse updateStatus(
        Authentication authentication,
        @PathVariable UUID id,
        @Valid @RequestBody UpdateListingStatusRequest request
    ) {
        AuthenticatedUser currentUser = currentUserResolver.requireCurrentUser(authentication);
        return listingService.updateStatus(currentUser, id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remove(Authentication authentication, @PathVariable UUID id) {
        AuthenticatedUser currentUser = currentUserResolver.requireCurrentUser(authentication);
        listingService.remove(currentUser, id);
        return ResponseEntity.noContent().build();
    }
}
