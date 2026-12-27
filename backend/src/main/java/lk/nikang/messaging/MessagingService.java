package lk.nikang.messaging;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import lk.nikang.listings.ListingEntity;
import lk.nikang.listings.ListingService;
import lk.nikang.locations.LocationService;
import lk.nikang.locations.TownEntity;
import lk.nikang.shared.api.PageResponse;
import lk.nikang.shared.exception.BadRequestException;
import lk.nikang.shared.exception.ForbiddenOperationException;
import lk.nikang.shared.exception.ResourceNotFoundException;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.users.PublicUserSummary;
import lk.nikang.users.UserService;
import lk.nikang.wanted.WantedRequestEntity;
import lk.nikang.wanted.WantedService;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class MessagingService {

    private final ConversationRepository conversationRepository;
    private final ConversationParticipantRepository participantRepository;
    private final MessageRepository messageRepository;
    private final ListingService listingService;
    private final WantedService wantedService;
    private final LocationService locationService;
    private final UserService userService;
    private final ApplicationEventPublisher eventPublisher;
    private final TransactionTemplate requiresNewTx;

    public MessagingService(
        ConversationRepository conversationRepository,
        ConversationParticipantRepository participantRepository,
        MessageRepository messageRepository,
        ListingService listingService,
        WantedService wantedService,
        LocationService locationService,
        UserService userService,
        ApplicationEventPublisher eventPublisher,
        PlatformTransactionManager transactionManager
    ) {
        this.conversationRepository = conversationRepository;
        this.participantRepository = participantRepository;
        this.messageRepository = messageRepository;
        this.listingService = listingService;
        this.wantedService = wantedService;
        this.locationService = locationService;
        this.userService = userService;
        this.eventPublisher = eventPublisher;
        this.requiresNewTx = new TransactionTemplate(transactionManager);
        this.requiresNewTx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    @Transactional(readOnly = true)
    public ConversationsInboxResponse getInbox(AuthenticatedUser viewer) {
        List<ConversationParticipantEntity> myMemberships = participantRepository.findByIdUserId(viewer.id());
        if (myMemberships.isEmpty()) {
            return new ConversationsInboxResponse(List.of(), Map.of());
        }
        Set<UUID> conversationIds = myMemberships.stream()
            .map(m -> m.getId().getConversationId())
            .collect(Collectors.toSet());

        List<ConversationEntity> conversations = conversationRepository
            .findByIdInOrderByLastMessageAtDesc(conversationIds);
        List<ConversationParticipantEntity> allParticipants = participantRepository
            .findByIdConversationIdIn(conversationIds);
        Map<UUID, List<ConversationParticipantEntity>> participantsByConv = allParticipants.stream()
            .collect(Collectors.groupingBy(p -> p.getId().getConversationId()));

        Set<UUID> allUserIds = allParticipants.stream()
            .map(p -> p.getId().getUserId())
            .collect(Collectors.toSet());
        Map<UUID, PublicUserSummary> usersById = userService.findSummariesByIds(allUserIds);

        Set<UUID> listingIds = new HashSet<>();
        Set<UUID> wantedIds = new HashSet<>();
        for (ConversationEntity conv : conversations) {
            if (conv.getListingId() != null) {
                listingIds.add(conv.getListingId());
            }
            if (conv.getWantedRequestId() != null) {
                wantedIds.add(conv.getWantedRequestId());
            }
        }
        Map<UUID, ListingEntity> listingsById = listingService.findEntitiesByIds(listingIds);
        Map<UUID, WantedRequestEntity> wantedById = wantedService.findEntitiesByIds(wantedIds);

        Set<String> townCodes = new HashSet<>();
        listingsById.values().forEach(l -> townCodes.add(l.getTownCode()));
        wantedById.values().forEach(w -> townCodes.add(w.getTownCode()));
        Map<String, TownEntity> townsByCode = locationService.findTownsByCodes(townCodes);

        List<ConversationDto> conversationDtos = new ArrayList<>(conversations.size());
        for (ConversationEntity conv : conversations) {
            List<ConversationParticipantEntity> participants = participantsByConv.getOrDefault(conv.getId(), List.of());
            ContextInfo ctx = resolveContext(conv, listingsById, wantedById, townsByCode);
            conversationDtos.add(toConversationDto(conv, participants, usersById, viewer.id(), ctx));
        }

        List<MessageEntity> allMessages = messageRepository.findByConversationIdInOrderByCreatedAtAsc(conversationIds);
        Map<UUID, List<MessageDto>> threads = new LinkedHashMap<>();
        for (UUID convId : conversationIds) {
            threads.put(convId, new ArrayList<>());
        }
        for (MessageEntity msg : allMessages) {
            List<ConversationParticipantEntity> participants = participantsByConv
                .getOrDefault(msg.getConversationId(), List.of());
            threads.computeIfAbsent(msg.getConversationId(), ignored -> new ArrayList<>())
                .add(toMessageDto(msg, participants, viewer.id()));
        }

        return new ConversationsInboxResponse(conversationDtos, threads);
    }

    public ConversationDto createConversation(AuthenticatedUser actor, CreateConversationRequest request) {
        if (request.listingId() == null && request.wantedRequestId() == null) {
            throw new BadRequestException(
                "MISSING_CONVERSATION_CONTEXT",
                "Either listingId or wantedRequestId is required."
            );
        }

        ConversationType type;
        UUID defaultCounterpartId;
        String itemTitle;
        String townName;
        if (request.listingId() != null) {
            ListingEntity listing = listingService.findEntityById(request.listingId())
                .orElseThrow(() -> new ResourceNotFoundException("LISTING_NOT_FOUND", "Listing not found."));
            type = ConversationType.REQUEST;
            defaultCounterpartId = listing.getGiverId();
            itemTitle = listing.getTitle();
            townName = locationService.findTown(listing.getTownCode())
                .map(TownEntity::getName).orElse(listing.getTownCode());
        } else {
            WantedRequestEntity wanted = wantedService.findEntityById(request.wantedRequestId())
                .orElseThrow(() -> new ResourceNotFoundException("WANTED_NOT_FOUND", "Wanted request not found."));
            type = ConversationType.OFFER;
            defaultCounterpartId = wanted.getRequesterId();
            itemTitle = wanted.getTitle();
            townName = locationService.findTown(wanted.getTownCode())
                .map(TownEntity::getName).orElse(wanted.getTownCode());
        }

        UUID counterpartId;
        if (request.counterpartUserId() != null) {
            boolean isContextOwner = actor.id().equals(defaultCounterpartId);
            if (!isContextOwner && !request.counterpartUserId().equals(defaultCounterpartId)) {
                throw new ForbiddenOperationException(
                    "INVALID_CONVERSATION_COUNTERPART",
                    "Only the listing or wanted-request owner can choose a different conversation counterpart."
                );
            }
            counterpartId = request.counterpartUserId();
        } else {
            counterpartId = defaultCounterpartId;
        }
        if (counterpartId.equals(actor.id())) {
            throw new BadRequestException(
                "CANNOT_MESSAGE_SELF",
                "You cannot start a conversation with yourself."
            );
        }
        PublicUserSummary counterpart = userService.requireSummary(counterpartId);
        PublicUserSummary actorSummary = userService.requireSummary(actor.id());
        String pairKey = buildPairKey(actor.id(), counterpart.id());
        String trimmedBody = request.initialMessage().trim();
        ContextInfo ctx = new ContextInfo(itemTitle, townName);

        Optional<ConversationEntity> existing = findExistingConversation(request, pairKey);
        if (existing.isPresent()) {
            return requiresNewTx.execute(ignored ->
                reuseConversation(existing.get().getId(), actor.id(), counterpart, actorSummary, trimmedBody, ctx)
            );
        }

        try {
            return requiresNewTx.execute(ignored ->
                insertNewConversation(request, type, pairKey, actor.id(), counterpart, actorSummary, trimmedBody, ctx)
            );
        } catch (DataIntegrityViolationException ex) {
            ConversationEntity winner = findExistingConversation(request, pairKey)
                .orElseThrow(() -> ex);
            return requiresNewTx.execute(ignored ->
                reuseConversation(winner.getId(), actor.id(), counterpart, actorSummary, trimmedBody, ctx)
            );
        }
    }

    private Optional<ConversationEntity> findExistingConversation(CreateConversationRequest request, String pairKey) {
        if (request.listingId() != null) {
            return conversationRepository.findByListingIdAndParticipantPairKey(request.listingId(), pairKey);
        }
        return conversationRepository.findByWantedRequestIdAndParticipantPairKey(request.wantedRequestId(), pairKey);
    }

    private ConversationDto insertNewConversation(
        CreateConversationRequest request,
        ConversationType type,
        String pairKey,
        UUID actorId,
        PublicUserSummary counterpart,
        PublicUserSummary actorSummary,
        String trimmedBody,
        ContextInfo ctx
    ) {
        Instant now = nowMicros();
        ConversationEntity conv = conversationRepository.saveAndFlush(new ConversationEntity(
            request.listingId(),
            request.wantedRequestId(),
            type,
            trimmedBody,
            now,
            pairKey
        ));

        ConversationParticipantEntity actorPart = participantRepository.saveAndFlush(
            new ConversationParticipantEntity(conv.getId(), actorId, now)
        );
        ConversationParticipantEntity otherPart = participantRepository.saveAndFlush(
            new ConversationParticipantEntity(conv.getId(), counterpart.id(), null)
        );
        MessageEntity message = messageRepository.saveAndFlush(
            new MessageEntity(conv.getId(), actorId, trimmedBody, now)
        );

        Map<UUID, PublicUserSummary> users = new HashMap<>();
        users.put(counterpart.id(), counterpart);
        users.put(actorId, actorSummary);
        publishMessageEvent(List.of(actorId, counterpart.id()), message);
        return toConversationDto(conv, List.of(actorPart, otherPart), users, actorId, ctx);
    }

    private ConversationDto reuseConversation(
        UUID conversationId,
        UUID actorId,
        PublicUserSummary counterpart,
        PublicUserSummary actorSummary,
        String trimmedBody,
        ContextInfo ctx
    ) {
        ConversationEntity conv = conversationRepository.findById(conversationId)
            .orElseThrow(() -> new ResourceNotFoundException("CONVERSATION_NOT_FOUND", "Conversation not found."));
        List<ConversationParticipantEntity> participants = participantRepository.findByIdConversationId(conversationId);
        Instant now = nowMicros();
        MessageEntity message = messageRepository.saveAndFlush(
            new MessageEntity(conversationId, actorId, trimmedBody, now)
        );
        conv.setLastMessageText(trimmedBody);
        conv.setLastMessageAt(now);
        conversationRepository.saveAndFlush(conv);

        List<UUID> participantIds = new ArrayList<>(participants.size());
        for (ConversationParticipantEntity p : participants) {
            participantIds.add(p.getId().getUserId());
            if (p.getId().getUserId().equals(actorId)) {
                p.setLastReadAt(now);
                participantRepository.saveAndFlush(p);
            }
        }
        Map<UUID, PublicUserSummary> users = new HashMap<>();
        users.put(counterpart.id(), counterpart);
        users.put(actorId, actorSummary);
        publishMessageEvent(participantIds, message);
        return toConversationDto(conv, participants, users, actorId, ctx);
    }

    private String buildPairKey(UUID a, UUID b) {
        String sa = a.toString();
        String sb = b.toString();
        return sa.compareTo(sb) <= 0 ? sa + ":" + sb : sb + ":" + sa;
    }

    @Transactional(readOnly = true)
    public PageResponse<MessageDto> getMessages(
        AuthenticatedUser viewer,
        UUID conversationId,
        int page,
        int size
    ) {
        List<ConversationParticipantEntity> participants = requireParticipantAccess(conversationId, viewer.id());
        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, 100));
        Page<MessageEntity> result = messageRepository.findByConversationIdOrderByCreatedAtDesc(
            conversationId, pageable
        );
        List<MessageDto> items = result.getContent().stream()
            .map(msg -> toMessageDto(msg, participants, viewer.id()))
            .toList();
        return new PageResponse<>(
            items, result.getNumber(), result.getSize(),
            result.getTotalElements(), result.getTotalPages(), result.hasNext()
        );
    }

    @Transactional
    public MessageDto sendMessage(AuthenticatedUser actor, UUID conversationId, String text) {
        List<ConversationParticipantEntity> participants = requireParticipantAccess(conversationId, actor.id());
        ConversationEntity conv = conversationRepository.findById(conversationId)
            .orElseThrow(() -> new ResourceNotFoundException("CONVERSATION_NOT_FOUND", "Conversation not found."));

        String trimmed = text.trim();
        Instant now = nowMicros();
        MessageEntity savedMessage = messageRepository.saveAndFlush(
            new MessageEntity(conversationId, actor.id(), trimmed, now)
        );

        conv.setLastMessageText(trimmed);
        conv.setLastMessageAt(now);
        conversationRepository.saveAndFlush(conv);

        List<UUID> participantIds = new ArrayList<>(participants.size());
        for (ConversationParticipantEntity p : participants) {
            participantIds.add(p.getId().getUserId());
            if (p.getId().getUserId().equals(actor.id())) {
                p.setLastReadAt(now);
                participantRepository.saveAndFlush(p);
            }
        }

        publishMessageEvent(participantIds, savedMessage);
        return toMessageDto(savedMessage, participants, actor.id());
    }

    @Transactional
    public void markRead(AuthenticatedUser actor, UUID conversationId) {
        List<ConversationParticipantEntity> participants = requireParticipantAccess(conversationId, actor.id());
        Instant now = nowMicros();
        for (ConversationParticipantEntity p : participants) {
            if (p.getId().getUserId().equals(actor.id())) {
                p.setLastReadAt(now);
                participantRepository.saveAndFlush(p);
                return;
            }
        }
    }

    private List<ConversationParticipantEntity> requireParticipantAccess(UUID conversationId, UUID userId) {
        if (!conversationRepository.existsById(conversationId)) {
            throw new ResourceNotFoundException("CONVERSATION_NOT_FOUND", "Conversation not found.");
        }
        List<ConversationParticipantEntity> participants = participantRepository
            .findByIdConversationId(conversationId);
        boolean isParticipant = participants.stream()
            .anyMatch(p -> p.getId().getUserId().equals(userId));
        if (!isParticipant) {
            throw new ForbiddenOperationException(
                "NOT_CONVERSATION_PARTICIPANT",
                "You do not have access to this conversation."
            );
        }
        return participants;
    }

    private void publishMessageEvent(List<UUID> participantIds, MessageEntity message) {
        Map<String, Object> payload = Map.of(
            "conversationId", message.getConversationId().toString(),
            "messageId", message.getId().toString(),
            "senderId", message.getSenderId().toString(),
            "text", message.getBody(),
            "createdAt", message.getCreatedAt().toString()
        );
        eventPublisher.publishEvent(new MessageCreatedEvent(participantIds, payload));
    }

    private ContextInfo resolveContext(
        ConversationEntity conv,
        Map<UUID, ListingEntity> listings,
        Map<UUID, WantedRequestEntity> wanted,
        Map<String, TownEntity> towns
    ) {
        if (conv.getListingId() != null && listings.containsKey(conv.getListingId())) {
            ListingEntity l = listings.get(conv.getListingId());
            String townName = towns.containsKey(l.getTownCode())
                ? towns.get(l.getTownCode()).getName() : l.getTownCode();
            return new ContextInfo(l.getTitle(), townName);
        }
        if (conv.getWantedRequestId() != null && wanted.containsKey(conv.getWantedRequestId())) {
            WantedRequestEntity w = wanted.get(conv.getWantedRequestId());
            String townName = towns.containsKey(w.getTownCode())
                ? towns.get(w.getTownCode()).getName() : w.getTownCode();
            return new ContextInfo(w.getTitle(), townName);
        }
        return new ContextInfo("Marketplace item", "");
    }

    private ConversationDto toConversationDto(
        ConversationEntity conv,
        List<ConversationParticipantEntity> participants,
        Map<UUID, PublicUserSummary> users,
        UUID viewerId,
        ContextInfo ctx
    ) {
        List<UUID> participantIds = participants.stream()
            .map(p -> p.getId().getUserId())
            .toList();

        List<UUID> unreadIds = participants.stream()
            .filter(p -> p.getLastReadAt() == null || p.getLastReadAt().isBefore(conv.getLastMessageAt()))
            .map(p -> p.getId().getUserId())
            .toList();

        String counterpartName = participants.stream()
            .map(p -> p.getId().getUserId())
            .filter(id -> !id.equals(viewerId))
            .map(users::get)
            .filter(u -> u != null)
            .map(PublicUserSummary::displayName)
            .findFirst()
            .orElse("Community member");

        return new ConversationDto(
            conv.getId(),
            conv.getListingId(),
            conv.getWantedRequestId(),
            counterpartName,
            ctx.itemTitle(),
            ctx.town(),
            conv.getLastMessageText(),
            conv.getLastMessageAt(),
            participantIds,
            unreadIds,
            conv.getType().name().toLowerCase(Locale.ROOT)
        );
    }

    private MessageDto toMessageDto(
        MessageEntity msg,
        List<ConversationParticipantEntity> participants,
        UUID viewerId
    ) {
        List<UUID> readBy = participants.stream()
            .filter(p -> p.getId().getUserId().equals(msg.getSenderId())
                || (p.getLastReadAt() != null && !p.getLastReadAt().isBefore(msg.getCreatedAt())))
            .map(p -> p.getId().getUserId())
            .toList();

        return new MessageDto(
            msg.getId(),
            msg.getConversationId(),
            msg.getSenderId(),
            msg.getSenderId().equals(viewerId) ? "me" : "them",
            msg.getBody(),
            msg.getCreatedAt(),
            readBy
        );
    }

    private Instant nowMicros() {
        return Instant.now().truncatedTo(ChronoUnit.MICROS);
    }

    private record ContextInfo(String itemTitle, String town) {
    }
}
