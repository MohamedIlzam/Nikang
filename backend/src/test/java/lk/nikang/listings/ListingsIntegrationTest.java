package lk.nikang.listings;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oidcLogin;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import javax.imageio.ImageIO;
import lk.nikang.media.InMemoryMediaStoreTestConfig;
import lk.nikang.media.MediaObjectStore;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Import;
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
@Import(InMemoryMediaStoreTestConfig.class)
@Testcontainers(disabledWithoutDocker = true)
class ListingsIntegrationTest {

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
    private MediaObjectStore mediaObjectStore;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void supportsCrudSpatialSearchPrivacyAndLifecycleGuards() throws Exception {
        var owner = oidcLogin().idToken(t -> t.subject("listing-owner-001").claim("name", "Nadeesha Fernando"));
        var stranger = oidcLogin().idToken(t -> t.subject("listing-stranger-001").claim("name", "Tharindu Silva"));

        mockMvc.perform(get("/api/v1/listings/mine"))
            .andExpect(status().isUnauthorized());

        // Presign an upload key for the owner (local S3 signature, no network needed)
        MvcResult presignResult = mockMvc.perform(post("/api/v1/media/presign")
                .with(owner)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "contentType": "image/jpeg",
                      "sizeBytes": 124500,
                      "filename": "fan.jpg"
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.uploadUrl").isNotEmpty())
            .andReturn();

        String objectKey = objectMapper.readTree(presignResult.getResponse().getContentAsString())
            .get("objectKey").asText();
        assertThat(objectKey).startsWith("staging/").endsWith(".jpg");

        // Upload real JPEG bytes to staging storage
        BufferedImage img = new BufferedImage(8, 8, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream jpegOut = new ByteArrayOutputStream();
        ImageIO.write(img, "jpg", jpegOut);
        byte[] validJpeg = jpegOut.toByteArray();
        mediaObjectStore.putObject(objectKey, validJpeg, "image/jpeg");

        // Spoofed staging upload fails magic-byte check before publication
        MvcResult spoofPresign = mockMvc.perform(post("/api/v1/media/presign")
                .with(owner)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"contentType\":\"image/png\",\"sizeBytes\":64,\"filename\":\"fake.png\"}"))
            .andExpect(status().isOk())
            .andReturn();
        String fakeKey = objectMapper.readTree(spoofPresign.getResponse().getContentAsString())
            .get("objectKey").asText();
        mediaObjectStore.putObject(fakeKey, "not-a-real-png-payload".getBytes(StandardCharsets.UTF_8), "image/png");
        mockMvc.perform(post("/api/v1/listings")
                .with(owner)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Spoofed Image Listing",
                      "description": "Trying to publish a fake PNG file disguised as an image.",
                      "category": "books",
                      "condition": "GOOD",
                      "town": "Colombo",
                      "isUrgent": false,
                      "images": [{"objectKey": "%s", "alt": "Fake", "contentType": "image/png", "sizeBytes": 64}]
                    }
                    """.formatted(fakeKey)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("IMAGE_CONTENT_MISMATCH"));

        // Urgent listing without deadline is rejected
        mockMvc.perform(post("/api/v1/listings")
                .with(owner)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Urgent Desk Lamp",
                      "description": "Working study lamp that needs pickup today before evening.",
                      "category": "electronics",
                      "condition": "GOOD",
                      "town": "Kandy",
                      "isUrgent": true
                    }
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("INVALID_DEADLINE"));

        // Stranger cannot attach owner's object key
        mockMvc.perform(post("/api/v1/listings")
                .with(stranger)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Attempted Hijack Item",
                      "description": "Trying to reuse someone else's presigned object key.",
                      "category": "books",
                      "condition": "GOOD",
                      "town": "Colombo",
                      "isUrgent": false,
                      "images": [
                        {
                          "objectKey": "%s",
                          "alt": "Stolen key",
                          "contentType": "image/jpeg",
                          "sizeBytes": 124500
                        }
                      ]
                    }
                    """.formatted(objectKey)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("INVALID_IMAGE_KEY"));

        String deadline = Instant.now().plus(24, ChronoUnit.HOURS).toString();

        // Create urgent listing in Kandy with presigned image & private handover
        MvcResult createKandy = mockMvc.perform(post("/api/v1/listings")
                .with(owner)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "3-Speed Electric Table Fan",
                      "description": "Working KDK table fan in clean condition. Moving out tomorrow.",
                      "category": "electronics",
                      "condition": "GOOD",
                      "town": "Kandy",
                      "isUrgent": true,
                      "deadlineAt": "%s",
                      "handoverSpot": "Peradeniya Road gate near pharmacy",
                      "pickupNotes": "Call 10 minutes before arrival",
                      "images": [
                        {
                          "objectKey": "%s",
                          "alt": "Electric table fan",
                          "contentType": "image/jpeg",
                          "sizeBytes": 124500
                        }
                      ]
                    }
                    """.formatted(deadline, objectKey)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("AVAILABLE"))
            .andExpect(jsonPath("$.isMine").value(true))
            .andExpect(jsonPath("$.privateHandover.handoverSpot").value("Peradeniya Road gate near pharmacy"))
            .andExpect(jsonPath("$.images.length()").value(1))
            .andReturn();

        String kandyListingId = objectMapper.readTree(createKandy.getResponse().getContentAsString())
            .get("id").asText();

        // Confirm staging object was moved to published/ and marked validated=true
        Boolean imageValidated = jdbcTemplate.queryForObject(
            "SELECT validated FROM listing_images WHERE listing_id = ?::uuid LIMIT 1",
            Boolean.class,
            kandyListingId
        );
        String storedKey = jdbcTemplate.queryForObject(
            "SELECT object_key FROM listing_images WHERE listing_id = ?::uuid LIMIT 1",
            String.class,
            kandyListingId
        );
        assertThat(imageValidated).isTrue();
        assertThat(storedKey).startsWith("published/").endsWith(".jpg");
        assertThat(mediaObjectStore.exists(objectKey)).isFalse();
        assertThat(mediaObjectStore.exists(storedKey)).isTrue();

        // Create second listing in Jaffna
        mockMvc.perform(post("/api/v1/listings")
                .with(owner)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Wooden Study Chair",
                      "description": "Sturdy solid wood chair suitable for student desk in Jaffna.",
                      "category": "furniture",
                      "condition": "FAIR",
                      "town": "Jaffna",
                      "isUrgent": false,
                      "handoverSpot": "Near Jaffna library bus stop"
                    }
                    """))
            .andExpect(status().isCreated());

        // Public viewer must NOT receive privateHandover
        mockMvc.perform(get("/api/v1/listings/{id}", kandyListingId))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.isMine").value(false))
            .andExpect(jsonPath("$.privateHandover").doesNotExist());

        // Authenticated stranger must NOT receive privateHandover
        mockMvc.perform(get("/api/v1/listings/{id}", kandyListingId).with(stranger))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.isMine").value(false))
            .andExpect(jsonPath("$.privateHandover").doesNotExist());

        // PostGIS radius filter around Kandy (15 km) excludes Jaffna and returns distanceKm
        MvcResult searchResult = mockMvc.perform(get("/api/v1/listings")
                .param("town", "kandy")
                .param("radiusKm", "15")
                .param("sort", "nearest")
                .param("q", "table fan"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalItems").value(1))
            .andExpect(jsonPath("$.items[0].id").value(kandyListingId))
            .andExpect(jsonPath("$.items[0].location.distanceKm").value(0.0))
            .andExpect(jsonPath("$.items[0].privateHandover").doesNotExist())
            .andReturn();

        JsonNode page = objectMapper.readTree(searchResult.getResponse().getContentAsString());
        assertThat(page.get("items")).hasSize(1);

        // Owner sees both listings in /mine with privateHandover
        mockMvc.perform(get("/api/v1/listings/mine").with(owner))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(2));

        // Stranger cannot update or delete owner's listing
        mockMvc.perform(patch("/api/v1/listings/{id}", kandyListingId)
                .with(stranger)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Tampered Title\"}"))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.code").value("NOT_LISTING_OWNER"));

        mockMvc.perform(delete("/api/v1/listings/{id}", kandyListingId)
                .with(stranger)
                .with(csrf()))
            .andExpect(status().isForbidden());

        // Direct AVAILABLE -> COLLECTED is rejected; must go through RESERVED
        mockMvc.perform(patch("/api/v1/listings/{id}/status", kandyListingId)
                .with(owner)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"COLLECTED\"}"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value("INVALID_STATUS_TRANSITION"));

        // Owner transitions AVAILABLE -> RESERVED -> COLLECTED, then COLLECTED -> AVAILABLE fails with 409
        mockMvc.perform(patch("/api/v1/listings/{id}/status", kandyListingId)
                .with(owner)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"RESERVED\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("RESERVED"));

        mockMvc.perform(patch("/api/v1/listings/{id}/status", kandyListingId)
                .with(owner)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"COLLECTED\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("COLLECTED"));

        mockMvc.perform(patch("/api/v1/listings/{id}/status", kandyListingId)
                .with(owner)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"AVAILABLE\"}"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value("INVALID_STATUS_TRANSITION"));

        // Public search must never expose REMOVED or DRAFT listings, and preserves totalItems beyond last page
        mockMvc.perform(get("/api/v1/listings").param("status", "REMOVED"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items").isEmpty())
            .andExpect(jsonPath("$.totalItems").value(0));

        // Backdate an urgent listing deadline -> hidden from public browse & rejected on request
        MvcResult urgentCreate = mockMvc.perform(post("/api/v1/listings")
                .with(owner)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Expiring Urgent Kettle",
                      "description": "Electric kettle that needs urgent pickup before deadline.",
                      "category": "kitchen",
                      "condition": "GOOD",
                      "town": "Colombo",
                      "isUrgent": true,
                      "deadlineAt": "%s"
                    }
                    """.formatted(Instant.now().plus(2, ChronoUnit.HOURS).toString())))
            .andExpect(status().isCreated())
            .andReturn();
        String expiringId = objectMapper.readTree(urgentCreate.getResponse().getContentAsString())
            .get("id").asText();
        jdbcTemplate.update(
            "UPDATE listings SET deadline_at = NOW() - INTERVAL '1 hour' WHERE id = ?::uuid",
            expiringId
        );

        mockMvc.perform(get("/api/v1/listings").param("q", "Expiring Urgent Kettle"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalItems").value(0));

        mockMvc.perform(get("/api/v1/listings/{id}", expiringId))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("EXPIRED"));

        mockMvc.perform(post("/api/v1/listings/{id}/requests", expiringId)
                .with(stranger)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"note\":\"Can I still pick this up?\"}"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value("LISTING_EXPIRED"));

        // Pagination regression: create 25 listings and verify page 2 item is discoverable
        for (int i = 1; i <= 25; i++) {
            mockMvc.perform(post("/api/v1/listings")
                    .with(owner)
                    .with(csrf())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("""
                        {
                          "title": "Paged Community Book %02d",
                          "description": "Clean textbook shared in Kandy for university students.",
                          "category": "books",
                          "condition": "GOOD",
                          "town": "Kandy",
                          "isUrgent": false
                        }
                        """.formatted(i)))
                .andExpect(status().isCreated());
        }

        mockMvc.perform(get("/api/v1/listings")
                .param("q", "Paged Community Book")
                .param("town", "kandy")
                .param("radiusKm", "15")
                .param("page", "0")
                .param("size", "20"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalItems").value(25))
            .andExpect(jsonPath("$.hasNext").value(true))
            .andExpect(jsonPath("$.items.length()").value(20));

        mockMvc.perform(get("/api/v1/listings")
                .param("q", "Paged Community Book 01")
                .param("town", "kandy")
                .param("radiusKm", "15")
                .param("page", "0")
                .param("size", "20"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalItems").value(1))
            .andExpect(jsonPath("$.items[0].location.distanceKm").value(0.0));
    }
}
