package lk.nikang.users;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oidcLogin;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
class AuthAndProfileIntegrationTest {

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
    void enforcesAuthenticationProvisionsUserAndUpdatesProfileSafely() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me"))
            .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/users/me"))
            .andExpect(status().isUnauthorized());

        var login = oidcLogin().idToken(token -> token
            .subject("wso2-test-user-001")
            .claim("name", "Kasun Jayawardena"));

        MvcResult firstCall = mockMvc.perform(get("/api/v1/auth/me").with(login))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Kasun Jayawardena"))
            .andExpect(jsonPath("$.isVerified").value(false))
            .andExpect(jsonPath("$.isDemo").value(false))
            .andReturn();

        String firstId = objectMapper.readTree(firstCall.getResponse().getContentAsString()).get("id").asText();

        MvcResult secondCall = mockMvc.perform(get("/api/v1/users/me").with(login))
            .andExpect(status().isOk())
            .andReturn();

        JsonNode secondJson = objectMapper.readTree(secondCall.getResponse().getContentAsString());
        assertThat(secondJson.get("id").asText()).isEqualTo(firstId);

        // Attempt to tamper with isVerified must have no effect
        mockMvc.perform(patch("/api/v1/users/me")
                .with(login)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "name": "Kasun J.",
                      "town": "Kandy",
                      "role": "Engineering Student",
                      "isVerified": true
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Kasun J."))
            .andExpect(jsonPath("$.town").value("Kandy"))
            .andExpect(jsonPath("$.townCode").value("kandy"))
            .andExpect(jsonPath("$.role").value("Engineering Student"))
            .andExpect(jsonPath("$.isVerified").value(false));

        // Blank name rejected
        mockMvc.perform(patch("/api/v1/users/me")
                .with(login)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"   \"}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        // Unknown town rejected
        mockMvc.perform(patch("/api/v1/users/me")
                .with(login)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"town\":\"Atlantis\"}"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.code").value("TOWN_NOT_FOUND"));

        // Logout expires session cookie
        mockMvc.perform(post("/api/v1/auth/logout").with(login).with(csrf()))
            .andExpect(status().isNoContent())
            .andExpect(cookie().maxAge("NIKANG_SESSION", 0));
    }
}
