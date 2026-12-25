package lk.nikang.wanted;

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
@RequestMapping("/api/v1")
public class WantedController {

    private final WantedService wantedService;
    private final CurrentUserResolver currentUserResolver;

    public WantedController(WantedService wantedService, CurrentUserResolver currentUserResolver) {
        this.wantedService = wantedService;
        this.currentUserResolver = currentUserResolver;
    }

    @GetMapping("/wanted-requests")
    public PageResponse<WantedRequestResponse> browse(
        Authentication authentication,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String town,
        @RequestParam(required = false) WantedStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        AuthenticatedUser viewer = currentUserResolver.resolveOptional(authentication).orElse(null);
        return wantedService.browse(q, category, town, status, page, size, viewer);
    }

    @GetMapping("/wanted-requests/{id}")
    public WantedRequestResponse getById(Authentication authentication, @PathVariable UUID id) {
        AuthenticatedUser viewer = currentUserResolver.resolveOptional(authentication).orElse(null);
        return wantedService.getById(id, viewer);
    }

    @PostMapping("/wanted-requests")
    public ResponseEntity<WantedRequestResponse> create(
        Authentication authentication,
        @Valid @RequestBody CreateWantedRequest request
    ) {
        WantedRequestResponse created = wantedService.create(
            currentUserResolver.requireCurrentUser(authentication), request
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/wanted-requests/{id}")
    public WantedRequestResponse update(
        Authentication authentication,
        @PathVariable UUID id,
        @Valid @RequestBody UpdateWantedRequest request
    ) {
        return wantedService.update(currentUserResolver.requireCurrentUser(authentication), id, request);
    }

    @DeleteMapping("/wanted-requests/{id}")
    public ResponseEntity<Void> remove(Authentication authentication, @PathVariable UUID id) {
        wantedService.remove(currentUserResolver.requireCurrentUser(authentication), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/wanted-requests/{id}/offers")
    public ResponseEntity<OfferResponse> submitOffer(
        Authentication authentication,
        @PathVariable UUID id,
        @Valid @RequestBody CreateOfferRequest request
    ) {
        OfferResponse created = wantedService.submitOffer(
            currentUserResolver.requireCurrentUser(authentication), id, request
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/wanted-requests/{id}/offers")
    public List<OfferResponse> listOffersForWanted(Authentication authentication, @PathVariable UUID id) {
        return wantedService.listOffersForWanted(currentUserResolver.requireCurrentUser(authentication), id);
    }

    @GetMapping("/offers/mine")
    public List<OfferResponse> myOffers(Authentication authentication) {
        return wantedService.listMyOffers(currentUserResolver.requireCurrentUser(authentication));
    }

    @PostMapping("/offers/{id}/accept")
    public OfferResponse acceptOffer(Authentication authentication, @PathVariable UUID id) {
        return wantedService.acceptOffer(currentUserResolver.requireCurrentUser(authentication), id);
    }

    @PostMapping("/offers/{id}/decline")
    public OfferResponse declineOffer(Authentication authentication, @PathVariable UUID id) {
        return wantedService.declineOffer(currentUserResolver.requireCurrentUser(authentication), id);
    }
}
