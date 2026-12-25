package lk.nikang.reservations;

import java.time.Instant;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import lk.nikang.listings.ListingEntity;
import lk.nikang.listings.ListingLifecycle;
import lk.nikang.listings.ListingRepository;
import lk.nikang.listings.ListingStatus;
import lk.nikang.shared.exception.ConflictException;
import lk.nikang.shared.exception.ForbiddenOperationException;
import lk.nikang.shared.exception.ResourceNotFoundException;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.users.PublicUserSummary;
import lk.nikang.users.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReservationService {

    private static final Set<ItemRequestStatus> ACTIVE_REQUEST_STATUSES = EnumSet.of(
        ItemRequestStatus.PENDING, ItemRequestStatus.ACCEPTED
    );

    private static final Set<ReservationStatus> ACTIVE_RESERVATION_STATUSES = EnumSet.of(
        ReservationStatus.PENDING, ReservationStatus.CONFIRMED
    );

    private final ItemRequestRepository itemRequestRepository;
    private final ReservationRepository reservationRepository;
    private final ListingRepository listingRepository;
    private final UserService userService;

    public ReservationService(
        ItemRequestRepository itemRequestRepository,
        ReservationRepository reservationRepository,
        ListingRepository listingRepository,
        UserService userService
    ) {
        this.itemRequestRepository = itemRequestRepository;
        this.reservationRepository = reservationRepository;
        this.listingRepository = listingRepository;
        this.userService = userService;
    }

    @Transactional
    public ItemRequestResponse submitRequest(AuthenticatedUser actor, UUID listingId, String note) {
        ListingEntity listing = listingRepository.findById(listingId)
            .orElseThrow(() -> new ResourceNotFoundException("LISTING_NOT_FOUND", "Listing not found."));

        if (listing.getGiverId().equals(actor.id())) {
            throw new ForbiddenOperationException(
                "CANNOT_REQUEST_OWN_LISTING",
                "You cannot request your own listing."
            );
        }
        if (listing.getStatus() != ListingStatus.AVAILABLE) {
            throw new ConflictException(
                "LISTING_UNAVAILABLE",
                "This listing is no longer available for requests."
            );
        }
        if (listing.isExpired(Instant.now())) {
            throw new ConflictException(
                "LISTING_EXPIRED",
                "This listing has expired and can no longer be requested."
            );
        }
        if (itemRequestRepository.existsByListingIdAndRequesterIdAndStatusIn(
            listingId, actor.id(), ACTIVE_REQUEST_STATUSES
        )) {
            throw new ConflictException(
                "DUPLICATE_ACTIVE_REQUEST",
                "You already have an active request for this listing."
            );
        }

        ItemRequestEntity saved = itemRequestRepository.saveAndFlush(
            new ItemRequestEntity(listingId, actor.id(), note == null ? "" : note.trim())
        );
        PublicUserSummary requester = userService.requireSummary(actor.id());
        return toRequestResponse(saved, requester);
    }

    @Transactional(readOnly = true)
    public List<ItemRequestResponse> listSentRequests(AuthenticatedUser actor) {
        List<ItemRequestEntity> requests = itemRequestRepository.findByRequesterIdOrderByCreatedAtDesc(actor.id());
        if (requests.isEmpty()) {
            return List.of();
        }
        PublicUserSummary requester = userService.requireSummary(actor.id());
        return requests.stream()
            .map(req -> toRequestResponse(req, requester))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ItemRequestResponse> listReceivedRequests(AuthenticatedUser actor) {
        List<ListingEntity> ownedListings = listingRepository.findByGiverIdOrderByCreatedAtDesc(actor.id());
        if (ownedListings.isEmpty()) {
            return List.of();
        }
        List<UUID> listingIds = ownedListings.stream().map(ListingEntity::getId).toList();
        List<ItemRequestEntity> requests = itemRequestRepository.findByListingIdInOrderByCreatedAtDesc(listingIds);
        if (requests.isEmpty()) {
            return List.of();
        }
        Set<UUID> requesterIds = requests.stream().map(ItemRequestEntity::getRequesterId).collect(Collectors.toSet());
        Map<UUID, PublicUserSummary> requesters = userService.findSummariesByIds(requesterIds);
        return requests.stream()
            .map(req -> toRequestResponse(req, requesters.get(req.getRequesterId())))
            .toList();
    }

    @Transactional
    public ItemRequestResponse withdrawRequest(AuthenticatedUser actor, UUID requestId) {
        ItemRequestEntity request = requireRequest(requestId);
        if (!request.getRequesterId().equals(actor.id())) {
            throw new ForbiddenOperationException(
                "NOT_REQUEST_OWNER",
                "Only the requester can withdraw this request."
            );
        }
        if (request.getStatus() != ItemRequestStatus.PENDING) {
            throw new ConflictException(
                "REQUEST_NOT_PENDING",
                "Only pending requests can be withdrawn."
            );
        }
        request.setStatus(ItemRequestStatus.CANCELLED);
        ItemRequestEntity saved = itemRequestRepository.saveAndFlush(request);
        return toRequestResponse(saved, userService.requireSummary(saved.getRequesterId()));
    }

    @Transactional
    public ReservationResponse acceptRequest(AuthenticatedUser actor, UUID requestId) {
        ItemRequestEntity request = requireRequest(requestId);
        ListingEntity listing = listingRepository.findByIdForUpdate(request.getListingId())
            .orElseThrow(() -> new ResourceNotFoundException("LISTING_NOT_FOUND", "Listing not found."));

        if (!listing.getGiverId().equals(actor.id())) {
            throw new ForbiddenOperationException(
                "NOT_LISTING_OWNER",
                "Only the listing owner can accept requests."
            );
        }
        if (listing.getStatus() != ListingStatus.AVAILABLE) {
            throw new ConflictException(
                "LISTING_NOT_AVAILABLE",
                "This listing is not available to reserve."
            );
        }
        if (listing.isExpired(Instant.now())) {
            throw new ConflictException(
                "LISTING_EXPIRED",
                "This listing has expired and cannot be reserved."
            );
        }
        if (request.getStatus() != ItemRequestStatus.PENDING) {
            throw new ConflictException(
                "REQUEST_NOT_PENDING",
                "Only pending requests can be accepted."
            );
        }
        if (!reservationRepository.findByListingIdAndStatusIn(listing.getId(), ACTIVE_RESERVATION_STATUSES).isEmpty()) {
            throw new ConflictException(
                "LISTING_ALREADY_RESERVED",
                "This listing already has an active reservation."
            );
        }

        ListingLifecycle.assertTransition(listing.getStatus(), ListingStatus.RESERVED);
        request.setStatus(ItemRequestStatus.ACCEPTED);
        itemRequestRepository.saveAndFlush(request);

        listing.setStatus(ListingStatus.RESERVED);
        listingRepository.saveAndFlush(listing);

        ReservationEntity reservation = new ReservationEntity(
            listing.getId(),
            request.getId(),
            listing.getGiverId(),
            request.getRequesterId(),
            ReservationStatus.CONFIRMED,
            null,
            listing.getDeadlineAt()
        );
        ReservationEntity saved = reservationRepository.saveAndFlush(reservation);
        return toReservationResponse(saved);
    }

    @Transactional
    public ItemRequestResponse declineRequest(AuthenticatedUser actor, UUID requestId) {
        ItemRequestEntity request = requireRequest(requestId);
        ListingEntity listing = listingRepository.findById(request.getListingId())
            .orElseThrow(() -> new ResourceNotFoundException("LISTING_NOT_FOUND", "Listing not found."));

        if (!listing.getGiverId().equals(actor.id())) {
            throw new ForbiddenOperationException(
                "NOT_LISTING_OWNER",
                "Only the listing owner can decline requests."
            );
        }
        if (request.getStatus() != ItemRequestStatus.PENDING) {
            throw new ConflictException(
                "REQUEST_NOT_PENDING",
                "Only pending requests can be declined."
            );
        }
        request.setStatus(ItemRequestStatus.DECLINED);
        ItemRequestEntity saved = itemRequestRepository.saveAndFlush(request);
        return toRequestResponse(saved, userService.requireSummary(saved.getRequesterId()));
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> listMyReservations(AuthenticatedUser actor) {
        return reservationRepository.findByGiverIdOrRequesterIdOrderByCreatedAtDesc(actor.id(), actor.id()).stream()
            .map(this::toReservationResponse)
            .toList();
    }

    @Transactional
    public ReservationResponse cancelReservation(AuthenticatedUser actor, UUID reservationId) {
        ReservationEntity reservation = requireReservation(reservationId);
        boolean isParticipant = reservation.getGiverId().equals(actor.id())
            || reservation.getRequesterId().equals(actor.id());
        if (!isParticipant) {
            throw new ForbiddenOperationException(
                "NOT_RESERVATION_PARTICIPANT",
                "Only the giver or requester can cancel this reservation."
            );
        }
        if (!ACTIVE_RESERVATION_STATUSES.contains(reservation.getStatus())) {
            throw new ConflictException(
                "RESERVATION_NOT_ACTIVE",
                "Only active reservations can be cancelled."
            );
        }

        ListingEntity listing = listingRepository.findByIdForUpdate(reservation.getListingId())
            .orElseThrow(() -> new ResourceNotFoundException("LISTING_NOT_FOUND", "Listing not found."));

        reservation.setStatus(ReservationStatus.CANCELLED);
        ReservationEntity saved = reservationRepository.saveAndFlush(reservation);

        itemRequestRepository.findById(reservation.getRequestId()).ifPresent(req -> {
            req.setStatus(ItemRequestStatus.CANCELLED);
            itemRequestRepository.saveAndFlush(req);
        });

        if (listing.getStatus() == ListingStatus.RESERVED) {
            ListingLifecycle.assertTransition(listing.getStatus(), ListingStatus.AVAILABLE);
            listing.setStatus(ListingStatus.AVAILABLE);
            listingRepository.saveAndFlush(listing);
        }

        return toReservationResponse(saved);
    }

    @Transactional
    public ReservationResponse confirmCollection(AuthenticatedUser actor, UUID reservationId) {
        ReservationEntity reservation = requireReservation(reservationId);
        if (!reservation.getGiverId().equals(actor.id())) {
            throw new ForbiddenOperationException(
                "NOT_LISTING_OWNER",
                "Only the giver can confirm collection."
            );
        }
        if (reservation.getStatus() != ReservationStatus.CONFIRMED) {
            throw new ConflictException(
                "RESERVATION_NOT_CONFIRMED",
                "Only confirmed reservations can be marked collected."
            );
        }

        ListingEntity listing = listingRepository.findByIdForUpdate(reservation.getListingId())
            .orElseThrow(() -> new ResourceNotFoundException("LISTING_NOT_FOUND", "Listing not found."));

        ListingLifecycle.assertTransition(listing.getStatus(), ListingStatus.COLLECTED);
        reservation.setStatus(ReservationStatus.COLLECTED);
        listing.setStatus(ListingStatus.COLLECTED);
        listingRepository.saveAndFlush(listing);
        ReservationEntity saved = reservationRepository.saveAndFlush(reservation);
        return toReservationResponse(saved);
    }

    private ItemRequestEntity requireRequest(UUID requestId) {
        return itemRequestRepository.findById(requestId)
            .orElseThrow(() -> new ResourceNotFoundException("REQUEST_NOT_FOUND", "Item request not found."));
    }

    private ReservationEntity requireReservation(UUID reservationId) {
        return reservationRepository.findById(reservationId)
            .orElseThrow(() -> new ResourceNotFoundException("RESERVATION_NOT_FOUND", "Reservation not found."));
    }

    private ItemRequestResponse toRequestResponse(ItemRequestEntity entity, PublicUserSummary requester) {
        return new ItemRequestResponse(
            entity.getId(),
            entity.getListingId(),
            entity.getRequesterId(),
            requester,
            entity.getNote(),
            entity.getStatus(),
            entity.getCreatedAt(),
            entity.getUpdatedAt()
        );
    }

    private ReservationResponse toReservationResponse(ReservationEntity entity) {
        return new ReservationResponse(
            entity.getId(),
            entity.getListingId(),
            entity.getRequestId(),
            entity.getRequesterId(),
            entity.getGiverId(),
            entity.getStatus(),
            entity.getScheduledAt(),
            entity.getExpiresAt(),
            entity.getCreatedAt(),
            entity.getUpdatedAt()
        );
    }
}
