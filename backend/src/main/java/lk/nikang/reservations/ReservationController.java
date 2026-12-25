package lk.nikang.reservations;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.shared.security.CurrentUserResolver;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class ReservationController {

    private final ReservationService reservationService;
    private final CurrentUserResolver currentUserResolver;

    public ReservationController(
        ReservationService reservationService,
        CurrentUserResolver currentUserResolver
    ) {
        this.reservationService = reservationService;
        this.currentUserResolver = currentUserResolver;
    }

    @PostMapping("/listings/{listingId}/requests")
    public ResponseEntity<ItemRequestResponse> submitRequest(
        Authentication authentication,
        @PathVariable UUID listingId,
        @Valid @RequestBody(required = false) CreateItemRequestBody body
    ) {
        AuthenticatedUser actor = currentUserResolver.requireCurrentUser(authentication);
        String note = body != null ? body.note() : "";
        ItemRequestResponse created = reservationService.submitRequest(actor, listingId, note);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/requests/mine")
    public List<ItemRequestResponse> mySentRequests(Authentication authentication) {
        return reservationService.listSentRequests(currentUserResolver.requireCurrentUser(authentication));
    }

    @GetMapping("/requests/received")
    public List<ItemRequestResponse> myReceivedRequests(Authentication authentication) {
        return reservationService.listReceivedRequests(currentUserResolver.requireCurrentUser(authentication));
    }

    @PostMapping("/requests/{id}/withdraw")
    public ItemRequestResponse withdrawRequest(Authentication authentication, @PathVariable UUID id) {
        return reservationService.withdrawRequest(currentUserResolver.requireCurrentUser(authentication), id);
    }

    @PostMapping("/requests/{id}/accept")
    public ResponseEntity<ReservationResponse> acceptRequest(Authentication authentication, @PathVariable UUID id) {
        ReservationResponse reservation = reservationService.acceptRequest(
            currentUserResolver.requireCurrentUser(authentication), id
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(reservation);
    }

    @PostMapping("/requests/{id}/decline")
    public ItemRequestResponse declineRequest(Authentication authentication, @PathVariable UUID id) {
        return reservationService.declineRequest(currentUserResolver.requireCurrentUser(authentication), id);
    }

    @GetMapping("/reservations/mine")
    public List<ReservationResponse> myReservations(Authentication authentication) {
        return reservationService.listMyReservations(currentUserResolver.requireCurrentUser(authentication));
    }

    @PostMapping("/reservations/{id}/cancel")
    public ReservationResponse cancelReservation(Authentication authentication, @PathVariable UUID id) {
        return reservationService.cancelReservation(currentUserResolver.requireCurrentUser(authentication), id);
    }

    @PostMapping("/reservations/{id}/confirm-collection")
    public ReservationResponse confirmCollection(Authentication authentication, @PathVariable UUID id) {
        return reservationService.confirmCollection(currentUserResolver.requireCurrentUser(authentication), id);
    }
}
