# Nikang Backend

Java 21 modular monolith API built with **Spring Boot 3.4**, **Spring Modulith**, **Spring Security**, **PostgreSQL + PostGIS**, **Flyway**, and **OpenAPI**.

## Current Status (Milestone 1)

- **Implemented:** Project foundation, Maven Wrapper (`./mvnw`), environment profiles (`local`, `prod`), global error envelope (`ApiErrorResponse`), request ID logging, CORS & baseline security config, OpenAPI (`/swagger-ui.html`), Actuator health probes (`/actuator/health`), complete Flyway V1/V2 schema with PostGIS spatial indexes & partial unique concurrency constraints, `categories` (`GET /api/v1/categories`), `locations` (`GET /api/v1/locations/towns`), Spring Modulith verification test, and Testcontainers PostGIS integration test.
- **Upcoming:** WSO2 Identity Server OAuth 2.0 / OIDC auth (M2), listings + spatial search + S3 media (M3), requests/reservations/wanted/bookmarks (M4), SSE messaging (M5).

## Run Locally (Windows PowerShell)

1. Start local infrastructure from `../infrastructure/`:
   ```powershell
   cd ..\infrastructure
   docker compose up -d
   ```
2. Run the API with Java 21 and the `local` profile (loads fictional dev seed data from `db/seed`):
   ```powershell
   cd ..\backend
   .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
   ```
3. Run tests (unit, Modulith architecture, and PostGIS Testcontainers when Docker is running):
   ```powershell
   .\mvnw.cmd test
   ```

## Useful Local URLs

- Health check: `http://localhost:8080/actuator/health`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- Categories API: `http://localhost:8080/api/v1/categories`
- Towns API: `http://localhost:8080/api/v1/locations/towns`
