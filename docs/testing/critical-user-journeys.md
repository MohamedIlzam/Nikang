# Critical User Journeys

Maps Nikang's critical user journeys to their actual automated test coverage and clearly identifies manual/deferred checks.

## Journey Coverage Matrix

| # | User Journey | Playwright E2E | Backend Integration / Unit Tests | Frontend Unit Tests | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Browse, keyword/category/condition/town/radius search, sort & pagination (`> 20` items via PostGIS) | `marketplace-journey.spec.ts` | `ListingsIntegrationTest` (25-listing pagination, PostGIS distance, expiry exclusion) | `marketplaceFilter.test.ts`, `apiServices.test.ts` | **Implemented & Verified** |
| 2 | Give away item with multi-image upload (`staging/` private `403` → sanitized `published/` `200`) | `marketplace-journey.spec.ts`, `regressions.spec.ts` | `ImageSanitizerTest` (4/4), `MediaServiceTest` (3/3), `ListingsIntegrationTest` | `validation.test.ts` | **Implemented & Verified** |
| 3 | Request → Accept & Reserve → Live SSE chat → Confirm collection (`COLLECTED`) → Re-login persistence | `marketplace-journey.spec.ts` (18 steps) | `ReservationConcurrencyIntegrationTest`, `MessagingIntegrationTest` | `servicesAndPersistence.test.ts` | **Implemented & Verified** |
| 4 | Bookmark add & remove | `marketplace-journey.spec.ts`, `regressions.spec.ts` | `WantedAndBookmarksIntegrationTest` | `servicesAndPersistence.test.ts` | **Implemented & Verified** |
| 5 | Request withdrawal, owner decline, and requester re-requesting afterward | `regressions.spec.ts` | `ReservationServiceTest`, `ReservationConcurrencyIntegrationTest` | `dateAndTransitions.test.ts` | **Implemented & Verified** |
| 6 | Reservation cancellation restores `AVAILABLE` and revokes `privateHandover` visibility | `regressions.spec.ts` | `ReservationServiceTest`, `ReservationConcurrencyIntegrationTest` | — | **Implemented & Verified** |
| 7 | Expired urgent listing exclusion & blocked requests/acceptances (`409 LISTING_EXPIRED`) | `regressions.spec.ts` (available list check) | `ReservationServiceTest`, `ListingsIntegrationTest` | `dateAndTransitions.test.ts` | **Implemented & Verified** |
| 8 | Conversation reuse, concurrent creation uniqueness (`V3`), rollback SSE suppression & reconnect | `regressions.spec.ts` (reload + live message) | `MessagingIntegrationTest` (2/2), `SseEventHubTest`, `DatabaseMigrationIntegrationTest` | — | **Implemented & Verified** |
| 9 | Wanted post creation & Offer Item submission | `marketplace-journey.spec.ts`, `regressions.spec.ts` | `WantedAndBookmarksIntegrationTest` | `validation.test.ts` | **Implemented & Verified** |
| 10 | Listing removal (`REMOVED`) | `regressions.spec.ts` | `ListingLifecycleTest`, `ListingsIntegrationTest` | `dateAndTransitions.test.ts` | **Implemented & Verified** |
| 11 | WSO2 OIDC sign-in, logout, `GET /api/v1/auth/config`, and `Switch account` (`prompt=login`) | `marketplace-journey.spec.ts`, `regressions.spec.ts` | `AuthAndProfileIntegrationTest`, `UserServiceTest` | `i18nAndAuth.test.ts` | **Implemented & Verified** |
| 12 | Trilingual (`en`, `si`, `ta`) switching, light/dark toggle & responsive viewports (`360px`–`1920px`) | `responsive.spec.ts` (6/6) | — | `i18nAndAuth.test.ts` | **Implemented & Verified** |
| 13 | Data persistence across infrastructure stop/start without deleting volumes | Verified manually via `dev-down.ps1` → `dev-up.ps1` + Postgres row counts + MinIO HTTP `200` | Flyway `V1`–`V3` in all Testcontainers ITs | — | **Implemented & Verified** |
| 14 | WSO2 self-registration UI flow | *Manual* (disabled by default in stock WSO2 IS 7.0 image) | `AuthController` exposes `registrationUrl` | — | **Partially Completed / Manual** |
| 15 | Full offer acceptance/decline, scheduled expiry notifications & moderation flagging | *Planned* | *Planned* | *Planned* | **Planned / Future** |

## Running the Suites

- **Backend (unit + Modulith + PostGIS Testcontainers):**
  `cd backend && ./mvnw -B verify` (uses `src/test/resources/docker-java.properties` `api.version=1.44` for Docker Engine 29+ compatibility)
- **Frontend:**
  `cd frontend && npm run typecheck && npm run lint && npm test && npm run test:coverage && npm run build`
- **Playwright E2E (requires live stack + `infrastructure/.env.local`):**
  `cd tests && npx playwright test e2e/responsive.spec.ts e2e/marketplace-journey.spec.ts e2e/regressions.spec.ts`
