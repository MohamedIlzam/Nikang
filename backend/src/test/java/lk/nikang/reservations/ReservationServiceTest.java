package lk.nikang.reservations;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.UUID;
import lk.nikang.listings.ListingCondition;
import lk.nikang.listings.ListingEntity;
import lk.nikang.listings.ListingService;
import lk.nikang.listings.ListingStatus;
import lk.nikang.shared.exception.ConflictException;
import lk.nikang.shared.exception.ForbiddenOperationException;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.users.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class ReservationServiceTest {

    private ItemRequestRepository itemRequestRepository;
    private ReservationRepository reservationRepository;
    private ListingService listingService;
    private ReservationService reservationService;

    private AuthenticatedUser giver;
    private AuthenticatedUser requester;
    private AuthenticatedUser outsider;

    @BeforeEach
    void setUp() {
        itemRequestRepository = mock(ItemRequestRepository.class);
        reservationRepository = mock(ReservationRepository.class);
        listingService = mock(ListingService.class);
        UserService userService = mock(UserService.class);
        reservationService = new ReservationService(
            itemRequestRepository,
            reservationRepository,
            listingService,
            userService
        );

        giver = new AuthenticatedUser(UUID.randomUUID(), "sub-giver", "Giver", "KANDY", "Member", false);
        requester = new AuthenticatedUser(UUID.randomUUID(), "sub-req", "Requester", "KANDY", "Member", false);
        outsider = new AuthenticatedUser(UUID.randomUUID(), "sub-out", "Outsider", "COLOMBO", "Member", false);
    }

    @Test
    void submitRequestRejectsOwnerRequestingOwnListing() {
        UUID listingId = UUID.randomUUID();
        ListingEntity listing = createListing(listingId, giver.id(), ListingStatus.AVAILABLE, false, null);
        when(listingService.findEntityById(listingId)).thenReturn(Optional.of(listing));

        assertThatThrownBy(() -> reservationService.submitRequest(giver, listingId, "Mine"))
            .isInstanceOf(ForbiddenOperationException.class)
            .hasFieldOrPropertyWithValue("code", "CANNOT_REQUEST_OWN_LISTING");
    }

    @Test
    void submitRequestRejectsNonAvailableListing() {
        UUID listingId = UUID.randomUUID();
        ListingEntity listing = createListing(listingId, giver.id(), ListingStatus.RESERVED, false, null);
        when(listingService.findEntityById(listingId)).thenReturn(Optional.of(listing));

        assertThatThrownBy(() -> reservationService.submitRequest(requester, listingId, "Need this"))
            .isInstanceOf(ConflictException.class)
            .hasFieldOrPropertyWithValue("code", "LISTING_UNAVAILABLE");
    }

    @Test
    void submitRequestRejectsExpiredUrgentListing() {
        UUID listingId = UUID.randomUUID();
        Instant expiredAt = Instant.now().minus(1, ChronoUnit.HOURS);
        ListingEntity listing = createListing(listingId, giver.id(), ListingStatus.AVAILABLE, true, expiredAt);
        when(listingService.findEntityById(listingId)).thenReturn(Optional.of(listing));

        assertThatThrownBy(() -> reservationService.submitRequest(requester, listingId, "Still available?"))
            .isInstanceOf(ConflictException.class)
            .hasFieldOrPropertyWithValue("code", "LISTING_EXPIRED");
    }

    @Test
    void acceptRequestRejectsExpiredUrgentListing() {
        UUID listingId = UUID.randomUUID();
        UUID requestId = UUID.randomUUID();
        Instant expiredAt = Instant.now().minus(2, ChronoUnit.HOURS);
        ListingEntity listing = createListing(listingId, giver.id(), ListingStatus.AVAILABLE, true, expiredAt);
        ItemRequestEntity request = createRequest(requestId, listingId, requester.id());

        when(itemRequestRepository.findById(requestId)).thenReturn(Optional.of(request));
        when(listingService.findEntityForUpdate(listingId)).thenReturn(Optional.of(listing));

        assertThatThrownBy(() -> reservationService.acceptRequest(giver, requestId))
            .isInstanceOf(ConflictException.class)
            .hasFieldOrPropertyWithValue("code", "LISTING_EXPIRED");
    }

    @Test
    void cancelReservationRejectsNonParticipantAndRestoresListingForParticipant() {
        UUID listingId = UUID.randomUUID();
        UUID requestId = UUID.randomUUID();
        UUID reservationId = UUID.randomUUID();

        ListingEntity listing = createListing(listingId, giver.id(), ListingStatus.RESERVED, false, null);
        ItemRequestEntity request = createRequest(requestId, listingId, requester.id());
        request.setStatus(ItemRequestStatus.ACCEPTED);

        ReservationEntity reservation = new ReservationEntity(
            listingId,
            requestId,
            giver.id(),
            requester.id(),
            ReservationStatus.CONFIRMED,
            null,
            null
        );
        ReflectionTestUtils.setField(reservation, "id", reservationId);

        when(reservationRepository.findById(reservationId)).thenReturn(Optional.of(reservation));
        when(listingService.findEntityForUpdate(listingId)).thenReturn(Optional.of(listing));
        when(itemRequestRepository.findById(requestId)).thenReturn(Optional.of(request));
        when(reservationRepository.saveAndFlush(any(ReservationEntity.class)))
            .thenAnswer(inv -> inv.getArgument(0));
        when(itemRequestRepository.saveAndFlush(any(ItemRequestEntity.class)))
            .thenAnswer(inv -> inv.getArgument(0));

        assertThatThrownBy(() -> reservationService.cancelReservation(outsider, reservationId))
            .isInstanceOf(ForbiddenOperationException.class)
            .hasFieldOrPropertyWithValue("code", "NOT_RESERVATION_PARTICIPANT");

        ReservationResponse response = reservationService.cancelReservation(requester, reservationId);
        assertThat(response.status()).isEqualTo(ReservationStatus.CANCELLED);
        assertThat(request.getStatus()).isEqualTo(ItemRequestStatus.CANCELLED);
        assertThat(listing.getStatus()).isEqualTo(ListingStatus.AVAILABLE);
        verify(listingService).saveEntity(listing);
    }

    private static ListingEntity createListing(
        UUID id,
        UUID giverId,
        ListingStatus status,
        boolean urgent,
        Instant deadlineAt
    ) {
        ListingEntity entity = new ListingEntity(
            giverId,
            "Study Fan",
            "Working desk fan",
            "Clean 3-speed table fan available for free collection.",
            "ELECTRONICS",
            ListingCondition.GOOD,
            status,
            urgent,
            deadlineAt,
            "KANDY",
            null,
            "Peradeniya Road Gate",
            "After 4 PM"
        );
        ReflectionTestUtils.setField(entity, "id", id);
        return entity;
    }

    private static ItemRequestEntity createRequest(UUID id, UUID listingId, UUID requesterId) {
        ItemRequestEntity entity = new ItemRequestEntity(listingId, requesterId, "Can collect tomorrow");
        ReflectionTestUtils.setField(entity, "id", id);
        return entity;
    }
}
