package lk.nikang.messaging;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oidcLogin;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.users.UserEntity;
import lk.nikang.users.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers(disabledWithoutDocker = true)
class MessagingIntegrationTest {

    private static final DockerImageName POSTGIS_IMAGE =
        DockerImageName.parse("postgis/postgis:16-3.4-alpine").asCompatibleSubstituteFor("postgres");

    @Container
    @ServiceConnection
    static final PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>(POSTGIS_IMAGE);

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MessagingService messagingService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private ApplicationEventPublisher eventPublisher;

    @Autowired
    private PlatformTransactionManager transactionManager;

    @MockitoSpyBean
    private SseEventHub sseEventHub;

    @Test
    void enforcesParticipantIsolationReadTrackingPaginationAndSse() throws Exception {
        var giver = oidcLogin().idToken(t -> t.subject("msg-giver-001").claim("name", "Anushka Perera"));
        var requester = oidcLogin().idToken(t -> t.subject("msg-req-001").claim("name", "Dinesh Silva"));
        var stranger = oidcLogin().idToken(t -> t.subject("msg-stranger-001").claim("name", "Unrelated User"));

        MvcResult listingResult = mockMvc.perform(post("/api/v1/listings")
                .with(giver)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Study Desk Lamp",
                      "description": "LED desk lamp in great shape for university students.",
                      "category": "electronics",
                      "condition": "GOOD",
                      "town": "Kandy",
                      "isUrgent": false
                    }
                    """))
            .andExpect(status().isCreated())
            .andReturn();

        UUID listingId = UUID.fromString(
            objectMapper.readTree(listingResult.getResponse().getContentAsString()).get("id").asText()
        );

        // Ensure stranger exists as a user
        mockMvc.perform(get("/api/v1/auth/me").with(stranger))
            .andExpect(status().isOk());

        // Requester starts conversation with giver
        MvcResult convResult = mockMvc.perform(post("/api/v1/conversations")
                .with(requester)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "listingId": "%s",
                      "initialMessage": "Hi! Can I collect this desk lamp on Saturday?"
                    }
                    """.formatted(listingId)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.type").value("request"))
            .andExpect(jsonPath("$.unreadByParticipantIds.length()").value(1))
            .andReturn();

        UUID conversationId = UUID.fromString(
            objectMapper.readTree(convResult.getResponse().getContentAsString()).get("id").asText()
        );

        // Giver sees conversation as unread
        MvcResult giverInbox = mockMvc.perform(get("/api/v1/conversations").with(giver))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.messages.length()").value(1))
            .andExpect(jsonPath("$.messages[0].unreadByParticipantIds.length()").value(1))
            .andReturn();

        JsonNode inboxJson = objectMapper.readTree(giverInbox.getResponse().getContentAsString());
        assertThat(inboxJson.get("chatThreads").get(conversationId.toString())).hasSize(1);

        // Giver marks conversation read
        mockMvc.perform(post("/api/v1/conversations/{id}/read", conversationId)
                .with(giver)
                .with(csrf()))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/conversations").with(giver))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.messages[0].unreadByParticipantIds.length()").value(0));

        // Giver replies -> requester now has unread message
        mockMvc.perform(post("/api/v1/conversations/{id}/messages", conversationId)
                .with(giver)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"text\":\"Sure, Saturday at 10 AM works!\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.sender").value("me"));

        mockMvc.perform(get("/api/v1/conversations/{id}/messages", conversationId)
                .with(requester)
                .param("page", "0")
                .param("size", "10"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalItems").value(2))
            .andExpect(jsonPath("$.items[0].sender").value("them"));

        mockMvc.perform(get("/api/v1/conversations").with(requester))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.messages[0].unreadByParticipantIds.length()").value(1));

        // Stranger is strictly blocked from reading, replying, or marking read
        mockMvc.perform(get("/api/v1/conversations/{id}/messages", conversationId).with(stranger))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.code").value("NOT_CONVERSATION_PARTICIPANT"));

        mockMvc.perform(post("/api/v1/conversations/{id}/messages", conversationId)
                .with(stranger)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"text\":\"Snooping\"}"))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.code").value("NOT_CONVERSATION_PARTICIPANT"));

        mockMvc.perform(post("/api/v1/conversations/{id}/read", conversationId)
                .with(stranger)
                .with(csrf()))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.code").value("NOT_CONVERSATION_PARTICIPANT"));

        // SSE endpoint requires auth and opens text/event-stream
        mockMvc.perform(get("/api/v1/events"))
            .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/events").with(giver))
            .andExpect(request().asyncStarted())
            .andExpect(status().isOk())
            .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_EVENT_STREAM));

        // Idempotent conversation reuse appends message instead of duplicating conversation
        MvcResult duplicateConv = mockMvc.perform(post("/api/v1/conversations")
                .with(requester)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "listingId": "%s",
                      "initialMessage": "Following up on the same lamp!"
                    }
                    """.formatted(listingId)))
            .andExpect(status().isCreated())
            .andReturn();

        UUID reusedId = UUID.fromString(
            objectMapper.readTree(duplicateConv.getResponse().getContentAsString()).get("id").asText()
        );
        assertThat(reusedId).isEqualTo(conversationId);

        mockMvc.perform(get("/api/v1/conversations/{id}/messages", conversationId)
                .with(requester)
                .param("page", "0")
                .param("size", "10"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalItems").value(3));
    }

    @Test
    void preventsDuplicateConversationsUnderConcurrencyAndSuppressesSseOnRollback() throws Exception {
        var giver = oidcLogin().idToken(t -> t.subject("msg-conc-giver").claim("name", "Giver User"));
        var req = oidcLogin().idToken(t -> t.subject("msg-conc-req").claim("name", "Requester User"));

        MvcResult listingResult = mockMvc.perform(post("/api/v1/listings")
                .with(giver)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Concurrent Chat Lamp",
                      "description": "Lamp used to test concurrent conversation creation safety.",
                      "category": "electronics",
                      "condition": "GOOD",
                      "town": "Kandy",
                      "isUrgent": false
                    }
                    """))
            .andExpect(status().isCreated())
            .andReturn();
        UUID listingId = UUID.fromString(
            objectMapper.readTree(listingResult.getResponse().getContentAsString()).get("id").asText()
        );
        mockMvc.perform(get("/api/v1/auth/me").with(req)).andExpect(status().isOk());

        UserEntity reqEntity = userRepository.findByOidcSubject("msg-conc-req").orElseThrow();
        AuthenticatedUser reqActor = new AuthenticatedUser(
            reqEntity.getId(), reqEntity.getOidcSubject(), reqEntity.getDisplayName(),
            reqEntity.getHomeTownCode(), reqEntity.getRoleLabel(), reqEntity.isVerified()
        );

        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch go = new CountDownLatch(1);
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            List<Future<ConversationDto>> futures = List.of(
                pool.submit(() -> {
                    ready.countDown();
                    go.await(5, TimeUnit.SECONDS);
                    return messagingService.createConversation(
                        reqActor, new CreateConversationRequest(listingId, null, null, "First race message")
                    );
                }),
                pool.submit(() -> {
                    ready.countDown();
                    go.await(5, TimeUnit.SECONDS);
                    return messagingService.createConversation(
                        reqActor, new CreateConversationRequest(listingId, null, null, "Second race message")
                    );
                })
            );
            assertThat(ready.await(5, TimeUnit.SECONDS)).isTrue();
            go.countDown();

            ConversationDto first = futures.get(0).get(10, TimeUnit.SECONDS);
            ConversationDto second = futures.get(1).get(10, TimeUnit.SECONDS);
            assertThat(first.id()).isEqualTo(second.id());

            Integer convCount = jdbcTemplate.queryForObject(
                "SELECT count(*) FROM conversations WHERE listing_id = ?",
                Integer.class,
                listingId
            );
            Integer msgCount = jdbcTemplate.queryForObject(
                "SELECT count(*) FROM messages WHERE conversation_id = ?",
                Integer.class,
                first.id()
            );
            assertThat(convCount).isEqualTo(1);
            assertThat(msgCount).isEqualTo(2);
        } finally {
            pool.shutdownNow();
        }

        // Verify rolled-back transaction does NOT trigger SseEventHub.onMessageCreated
        org.mockito.Mockito.clearInvocations(sseEventHub);
        TransactionTemplate tx = new TransactionTemplate(transactionManager);
        tx.executeWithoutResult(status -> {
            eventPublisher.publishEvent(new MessageCreatedEvent(
                List.of(reqEntity.getId()),
                java.util.Map.of("text", "should-never-be-delivered")
            ));
            status.setRollbackOnly();
        });
        org.mockito.Mockito.verifyNoInteractions(sseEventHub);
    }
}
