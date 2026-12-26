package lk.nikang.listings;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import lk.nikang.categories.CategoryService;
import lk.nikang.locations.LocationService;
import lk.nikang.locations.TownEntity;
import lk.nikang.media.MediaService;
import lk.nikang.media.PublishedMedia;
import lk.nikang.shared.api.PageResponse;
import lk.nikang.shared.exception.BadRequestException;
import lk.nikang.shared.exception.ConflictException;
import lk.nikang.shared.exception.ForbiddenOperationException;
import lk.nikang.shared.exception.ResourceNotFoundException;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.users.PublicUserSummary;
import lk.nikang.users.UserService;
import org.locationtech.jts.geom.Point;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class ListingService {

    private static final int MAX_IMAGES = 5;
    private static final int MAX_SUMMARY_LENGTH = 160;

    private final ListingRepository listingRepository;
    private final ListingSearchDao listingSearchDao;
    private final CategoryService categoryService;
    private final LocationService locationService;
    private final UserService userService;
    private final MediaService mediaService;

    public ListingService(
        ListingRepository listingRepository,
        ListingSearchDao listingSearchDao,
        CategoryService categoryService,
        LocationService locationService,
        UserService userService,
        MediaService mediaService
    ) {
        this.listingRepository = listingRepository;
        this.listingSearchDao = listingSearchDao;
        this.categoryService = categoryService;
        this.locationService = locationService;
        this.userService = userService;
        this.mediaService = mediaService;
    }

    public boolean existsById(UUID listingId) {
        return listingRepository.existsById(listingId);
    }

    public Optional<ListingEntity> findEntityById(UUID listingId) {
        return listingRepository.findById(listingId);
    }

    public Optional<ListingEntity> findEntityForUpdate(UUID listingId) {
        return listingRepository.findByIdForUpdate(listingId);
    }

    public List<ListingEntity> findOwnedEntities(UUID giverId) {
        return listingRepository.findByGiverIdOrderByCreatedAtDesc(giverId);
    }

    public Map<UUID, ListingEntity> findEntitiesByIds(Collection<UUID> ids) {
        if (ids == null || ids.isEmpty()) {
            return Map.of();
        }
        return listingRepository.findAllById(ids).stream()
            .collect(Collectors.toMap(ListingEntity::getId, l -> l));
    }

    public ListingEntity saveEntity(ListingEntity entity) {
        return listingRepository.saveAndFlush(entity);
    }

    @Transactional(readOnly = true)
    public PageResponse<ListingResponse> search(ListingSearchQuery query, AuthenticatedUser viewer) {
        TownEntity refTown = null;
        if (query.town() != null && !query.town().isBlank() && !"all".equalsIgnoreCase(query.town().trim())) {
            refTown = locationService.requireTown(query.town());
        }

        int size = Math.clamp(query.size(), 1, 50);
        int page = Math.max(query.page(), 0);
        ListingSearchDao.SearchResultPage result = listingSearchDao.search(query, refTown);
        int totalPages = result.totalElements() == 0L
            ? 0
            : (int) Math.ceil((double) result.totalElements() / size);
        if (result.rows().isEmpty()) {
            return new PageResponse<>(List.of(), page, size, result.totalElements(), totalPages, false);
        }

        List<UUID> listingIds = result.rows().stream().map(ListingSearchDao.ListingRow::id).toList();
        Set<UUID> giverIds = result.rows().stream().map(ListingSearchDao.ListingRow::giverId).collect(Collectors.toSet());
        Set<String> townCodes = result.rows().stream().map(ListingSearchDao.ListingRow::townCode).collect(Collectors.toSet());

        Map<UUID, List<ListingImageDto>> imagesByListing = listingSearchDao.loadImagesByListingIds(listingIds);
        Map<UUID, PublicUserSummary> giversById = userService.findSummariesByIds(giverIds);
        Map<String, TownEntity> townsByCode = locationService.findTownsByCodes(townCodes);

        List<ListingResponse> content = result.rows().stream()
            .map(row -> toResponse(
                row,
                imagesByListing.getOrDefault(row.id(), List.of()),
                giversById.get(row.giverId()),
                townsByCode.get(row.townCode()),
                viewer
            ))
            .toList();

        boolean hasNext = page + 1 < totalPages;
        return new PageResponse<>(content, page, size, result.totalElements(), totalPages, hasNext);
    }

    @Transactional(readOnly = true)
    public List<ListingResponse> getMine(AuthenticatedUser currentUser) {
        List<ListingEntity> entities = listingRepository.findByGiverIdOrderByCreatedAtDesc(currentUser.id());
        if (entities.isEmpty()) {
            return List.of();
        }
        Set<String> townCodes = entities.stream().map(ListingEntity::getTownCode).collect(Collectors.toSet());
        Map<String, TownEntity> townsByCode = locationService.findTownsByCodes(townCodes);
        PublicUserSummary giver = userService.requireSummary(currentUser.id());

        return entities.stream()
            .map(entity -> toResponse(entity, townsByCode.get(entity.getTownCode()), giver, true, true))
            .toList();
    }

    @Transactional(readOnly = true)
    public ListingResponse getById(UUID listingId, AuthenticatedUser viewer) {
        ListingEntity entity = requireListing(listingId);
        boolean isMine = viewer != null && viewer.id().equals(entity.getGiverId());
        if (!isMine && (entity.getStatus() == ListingStatus.DRAFT || entity.getStatus() == ListingStatus.REMOVED)) {
            throw new ResourceNotFoundException("LISTING_NOT_FOUND", "Listing not found.");
        }
        TownEntity town = locationService.findTown(entity.getTownCode()).orElse(null);
        PublicUserSummary giver = userService.requireSummary(entity.getGiverId());

        boolean canViewPrivateHandover = isMine
            || (viewer != null && listingRepository.isAcceptedRequester(entity.getId(), viewer.id()));

        return toResponse(entity, town, giver, isMine, canViewPrivateHandover);
    }

    @Transactional
    public ListingResponse create(AuthenticatedUser currentUser, CreateListingRequest request) {
        String categoryCode = categoryService.requireCategory(request.category());
        TownEntity town = locationService.requireTown(request.town());
        validateDeadline(request.isUrgent(), request.deadlineAt());

        String title = request.title().trim();
        String description = request.description().trim();
        String summary = buildSummary(description);

        ListingEntity entity = new ListingEntity(
            currentUser.id(),
            title,
            summary,
            description,
            categoryCode,
            request.condition(),
            ListingStatus.AVAILABLE,
            request.isUrgent(),
            request.deadlineAt(),
            town.getCode(),
            copyPoint(town.getLocation()),
            trimToEmpty(request.handoverSpot()),
            trimToEmpty(request.pickupNotes())
        );

        List<ListingImageEntity> promotedImages = List.of();
        if (request.images() != null && !request.images().isEmpty()) {
            promotedImages = buildImages(request.images(), currentUser.id());
            entity.replaceImages(promotedImages);
        }

        ListingEntity saved = listingRepository.saveAndFlush(entity);
        scheduleRollbackCleanup(promotedImages.stream().map(ListingImageEntity::getObjectKey).toList());
        PublicUserSummary giver = userService.requireSummary(currentUser.id());
        return toResponse(saved, town, giver, true, true);
    }

    @Transactional
    public ListingResponse update(AuthenticatedUser currentUser, UUID listingId, UpdateListingRequest request) {
        ListingEntity entity = requireOwnedListing(listingId, currentUser);

        if (request.title() != null) {
            entity.setTitle(request.title().trim());
        }
        if (request.description() != null) {
            String desc = request.description().trim();
            entity.setDescription(desc);
            entity.setSummary(buildSummary(desc));
        }
        if (request.category() != null) {
            entity.setCategoryCode(categoryService.requireCategory(request.category()));
        }
        if (request.condition() != null) {
            entity.setCondition(request.condition());
        }
        if (request.town() != null) {
            TownEntity town = locationService.requireTown(request.town());
            entity.setTownCode(town.getCode());
            entity.setPublicPoint(copyPoint(town.getLocation()));
        }

        boolean nextUrgent = request.isUrgent() != null ? request.isUrgent() : entity.isUrgent();
        Instant nextDeadline = request.deadlineAt() != null ? request.deadlineAt() : entity.getDeadlineAt();
        validateDeadline(nextUrgent, nextDeadline);
        entity.setUrgent(nextUrgent);
        entity.setDeadlineAt(nextUrgent ? nextDeadline : request.deadlineAt());

        if (request.handoverSpot() != null) {
            entity.setHandoverSpot(trimToEmpty(request.handoverSpot()));
        }
        if (request.pickupNotes() != null) {
            entity.setPickupNotes(trimToEmpty(request.pickupNotes()));
        }
        List<String> orphanedKeys = List.of();
        if (request.images() != null) {
            Set<String> previousKeys = entity.getImages().stream()
                .map(ListingImageEntity::getObjectKey)
                .collect(Collectors.toSet());
            List<ListingImageEntity> nextImages = buildImages(request.images(), currentUser.id());
            Set<String> nextKeys = nextImages.stream()
                .map(ListingImageEntity::getObjectKey)
                .collect(Collectors.toSet());
            Set<String> removed = new HashSet<>(previousKeys);
            removed.removeAll(nextKeys);
            orphanedKeys = new ArrayList<>(removed);
            entity.replaceImages(nextImages);
        }

        ListingEntity saved = listingRepository.saveAndFlush(entity);
        scheduleOrphanCleanupAfterCommit(orphanedKeys);
        TownEntity town = locationService.findTown(saved.getTownCode()).orElse(null);
        PublicUserSummary giver = userService.requireSummary(currentUser.id());
        return toResponse(saved, town, giver, true, true);
    }

    @Transactional
    public ListingResponse updateStatus(AuthenticatedUser currentUser, UUID listingId, ListingStatus nextStatus) {
        ListingEntity entity = requireOwnedListing(listingId, currentUser);
        if (entity.getStatus() == ListingStatus.AVAILABLE
            && nextStatus == ListingStatus.RESERVED
            && entity.isExpired(Instant.now())) {
            throw new ConflictException(
                "LISTING_EXPIRED",
                "This listing has expired and cannot be reserved."
            );
        }
        if (entity.getStatus() == ListingStatus.RESERVED
            && nextStatus != ListingStatus.RESERVED
            && listingRepository.hasActiveReservation(entity.getId())) {
            throw new ConflictException(
                "ACTIVE_RESERVATION_EXISTS",
                "Cancel or complete the active reservation before changing listing status."
            );
        }
        ListingLifecycle.assertTransition(entity.getStatus(), nextStatus);
        entity.setStatus(nextStatus);

        ListingEntity saved = listingRepository.saveAndFlush(entity);
        TownEntity town = locationService.findTown(saved.getTownCode()).orElse(null);
        PublicUserSummary giver = userService.requireSummary(currentUser.id());
        return toResponse(saved, town, giver, true, true);
    }

    @Transactional
    public void remove(AuthenticatedUser currentUser, UUID listingId) {
        ListingEntity entity = requireOwnedListing(listingId, currentUser);
        ListingLifecycle.assertTransition(entity.getStatus(), ListingStatus.REMOVED);
        List<String> keysToCheck = entity.getImages().stream()
            .map(ListingImageEntity::getObjectKey)
            .toList();
        entity.setStatus(ListingStatus.REMOVED);
        listingRepository.saveAndFlush(entity);
        scheduleOrphanCleanupAfterCommit(keysToCheck);
    }

    private ListingEntity requireListing(UUID listingId) {
        return listingRepository.findById(listingId)
            .orElseThrow(() -> new ResourceNotFoundException("LISTING_NOT_FOUND", "Listing not found."));
    }

    private ListingEntity requireOwnedListing(UUID listingId, AuthenticatedUser currentUser) {
        ListingEntity entity = requireListing(listingId);
        if (!entity.getGiverId().equals(currentUser.id())) {
            throw new ForbiddenOperationException(
                "NOT_LISTING_OWNER",
                "Only the owner of this listing can perform this action."
            );
        }
        return entity;
    }

    private List<ListingImageEntity> buildImages(List<CreateListingImageRequest> requests, UUID userId) {
        if (requests.size() > MAX_IMAGES) {
            throw new BadRequestException("TOO_MANY_IMAGES", "At most 5 images are allowed per listing.");
        }
        List<ListingImageEntity> entities = new ArrayList<>(requests.size());
        try {
            for (int i = 0; i < requests.size(); i++) {
                CreateListingImageRequest req = requests.get(i);
                PublishedMedia published = mediaService.publishStagedImage(
                    req.objectKey(),
                    userId,
                    req.contentType(),
                    req.sizeBytes()
                );
                entities.add(new ListingImageEntity(
                    published.objectKey(),
                    published.publicUrl(),
                    trimToEmpty(req.alt()),
                    published.contentType(),
                    published.sizeBytes(),
                    (short) i,
                    true
                ));
            }
            return entities;
        } catch (RuntimeException ex) {
            for (ListingImageEntity promoted : entities) {
                mediaService.deleteObjectQuietly(promoted.getObjectKey());
            }
            throw ex;
        }
    }

    private void scheduleRollbackCleanup(List<String> promotedKeys) {
        if (promotedKeys == null || promotedKeys.isEmpty()
            || !TransactionSynchronizationManager.isSynchronizationActive()) {
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) {
                    for (String key : promotedKeys) {
                        mediaService.deleteObjectQuietly(key);
                    }
                }
            }
        });
    }

    private void scheduleOrphanCleanupAfterCommit(List<String> candidateKeys) {
        if (candidateKeys == null || candidateKeys.isEmpty()) {
            return;
        }
        List<String> unreferenced = candidateKeys.stream()
            .filter(key -> listingRepository.countImageReferences(key) == 0)
            .toList();
        if (unreferenced.isEmpty()) {
            return;
        }
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    for (String key : unreferenced) {
                        mediaService.deleteObjectQuietly(key);
                    }
                }
            });
        } else {
            for (String key : unreferenced) {
                mediaService.deleteObjectQuietly(key);
            }
        }
    }

    private void validateDeadline(boolean isUrgent, Instant deadlineAt) {
        if (isUrgent && (deadlineAt == null || !deadlineAt.isAfter(Instant.now()))) {
            throw new BadRequestException(
                "INVALID_DEADLINE",
                "Urgent pickups require a future collection deadline."
            );
        }
    }

    private String buildSummary(String description) {
        String collapsed = description.replaceAll("\\s+", " ").trim();
        if (collapsed.length() <= MAX_SUMMARY_LENGTH) {
            return collapsed;
        }
        return collapsed.substring(0, MAX_SUMMARY_LENGTH - 3).trim() + "...";
    }

    private String trimToEmpty(String value) {
        return value == null ? "" : value.trim();
    }

    private Point copyPoint(Point source) {
        Point copy = (Point) source.copy();
        copy.setSRID(4326);
        return copy;
    }

    private ListingResponse toResponse(
        ListingSearchDao.ListingRow row,
        List<ListingImageDto> images,
        PublicUserSummary giver,
        TownEntity town,
        AuthenticatedUser viewer
    ) {
        boolean isMine = viewer != null && viewer.id().equals(row.giverId());
        PrivateHandoverDto privateHandover = isMine
            ? new PrivateHandoverDto(row.pickupNotes(), row.handoverSpot())
            : null;
        PublicLocationDto location = new PublicLocationDto(
            town != null ? town.getName() : row.townCode(),
            town != null ? town.getDistrict() : "",
            row.distanceKm()
        );
        ListingStatus effectiveStatus =
            row.status() == ListingStatus.AVAILABLE
                && row.deadlineAt() != null
                && !row.deadlineAt().isAfter(Instant.now())
                ? ListingStatus.EXPIRED
                : row.status();
        return new ListingResponse(
            row.id(),
            row.title(),
            row.summary(),
            row.description(),
            row.categoryCode(),
            row.condition(),
            effectiveStatus,
            row.isUrgent(),
            row.deadlineAt(),
            images,
            location,
            privateHandover,
            giver,
            row.createdAt(),
            row.updatedAt(),
            isMine
        );
    }

    private ListingResponse toResponse(
        ListingEntity entity,
        TownEntity town,
        PublicUserSummary giver,
        boolean isMine,
        boolean canViewPrivateHandover
    ) {
        List<ListingImageDto> images = entity.getImages().stream()
            .map(img -> new ListingImageDto(img.getId(), img.getPublicUrl(), img.getAltText(), img.getSortOrder()))
            .toList();
        PublicLocationDto location = new PublicLocationDto(
            town != null ? town.getName() : entity.getTownCode(),
            town != null ? town.getDistrict() : "",
            null
        );
        PrivateHandoverDto privateHandover = canViewPrivateHandover
            ? new PrivateHandoverDto(entity.getPickupNotes(), entity.getHandoverSpot())
            : null;
        ListingStatus effectiveStatus =
            entity.getStatus() == ListingStatus.AVAILABLE && entity.isExpired(Instant.now())
                ? ListingStatus.EXPIRED
                : entity.getStatus();
        return new ListingResponse(
            entity.getId(),
            entity.getTitle(),
            entity.getSummary(),
            entity.getDescription(),
            entity.getCategoryCode(),
            entity.getCondition(),
            effectiveStatus,
            entity.isUrgent(),
            entity.getDeadlineAt(),
            images,
            location,
            privateHandover,
            giver,
            entity.getCreatedAt(),
            entity.getUpdatedAt(),
            isMine
        );
    }
}
