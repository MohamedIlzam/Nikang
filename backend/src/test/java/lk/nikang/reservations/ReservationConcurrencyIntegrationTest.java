package lk.nikang.reservations;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oidcLogin;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import lk.nikang.shared.exception.ConflictException;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.users.UserEntity;
import lk.nikang.users.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.PessimisticLockingFailureException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers(disabledWithoutDocker = true)
class ReservationConcurrencyIntegrationTest {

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
    private ReservationService reservationService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void enforcesSingleActiveReservationUnderConcurrentAcceptanceAndFullLifecycle() throws Exception {
        var ownerLogin = oidcLogin().idToken(t -> t.subject("res-owner-001").claim("name", "Sunil Perera"));
        var userBLogin = oidcLogin().idToken(t -> t.subject("res-user-b-001").claim("name", "Dilshan Fernando"));
        var userCLogin = oidcLogin().idToken(t -> t.subject("res-user-c-001").claim("name", "Malini De Silva"));

        MvcResult created = mockMvc.perform(post("/api/v1/listings")
                .with(ownerLogin)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "A/L Physics Textbook Set",
                      "description": "Complete set of 2024 syllabus physics books with notes.",
                      "category": "books",
                      "condition": "GOOD",
                      "town": "Kandy",
                      "isUrgent": false,
                      "handoverSpot": "Kandy Clock Tower Bus Stand",
                      "pickupNotes": "Blue backpack near ticket counter"
                    }
                    """))
            .andExpect(status().isCreated())
            .andReturn();

        UUID listingId = UUID.fromString(
            objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asText()
        );

        // Owner cannot request own listing
        mockMvc.perform(post("/api/v1/listings/{id}/requests", listingId)
                .with(ownerLogin)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"note\":\"Self request\"}"))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.code").value("CANNOT_REQUEST_OWN_LISTING"));

        // User B requests listing
        MvcResult reqBResult = mockMvc.perform(post("/api/v1/listings/{id}/requests", listingId)
                .with(userBLogin)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"note\":\"Can pick up tomorrow morning\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("PENDING"))
            .andReturn();
        UUID reqBId = UUID.fromString(
            objectMapper.readTree(reqBResult.getResponse().getContentAsString()).get("id").asText()
        );

        // Duplicate active request by User B rejected
        mockMvc.perform(post("/api/v1/listings/{id}/requests", listingId)
                .with(userBLogin)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"note\":\"Duplicate attempt\"}"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value("DUPLICATE_ACTIVE_REQUEST"));

        // User C also requests listing
        MvcResult reqCResult = mockMvc.perform(post("/api/v1/listings/{id}/requests", listingId)
                .with(userCLogin)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"note\":\"Can collect today evening\"}"))
            .andExpect(status().isCreated())
            .andReturn();
        UUID reqCId = UUID.fromString(
            objectMapper.readTree(reqCResult.getResponse().getContentAsString()).get("id").asText()
        );

        // Concurrent acceptance race between reqB and reqC
        UserEntity ownerEntity = userRepository.findByOidcSubject("res-owner-001").orElseThrow();
        AuthenticatedUser ownerActor = new AuthenticatedUser(
            ownerEntity.getId(),
            ownerEntity.getOidcSubject(),
            ownerEntity.getDisplayName(),
            ownerEntity.getHomeTownCode(),
            ownerEntity.getRoleLabel(),
            ownerEntity.isVerified()
        );

        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch go = new CountDownLatch(1);
        AtomicInteger successes = new AtomicInteger();
        AtomicInteger conflicts = new AtomicInteger();

        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            List<Future<ReservationResponse>> futures = List.of(
                pool.submit(() -> runAccept(ready, go, ownerActor, reqBId, successes, conflicts)),
                pool.submit(() -> runAccept(ready, go, ownerActor, reqCId, successes, conflicts))
            );
            assertThat(ready.await(5, TimeUnit.SECONDS)).isTrue();
            go.countDown();

            ReservationResponse winner = null;
            for (Future<ReservationResponse> f : futures) {
                ReservationResponse res = f.get(10, TimeUnit.SECONDS);
                if (res != null) {
                    winner = res;
                }
            }

            assertThat(successes.get()).isEqualTo(1);
            assertThat(conflicts.get()).isEqualTo(1);
            assertThat(winner).isNotNull();

            Integer activeCount = jdbcTemplate.queryForObject(
                "SELECT count(*) FROM reservations WHERE listing_id = ? AND status IN ('PENDING', 'CONFIRMED')",
                Integer.class,
                listingId
            );
            assertThat(activeCount).isEqualTo(1);

            boolean bWon = winner.requestId().equals(reqBId);
            var winnerLogin = bWon ? userBLogin : userCLogin;
            var loserLogin = bWon ? userCLogin : userBLogin;
            UUID remainingReqId = bWon ? reqCId : reqBId;

            // Winner sees privateHandover; loser does NOT
            mockMvc.perform(get("/api/v1/listings/{id}", listingId).with(winnerLogin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESERVED"))
                .andExpect(jsonPath("$.privateHandover.handoverSpot").value("Kandy Clock Tower Bus Stand"));

            mockMvc.perform(get("/api/v1/listings/{id}", listingId).with(loserLogin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.privateHandover").doesNotExist());

            // Cancel winning reservation -> listing returns to AVAILABLE and privateHandover is revoked again
            mockMvc.perform(post("/api/v1/reservations/{id}/cancel", winner.id())
                    .with(ownerLogin)
                    .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

            mockMvc.perform(get("/api/v1/listings/{id}", listingId).with(winnerLogin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("AVAILABLE"))
                .andExpect(jsonPath("$.privateHandover").doesNotExist());

            // Re-accept remaining pending request and confirm collection
            MvcResult secondAccept = mockMvc.perform(post("/api/v1/requests/{id}/accept", remainingReqId)
                    .with(ownerLogin)
                    .with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("CONFIRMED"))
                .andReturn();

            UUID secondResId = UUID.fromString(
                objectMapper.readTree(secondAccept.getResponse().getContentAsString()).get("id").asText()
            );

            mockMvc.perform(post("/api/v1/reservations/{id}/confirm-collection", secondResId)
                    .with(ownerLogin)
                    .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COLLECTED"));

            // Collected listing rejects new requests
            mockMvc.perform(post("/api/v1/listings/{id}/requests", listingId)
                    .with(winnerLogin)
                    .with(csrf())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"note\":\"Is it still available?\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("LISTING_UNAVAILABLE"));
        } finally {
            pool.shutdownNow();
        }
    }

    private ReservationResponse runAccept(
        CountDownLatch ready,
        CountDownLatch go,
        AuthenticatedUser ownerActor,
        UUID requestId,
        AtomicInteger successes,
        AtomicInteger conflicts
    ) throws InterruptedException {
        ready.countDown();
        go.await(5, TimeUnit.SECONDS);
        try {
            ReservationResponse res = reservationService.acceptRequest(ownerActor, requestId);
            successes.incrementAndGet();
            return res;
        } catch (ConflictException | DataIntegrityViolationException | PessimisticLockingFailureException ex) {
            conflicts.incrementAndGet();
            return null;
        }
    }
}
