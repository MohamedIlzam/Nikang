package lk.nikang.messaging;

import jakarta.validation.Valid;
import java.util.UUID;
import lk.nikang.shared.api.PageResponse;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.shared.security.CurrentUserResolver;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/v1")
public class MessagingController {

    private final MessagingService messagingService;
    private final SseEventHub sseEventHub;
    private final CurrentUserResolver currentUserResolver;

    public MessagingController(
        MessagingService messagingService,
        SseEventHub sseEventHub,
        CurrentUserResolver currentUserResolver
    ) {
        this.messagingService = messagingService;
        this.sseEventHub = sseEventHub;
        this.currentUserResolver = currentUserResolver;
    }

    @GetMapping("/conversations")
    public ConversationsInboxResponse getInbox(Authentication authentication) {
        return messagingService.getInbox(currentUserResolver.requireCurrentUser(authentication));
    }

    @PostMapping("/conversations")
    public ResponseEntity<ConversationDto> createConversation(
        Authentication authentication,
        @Valid @RequestBody CreateConversationRequest request
    ) {
        ConversationDto created = messagingService.createConversation(
            currentUserResolver.requireCurrentUser(authentication), request
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/conversations/{id}/messages")
    public PageResponse<MessageDto> getMessages(
        Authentication authentication,
        @PathVariable UUID id,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "30") int size
    ) {
        return messagingService.getMessages(
            currentUserResolver.requireCurrentUser(authentication), id, page, size
        );
    }

    @PostMapping("/conversations/{id}/messages")
    public ResponseEntity<MessageDto> sendMessage(
        Authentication authentication,
        @PathVariable UUID id,
        @Valid @RequestBody SendMessageRequest request
    ) {
        MessageDto created = messagingService.sendMessage(
            currentUserResolver.requireCurrentUser(authentication), id, request.text()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/conversations/{id}/read")
    public ResponseEntity<Void> markRead(Authentication authentication, @PathVariable UUID id) {
        messagingService.markRead(currentUserResolver.requireCurrentUser(authentication), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(path = "/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamEvents(Authentication authentication) {
        AuthenticatedUser actor = currentUserResolver.requireCurrentUser(authentication);
        return sseEventHub.subscribe(actor.id());
    }
}
