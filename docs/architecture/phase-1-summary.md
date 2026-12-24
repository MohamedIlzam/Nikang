# Nikang Phase 1 Architecture & API Summary

This document captures the implemented Phase 1 backend architecture on branch `feat/backend-foundation`, covering all 10 Spring Modulith modules, the PostgreSQL/PostGIS schema, REST & SSE endpoints, and local E2E verification steps.

## 1. Spring Modulith Modules

All cross-module dependencies flow strictly through root-package public types (verified by `lk.nikang.ModularityTests`):

```mermaid
flowchart TD
    shared["shared (OPEN)"]
    categories["categories"]
    locations["locations"]
    users["users"]
    media["media"]
    listings["listings"]
    reservations["reservations"]
    wanted["wanted"]
    bookmarks["bookmarks"]
    messaging["messaging"]

    users --> locations
    listings --> categories
    listings --> locations
    listings --> users
    listings --> media
    reservations --> listings
    reservations --> users
    wanted --> categories
    wanted --> locations
    wanted --> users
    bookmarks --> listings
    messaging --> listings
    messaging --> wanted
    messaging --> locations
    messaging --> users
```

## 2. Database Schema (PostgreSQL 16 + PostGIS 3.4)

Managed by Flyway (`backend/src/main/resources/db/migration/`). All timestamps are stored in UTC (`TIMESTAMPTZ`).

```mermaid
erDiagram
    TOWNS ||--o{ USERS : home_town
    CATEGORIES ||--o{ LISTINGS : categorizes
    TOWNS ||--o{ LISTINGS : coarse_location
    USERS ||--o{ LISTINGS : gives
    LISTINGS ||--o{ LISTING_IMAGES : has
    CATEGORIES ||--o{ WANTED_REQUESTS : categorizes
    TOWNS ||--o{ WANTED_REQUESTS : location
    USERS ||--o{ WANTED_REQUESTS : requests
    WANTED_REQUESTS ||--o{ OFFERS : receives
    USERS ||--o{ OFFERS : offers
    USERS ||--o{ BOOKMARKS : saves
    LISTINGS ||--o{ BOOKMARKS : saved_in
    LISTINGS ||--o{ ITEM_REQUESTS : receives
    USERS ||--o{ ITEM_REQUESTS : sends
    ITEM_REQUESTS ||--o| RESERVATIONS : creates
    LISTINGS ||--o{ RESERVATIONS : locks
    CONVERSATIONS ||--o{ CONVERSATION_PARTICIPANTS : includes
    CONVERSATIONS ||--o{ MESSAGES : contains
    USERS ||--o{ MESSAGES : sends
```

Key database integrity rules:
- `uq_active_item_request`: partial unique index on `item_requests (listing_id, requester_id)` where `status IN ('PENDING', 'ACCEPTED')`.
- `uq_single_active_reservation_per_listing`: partial unique index on `reservations (listing_id)` where `status IN ('PENDING', 'CONFIRMED')`.
- `idx_listings_public_point`, `idx_towns_location`, `idx_wanted_public_point`: PostGIS GiST indexes on `GEOGRAPHY(POINT, 4326)`.
- Private handover details (`handover_spot`, `pickup_notes`) are excluded from public JSON responses and returned only to the listing owner or an accepted requester.

## 3. Implemented API Endpoints (`/api/v1`)

| Domain | Method & Path | Auth | Notes |
| --- | --- | --- | --- |
| Reference | `GET /categories` | Public | 13 marketplace categories |
| Reference | `GET /locations/towns` | Public | 9 Sri Lankan towns with coordinates |
| Auth | `GET /auth/me` | Required | Current profile; provisions user on first OIDC login |
| Auth | `POST /auth/logout` | Required | Invalidates session & expires `NIKANG_SESSION` |
| Profile | `GET /users/me`, `PATCH /users/me` | Required | `isVerified` and `accountStatus` are read-only |
| Media | `POST /media/presign` | Required | Path-style S3 presigned PUT URL (JPEG/PNG/WebP, ≤ 5 MB) |
| Listings | `GET /listings` | Public | Search, category/condition/urgent filters, PostGIS radius & distance |
| Listings | `GET /listings/mine` | Required | Owner's listings including `privateHandover` |
| Listings | `GET /listings/{id}` | Public | `privateHandover` redacted unless owner or accepted requester |
| Listings | `POST /listings`, `PATCH /listings/{id}`, `PATCH /listings/{id}/status`, `DELETE /listings/{id}` | Required | Owner-only mutations + `ListingLifecycle` validation |
| Requests | `POST /listings/{listingId}/requests` | Required | Non-owner, `AVAILABLE` only, no duplicates |
| Requests | `GET /requests/mine`, `GET /requests/received` | Required | Sent and received item requests |
| Requests | `POST /requests/{id}/withdraw`, `POST /requests/{id}/decline`, `POST /requests/{id}/accept` | Required | `accept` uses `PESSIMISTIC_WRITE` row lock |
| Reservations | `GET /reservations/mine`, `POST /reservations/{id}/cancel`, `POST /reservations/{id}/confirm-collection` | Required | Cancel returns listing to `AVAILABLE`; collect locks terminal state |
| Wanted | `GET /wanted-requests`, `GET /wanted-requests/{id}` | Public | Filter by `q`, `category`, `town`, `status` |
| Wanted | `POST /wanted-requests`, `PATCH /wanted-requests/{id}`, `DELETE /wanted-requests/{id}` | Required | Owner-only updates & soft delete (`REMOVED`) |
| Offers | `POST /wanted-requests/{id}/offers`, `GET /wanted-requests/{id}/offers`, `GET /offers/mine`, `POST /offers/{id}/accept`, `POST /offers/{id}/decline` | Required | Accepting marks wanted request `FULFILLED` |
| Bookmarks | `GET /bookmarks`, `POST /bookmarks/{listingId}/toggle`, `PUT /bookmarks/{listingId}`, `DELETE /bookmarks/{listingId}` | Required | Saved listing UUIDs |
| Messaging | `GET /conversations`, `POST /conversations` | Required | Participant-scoped inbox + thread creation |
| Messaging | `GET /conversations/{id}/messages`, `POST /conversations/{id}/messages`, `POST /conversations/{id}/read` | Required | Strict `403` isolation for non-participants |
| Real-time | `GET /events` | Required | `text/event-stream` SSE (`connected`, `message.created`) |

## 4. Verification Status & Local E2E Runbook

### Automated CI Verification
- **Backend CI** (`.github/workflows/backend-ci.yml`) runs `./mvnw -B verify` on `ubuntu-latest` with Docker, verifying compilation, `ModularityTests`, unit tests, and all PostGIS Testcontainers integration suites (`DatabaseMigrationIntegrationTest`, `AuthAndProfileIntegrationTest`, `ListingsIntegrationTest`, `ReservationConcurrencyIntegrationTest`, `WantedAndBookmarksIntegrationTest`, `MessagingIntegrationTest`).
- **Frontend checks** run `npm run typecheck`, `npm run lint`, `npm test` (28 tests across 6 suites), and `npm run build` (`13/13` routes).

### Running the Full 2-User Stack Locally
When Docker Desktop is running:

```powershell
# 1. Start PostGIS, MinIO, and WSO2 Identity Server
cd infrastructure
Copy-Item .env.example .env
docker compose --profile identity up -d

# 2. Start Spring Boot backend with local seed data + OIDC profile
cd ..\backend
$env:SPRING_PROFILES_ACTIVE = "local,oidc"
.\mvnw.cmd spring-boot:run

# 3. Start Next.js frontend in API mode
cd ..\frontend
$env:NEXT_PUBLIC_DATA_MODE = "api"
$env:NEXT_PUBLIC_API_BASE_URL = "http://localhost:8080/api/v1"
npm run dev
```

Two-user Playwright E2E test coverage against the live WSO2 IS + MinIO + PostGIS stack is planned under `tests/` in Phase 2.
