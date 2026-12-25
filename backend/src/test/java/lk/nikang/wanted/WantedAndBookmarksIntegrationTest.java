package lk.nikang.wanted;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oidcLogin;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers(disabledWithoutDocker = true)
class WantedAndBookmarksIntegrationTest {

    private static final DockerImageName POSTGIS_IMAGE =
        DockerImageName.parse("postgis/postgis:16-3.4-alpine").asCompatibleSubstituteFor("postgres");

    @Container
    @ServiceConnection
    static final PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>(POSTGIS_IMAGE);

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void supportsWantedBoardOffersAndBookmarks() throws Exception {
        var requester = oidcLogin().idToken(t -> t.subject("wanted-req-001").claim("name", "Kavindi Perera"));
        var helper = oidcLogin().idToken(t -> t.subject("wanted-help-001").claim("name", "Roshan Mendis"));

        // Create wanted post
        MvcResult wantedResult = mockMvc.perform(post("/api/v1/wanted-requests")
                .with(requester)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Scientific Calculator for Uni",
                      "category": "stationery",
                      "description": "Looking for a working Casio fx-991EX or similar for exams.",
                      "town": "Peradeniya",
                      "radiusKm": 15,
                      "neededByLabel": "Before next month"
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("OPEN"))
            .andExpect(jsonPath("$.isMine").value(true))
            .andReturn();

        UUID wantedId = UUID.fromString(
            objectMapper.readTree(wantedResult.getResponse().getContentAsString()).get("id").asText()
        );

        // Browse filters work publicly
        mockMvc.perform(get("/api/v1/wanted-requests")
                .param("category", "stationery")
                .param("town", "Peradeniya")
                .param("q", "calculator"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalItems").value(1))
            .andExpect(jsonPath("$.items[0].id").value(wantedId.toString()));

        // Unauthenticated cannot read offers list
        mockMvc.perform(get("/api/v1/wanted-requests/{id}/offers", wantedId))
            .andExpect(status().isUnauthorized());

        // Owner cannot offer to own wanted post
        mockMvc.perform(post("/api/v1/wanted-requests/{id}/offers", wantedId)
                .with(requester)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "itemSummary": "My own spare calculator",
                      "town": "Peradeniya",
                      "availability": "Anytime"
                    }
                    """))
            .andExpect(status().isForbidden());

        // Helper submits offer
        MvcResult offerResult = mockMvc.perform(post("/api/v1/wanted-requests/{id}/offers", wantedId)
                .with(helper)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "itemSummary": "Casio fx-991ES Plus in good working order",
                      "town": "Kandy",
                      "availability": "Weekday evenings"
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("PENDING"))
            .andReturn();

        UUID offerId = UUID.fromString(
            objectMapper.readTree(offerResult.getResponse().getContentAsString()).get("id").asText()
        );

        // Helper sees it in /offers/mine
        mockMvc.perform(get("/api/v1/offers/mine").with(helper))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].id").value(offerId.toString()));

        // Owner accepts offer -> offer ACCEPTED & wanted FULFILLED
        mockMvc.perform(post("/api/v1/offers/{id}/accept", offerId)
                .with(requester)
                .with(csrf()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("ACCEPTED"));

        mockMvc.perform(get("/api/v1/wanted-requests/{id}", wantedId))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("FULFILLED"));

        // Bookmarks workflow
        MvcResult listingResult = mockMvc.perform(post("/api/v1/listings")
                .with(helper)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Spare Kettle",
                      "description": "Electric kettle working properly, minor lid scratch.",
                      "category": "kitchen",
                      "condition": "FAIR",
                      "town": "Kandy",
                      "isUrgent": false
                    }
                    """))
            .andExpect(status().isCreated())
            .andReturn();

        UUID listingId = UUID.fromString(
            objectMapper.readTree(listingResult.getResponse().getContentAsString()).get("id").asText()
        );

        mockMvc.perform(post("/api/v1/bookmarks/{id}/toggle", UUID.randomUUID())
                .with(requester)
                .with(csrf()))
            .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/v1/bookmarks/{id}/toggle", listingId)
                .with(requester)
                .with(csrf()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0]").value(listingId.toString()));

        mockMvc.perform(get("/api/v1/bookmarks").with(requester))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1));

        mockMvc.perform(delete("/api/v1/bookmarks/{id}", listingId)
                .with(requester)
                .with(csrf()))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/bookmarks").with(requester))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(0));
    }
}
