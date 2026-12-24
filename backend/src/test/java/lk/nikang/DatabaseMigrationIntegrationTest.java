package lk.nikang;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers(disabledWithoutDocker = true)
class DatabaseMigrationIntegrationTest {

    private static final DockerImageName POSTGIS_IMAGE =
        DockerImageName.parse("postgis/postgis:16-3.4-alpine").asCompatibleSubstituteFor("postgres");

    @Container
    @ServiceConnection
    static final PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>(POSTGIS_IMAGE);

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private MockMvc mockMvc;

    @Test
    void runsFlywayMigrationsAndExposesReferenceEndpoints() throws Exception {
        Integer categoryCount = jdbcTemplate.queryForObject("SELECT count(*) FROM categories", Integer.class);
        Integer townCount = jdbcTemplate.queryForObject("SELECT count(*) FROM towns", Integer.class);
        assertThat(categoryCount).isEqualTo(13);
        assertThat(townCount).isEqualTo(9);

        // Verify PostGIS spatial query works (Peradeniya is within 15 km of Kandy; Jaffna is not)
        Integer nearbyCount = jdbcTemplate.queryForObject(
            """
            SELECT count(*) FROM towns t
            WHERE ST_DWithin(
                t.location,
                (SELECT location FROM towns WHERE code = 'kandy'),
                15000
            )
            """,
            Integer.class
        );
        assertThat(nearbyCount).isEqualTo(3);

        mockMvc.perform(get("/actuator/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("UP"));

        mockMvc.perform(get("/api/v1/categories"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(13));

        mockMvc.perform(get("/api/v1/locations/towns"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(9));
    }
}
