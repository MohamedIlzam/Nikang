package lk.nikang.wanted;

import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import lk.nikang.categories.CategoryService;
import lk.nikang.locations.LocationService;
import lk.nikang.locations.TownEntity;
import lk.nikang.shared.api.PageResponse;
import lk.nikang.shared.exception.ConflictException;
import lk.nikang.shared.exception.ForbiddenOperationException;
import lk.nikang.shared.exception.ResourceNotFoundException;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.users.PublicUserSummary;
import lk.nikang.users.UserService;
import org.locationtech.jts.geom.Point;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WantedService {

    private final WantedRequestRepository wantedRepository;
    private final OfferRepository offerRepository;
    private final CategoryService categoryService;
    private final LocationService locationService;
    private final UserService userService;

    public WantedService(
        WantedRequestRepository wantedRepository,
        OfferRepository offerRepository,
        CategoryService categoryService,
        LocationService locationService,
        UserService userService
    ) {
        this.wantedRepository = wantedRepository;
        this.offerRepository = offerRepository;
        this.categoryService = categoryService;
        this.locationService = locationService;
        this.userService = userService;
    }

    public Optional<WantedRequestEntity> findEntityById(UUID id) {
        return wantedRepository.findById(id);
    }

    public Map<UUID, WantedRequestEntity> findEntitiesByIds(Collection<UUID> ids) {
        if (ids == null || ids.isEmpty()) {
            return Map.of();
        }
        return wantedRepository.findAllById(ids).stream()
            .collect(Collectors.toMap(WantedRequestEntity::getId, w -> w));
    }

    @Transactional(readOnly = true)
    public PageResponse<WantedRequestResponse> browse(
        String q,
        String category,
        String town,
        WantedStatus status,
        int page,
        int size,
        AuthenticatedUser viewer
    ) {
        WantedStatus effectiveStatus = status != null ? status : WantedStatus.OPEN;
        String categoryParam = (category == null || category.isBlank() || "all".equalsIgnoreCase(category.trim()))
            ? ""
            : category.trim().toLowerCase(Locale.ROOT);
        String townParam = "";
        if (town != null && !town.isBlank() && !"all".equalsIgnoreCase(town.trim())) {
            townParam = locationService.requireTown(town).getCode();
        }
        String pattern = (q == null || q.isBlank())
            ? "%"
            : "%" + q.trim().toLowerCase(Locale.ROOT) + "%";

        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, 50));
        Page<WantedRequestEntity> result = wantedRepository.search(
            effectiveStatus, categoryParam, townParam, pattern, pageable
        );

        if (result.isEmpty()) {
            return new PageResponse<>(
                List.of(), result.getNumber(), result.getSize(), 0L, 0, false
            );
        }

        Set<UUID> requesterIds = result.getContent().stream()
            .map(WantedRequestEntity::getRequesterId).collect(Collectors.toSet());
        Set<String> townCodes = result.getContent().stream()
            .map(WantedRequestEntity::getTownCode).collect(Collectors.toSet());

        Map<UUID, PublicUserSummary> requesters = userService.findSummariesByIds(requesterIds);
        Map<String, TownEntity> towns = locationService.findTownsByCodes(townCodes);

        List<WantedRequestResponse> items = result.getContent().stream()
            .map(entity -> toWantedResponse(
                entity,
                towns.get(entity.getTownCode()),
                requesters.get(entity.getRequesterId()),
                viewer != null && viewer.id().equals(entity.getRequesterId())
            ))
            .toList();

        return new PageResponse<>(
            items, result.getNumber(), result.getSize(),
            result.getTotalElements(), result.getTotalPages(), result.hasNext()
        );
    }

    @Transactional(readOnly = true)
    public WantedRequestResponse getById(UUID id, AuthenticatedUser viewer) {
        WantedRequestEntity entity = requireWanted(id);
        TownEntity town = locationService.findTown(entity.getTownCode()).orElse(null);
        PublicUserSummary requester = userService.requireSummary(entity.getRequesterId());
        boolean isMine = viewer != null && viewer.id().equals(entity.getRequesterId());
        return toWantedResponse(entity, town, requester, isMine);
    }

    @Transactional
    public WantedRequestResponse create(AuthenticatedUser actor, CreateWantedRequest request) {
        String categoryCode = categoryService.requireCategory(request.category());
        TownEntity town = locationService.requireTown(request.town());
        int radiusKm = request.radiusKm() != null ? request.radiusKm() : 15;

        WantedRequestEntity entity = new WantedRequestEntity(
            actor.id(),
            request.title().trim(),
            categoryCode,
            request.description().trim(),
            town.getCode(),
            copyPoint(town.getLocation()),
            radiusKm,
            request.neededByAt(),
            request.neededByLabel() != null ? request.neededByLabel().trim() : "Flexible timing"
        );
        WantedRequestEntity saved = wantedRepository.saveAndFlush(entity);
        PublicUserSummary requester = userService.requireSummary(actor.id());
        return toWantedResponse(saved, town, requester, true);
    }

    @Transactional
    public WantedRequestResponse update(AuthenticatedUser actor, UUID id, UpdateWantedRequest request) {
        WantedRequestEntity entity = requireOwnedWanted(id, actor);

        if (request.title() != null) {
            entity.setTitle(request.title().trim());
        }
        if (request.category() != null) {
            entity.setCategoryCode(categoryService.requireCategory(request.category()));
        }
        if (request.description() != null) {
            entity.setDescription(request.description().trim());
        }
        if (request.town() != null) {
            TownEntity town = locationService.requireTown(request.town());
            entity.setTownCode(town.getCode());
            entity.setPublicPoint(copyPoint(town.getLocation()));
        }
        if (request.radiusKm() != null) {
            entity.setRadiusKm(request.radiusKm());
        }
        if (request.status() != null) {
            entity.setStatus(request.status());
        }
        if (request.neededByLabel() != null) {
            String trimmed = request.neededByLabel().trim();
            entity.setNeededByLabel(trimmed.isEmpty() ? "Flexible timing" : trimmed);
        }
        if (request.neededByAt() != null) {
            entity.setNeededByAt(request.neededByAt());
        }

        WantedRequestEntity saved = wantedRepository.saveAndFlush(entity);
        TownEntity town = locationService.findTown(saved.getTownCode()).orElse(null);
        PublicUserSummary requester = userService.requireSummary(actor.id());
        return toWantedResponse(saved, town, requester, true);
    }

    @Transactional
    public void remove(AuthenticatedUser actor, UUID id) {
        WantedRequestEntity entity = requireOwnedWanted(id, actor);
        entity.setStatus(WantedStatus.REMOVED);
        wantedRepository.saveAndFlush(entity);
    }

    @Transactional
    public OfferResponse submitOffer(AuthenticatedUser actor, UUID wantedId, CreateOfferRequest request) {
        WantedRequestEntity wanted = requireWanted(wantedId);
        if (wanted.getRequesterId().equals(actor.id())) {
            throw new ForbiddenOperationException(
                "CANNOT_OFFER_OWN_WANTED",
                "You cannot submit an offer to your own wanted request."
            );
        }
        if (wanted.getStatus() != WantedStatus.OPEN) {
            throw new ConflictException(
                "WANTED_NOT_OPEN",
                "This wanted request is no longer accepting offers."
            );
        }
        TownEntity town = locationService.requireTown(request.town());
        OfferEntity saved = offerRepository.saveAndFlush(new OfferEntity(
            wantedId,
            actor.id(),
            request.itemSummary().trim(),
            town.getCode(),
            request.availability().trim()
        ));
        return toOfferResponse(saved, wanted.getTitle(), town.getName());
    }

    @Transactional(readOnly = true)
    public List<OfferResponse> listOffersForWanted(AuthenticatedUser actor, UUID wantedId) {
        WantedRequestEntity wanted = requireOwnedWanted(wantedId, actor);
        List<OfferEntity> offers = offerRepository.findByWantedRequestIdOrderByCreatedAtDesc(wantedId);
        if (offers.isEmpty()) {
            return List.of();
        }
        Set<String> townCodes = offers.stream().map(OfferEntity::getTownCode).collect(Collectors.toSet());
        Map<String, TownEntity> towns = locationService.findTownsByCodes(townCodes);
        return offers.stream()
            .map(offer -> toOfferResponse(
                offer,
                wanted.getTitle(),
                towns.containsKey(offer.getTownCode()) ? towns.get(offer.getTownCode()).getName() : offer.getTownCode()
            ))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<OfferResponse> listMyOffers(AuthenticatedUser actor) {
        List<OfferEntity> offers = offerRepository.findByOffererIdOrderByCreatedAtDesc(actor.id());
        if (offers.isEmpty()) {
            return List.of();
        }
        Set<UUID> wantedIds = offers.stream().map(OfferEntity::getWantedRequestId).collect(Collectors.toSet());
        Set<String> townCodes = offers.stream().map(OfferEntity::getTownCode).collect(Collectors.toSet());

        Map<UUID, String> wantedTitles = wantedRepository.findAllById(wantedIds).stream()
            .collect(Collectors.toMap(WantedRequestEntity::getId, WantedRequestEntity::getTitle));
        Map<String, TownEntity> towns = locationService.findTownsByCodes(townCodes);

        return offers.stream()
            .map(offer -> toOfferResponse(
                offer,
                wantedTitles.getOrDefault(offer.getWantedRequestId(), ""),
                towns.containsKey(offer.getTownCode()) ? towns.get(offer.getTownCode()).getName() : offer.getTownCode()
            ))
            .toList();
    }

    @Transactional
    public OfferResponse acceptOffer(AuthenticatedUser actor, UUID offerId) {
        OfferEntity offer = requireOffer(offerId);
        WantedRequestEntity wanted = wantedRepository.findByIdForUpdate(offer.getWantedRequestId())
            .orElseThrow(() -> new ResourceNotFoundException("WANTED_NOT_FOUND", "Wanted request not found."));
        if (!wanted.getRequesterId().equals(actor.id())) {
            throw new ForbiddenOperationException(
                "NOT_WANTED_OWNER",
                "Only the creator of this wanted request can perform this action."
            );
        }
        if (offer.getStatus() != OfferStatus.PENDING) {
            throw new ConflictException("OFFER_NOT_PENDING", "Only pending offers can be accepted.");
        }
        if (wanted.getStatus() != WantedStatus.OPEN) {
            throw new ConflictException("WANTED_NOT_OPEN", "This wanted request is no longer open.");
        }
        offer.setStatus(OfferStatus.ACCEPTED);
        wanted.setStatus(WantedStatus.FULFILLED);
        OfferEntity saved = offerRepository.saveAndFlush(offer);
        wantedRepository.saveAndFlush(wanted);
        TownEntity town = locationService.findTown(saved.getTownCode()).orElse(null);
        return toOfferResponse(saved, wanted.getTitle(), town != null ? town.getName() : saved.getTownCode());
    }

    @Transactional
    public OfferResponse declineOffer(AuthenticatedUser actor, UUID offerId) {
        OfferEntity offer = requireOffer(offerId);
        WantedRequestEntity wanted = requireOwnedWanted(offer.getWantedRequestId(), actor);
        if (offer.getStatus() != OfferStatus.PENDING) {
            throw new ConflictException("OFFER_NOT_PENDING", "Only pending offers can be declined.");
        }
        offer.setStatus(OfferStatus.DECLINED);
        OfferEntity saved = offerRepository.saveAndFlush(offer);
        TownEntity town = locationService.findTown(saved.getTownCode()).orElse(null);
        return toOfferResponse(saved, wanted.getTitle(), town != null ? town.getName() : saved.getTownCode());
    }

    private WantedRequestEntity requireWanted(UUID id) {
        return wantedRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("WANTED_NOT_FOUND", "Wanted request not found."));
    }

    private WantedRequestEntity requireOwnedWanted(UUID id, AuthenticatedUser actor) {
        WantedRequestEntity entity = requireWanted(id);
        if (!entity.getRequesterId().equals(actor.id())) {
            throw new ForbiddenOperationException(
                "NOT_WANTED_OWNER",
                "Only the creator of this wanted request can perform this action."
            );
        }
        return entity;
    }

    private OfferEntity requireOffer(UUID offerId) {
        return offerRepository.findById(offerId)
            .orElseThrow(() -> new ResourceNotFoundException("OFFER_NOT_FOUND", "Offer not found."));
    }

    private Point copyPoint(Point source) {
        Point copy = (Point) source.copy();
        copy.setSRID(4326);
        return copy;
    }

    private WantedRequestResponse toWantedResponse(
        WantedRequestEntity entity,
        TownEntity town,
        PublicUserSummary requester,
        boolean isMine
    ) {
        return new WantedRequestResponse(
            entity.getId(),
            entity.getTitle(),
            entity.getCategoryCode(),
            entity.getDescription(),
            town != null ? town.getName() : entity.getTownCode(),
            town != null ? town.getDistrict() : "",
            entity.getRadiusKm(),
            requester,
            entity.getStatus(),
            entity.getNeededByAt(),
            entity.getNeededByLabel(),
            entity.getCreatedAt(),
            isMine
        );
    }

    private OfferResponse toOfferResponse(OfferEntity offer, String wantedTitle, String townName) {
        return new OfferResponse(
            offer.getId(),
            offer.getWantedRequestId(),
            wantedTitle,
            offer.getItemSummary(),
            townName,
            offer.getAvailability(),
            offer.getStatus(),
            offer.getCreatedAt()
        );
    }
}
