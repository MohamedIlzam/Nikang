# Business Invariants

Concise, authoritative reference of Nikang's (නිකං) domain invariants. Each rule states its enforcement status (**Implemented**, **Intended Requirement**, or **Planned / Future**) and maps to its automated tests.

## 1. Zero-Cost Community Sharing

| Invariant | Status | Enforcement |
| --- | --- | --- |
| No prices, payments, deposits, bidding, barter, or commercial selling | **Implemented** | No payment/price columns or checkout APIs exist; UI copy & guidelines enforce 100% free sharing |
| Automated zero-cost content/text moderation screening | **Planned / Future** | Deferred `moderation` module (Phase 2+) |

## 2. Listings & Expiration

| Invariant | Status | Enforcement |
| --- | --- | --- |
| Title `3..90` chars (trimmed), description `10..1200` chars | **Implemented** | Frontend `schemas.ts` + backend Jakarta Bean Validation |
| Pickup notes `<= 400`, handover spot `<= 140`, request note `<= 400`, message `<= 1000` | **Implemented** | Frontend `schemas.ts` + backend DTO validation & DB column limits |
| Town must be a supported Sri Lankan town (never `"All"`) | **Implemented** | `schemas.ts` + `LocationService` lookup against seeded towns |
| Urgent deadline must be in the future on creation; UTC persisted, `Asia/Colombo` displayed | **Implemented** | Server UTC validation & `date.ts` formatting |
| Expired urgent listings (`deadlineAt <= now`) are excluded from `AVAILABLE` search and blocked from requests/reservations (`409 LISTING_EXPIRED`) | **Implemented** | `ListingEntity.isExpired(Instant)`, `ListingSearchDao`, `ListingService`, `ReservationService` |
| Search, filter (category, condition, town, radius), sort, and pagination operate across the full dataset via PostGIS in API mode | **Implemented** | `ListingSearchDao` + `listingService.search(params)` + `useMarketplaceFilters.ts` |
| Scheduled background expiration job & expiration notifications | **Planned / Future** | Phase 2 |

## 3. Requests, Reservations & Handover Privacy

| Invariant | Status | Enforcement |
| --- | --- | --- |
| Users cannot request their own listing (`403 CANNOT_REQUEST_OWN_LISTING`) | **Implemented** | `ReservationService.submitRequest` |
| Requests are allowed only when listing status is `AVAILABLE` and not expired | **Implemented** | `ReservationService.submitRequest` + `canRequestListing` |
| At most one active request (`PENDING` or `ACCEPTED`) per `(listing, requester)`; users **may** re-request after `DECLINED` or `CANCELLED` (`WITHDRAWN`) | **Implemented** | `ReservationService` (`ACTIVE_REQUEST_STATUSES`), `MarketplaceDataContext.hasRequestedItem`, `requestService.ts` |
| At most one active reservation (`PENDING` or `CONFIRMED`) per listing under concurrency | **Implemented** | Pessimistic write lock (`ListingService.findEntityForUpdate`) + DB partial unique index in `V1__init_schema.sql` |
| Only the listing owner can accept/decline requests or confirm collection (`403 NOT_LISTING_OWNER`) | **Implemented** | `ReservationService` |
| Only the requester can withdraw a `PENDING` request (`403 NOT_REQUEST_OWNER`) | **Implemented** | `ReservationService.withdrawRequest` |
| Only the giver or requester can cancel an active reservation (`403 NOT_RESERVATION_PARTICIPANT`); cancellation cancels the linked request and restores `RESERVED → AVAILABLE` | **Implemented** | `ReservationService.cancelReservation` |
| `privateHandover` is omitted from public DTOs and visible only to the owner or active reservation winner; revoked again after cancellation | **Implemented** | `ListingService` DTO projection + `ReservationConcurrencyIntegrationTest` + `regressions.spec.ts` |

## 4. Media Processing & Privacy

| Invariant | Status | Enforcement |
| --- | --- | --- |
| `1..5` images per listing; JPEG, PNG, or WebP; max `5 MB` each | **Implemented** | `validateImageFile`, `MediaService`, presign constraints |
| Raw uploads go to private `staging/{userId}/{uuid}.{ext}` (anonymous HTTP `403`) | **Implemented** | `MediaService` + MinIO bucket policy (`none` on root, `download` on `published/`) |
| Only `ImageSanitizer`-processed objects (pre-decode guards: max `6000px`, max `25M` pixels; metadata/EXIF stripped) are promoted to `published/{userId}/{uuid}.{ext}` with `validated = true` | **Implemented** | `ImageSanitizer`, `MediaService.publishStagedImage`, `ListingService` |
| Never accept arbitrary client-provided storage URLs as validated listing media | **Implemented** | `MediaService` verifies ownership + staging object existence before promotion |
| Replacing/removing listing images deletes objects only after commit and only when `countImageReferences == 0` | **Implemented** | `ListingRepository.countImageReferences` + `ListingService` |
| Scheduled cleanup job for abandoned `staging/` uploads | **Intended Requirement** | `MediaService.cleanupAbandonedStaging(Duration)` exists; scheduler wiring planned for Phase 2 |

## 5. Messaging & Real-Time SSE

| Invariant | Status | Enforcement |
| --- | --- | --- |
| Conversations and messages are strictly participant-scoped | **Implemented** | `MessagingService` authorization checks + `SseEventHub` participant targeting |
| One canonical conversation per `(listing_id | wanted_request_id, min(a,b):max(a,b))` pair, safe under concurrent creation | **Implemented** | Flyway `V3__conversation_uniqueness.sql` (`uq_conv_listing_pair`, `uq_conv_wanted_pair`) + `REQUIRES_NEW` retry on `DataIntegrityViolationException` |
| Historical duplicate rows (if any exist pre-`V3`) are preserved non-destructively with `participant_pair_key = NULL` | **Implemented** | `V3__conversation_uniqueness.sql` CTE backfill |
| SSE notifications publish strictly **after** DB commit; rolled-back transactions emit zero events | **Implemented** | `MessageCreatedEvent` + `@TransactionalEventListener(phase = AFTER_COMMIT)` (no `fallbackExecution`) |
| Disconnected SSE emitters are pruned via lightweight 25s heartbeat | **Implemented** | `SseEventHub` `@Scheduled(fixedRate = 25_000L)` (`@EnableScheduling` on `NikangApplication`) |

## 6. Authentication, Security & Localisation

| Invariant | Status | Enforcement |
| --- | --- | --- |
| Self-hosted WSO2 Identity Server 7.0 (OAuth 2.0 Auth Code + PKCE) with BFF HTTP-only `NIKANG_SESSION` cookies & CSRF protection (`CsrfCookieFilter`); no tokens in `localStorage` | **Implemented** | `SecurityConfig`, `AuthController`, `authService.ts` |
| Demo/mock auth is strictly disabled when `appEnv === "production"` and never silently falls back in `api` mode | **Implemented** | `isDemoAuthAllowed()` + `runtimeConfig.dataMode` |
| `isVerified` badge is server-controlled and ignored from client payloads | **Implemented** | DTO separation + `UserService` |
| Account switching uses OIDC `prompt=login` via `GET /api/v1/auth/config` | **Implemented** | `AuthController`, `SecurityConfig.promptAwareResolver`, `activity/page.tsx` |
| WSO2 self-registration UI | **Partially Implemented** | `registrationUrl` exposed; requires manual WSO2 Console enablement (`infrastructure/README.md`) |
| Identical translation keys across `en`, `si`, `ta`; translated strings never used as DB/domain IDs | **Implemented** | TypeScript `TranslatedCopy` record in `frontend/src/i18n/translations.ts` |
| Native Sinhala and Tamil copy review | **Planned / Future** | Entries marked `REVIEW_NATIVE` pending native review |

## 7. Invariant → Automated Test Traceability

| Invariant Area | Automated Tests |
| --- | --- |
| Listing FSM & terminal states | `ListingLifecycleTest`, `dateAndTransitions.test.ts` |
| Expiration & 25-listing PostGIS search/pagination | `ListingsIntegrationTest`, `marketplaceFilter.test.ts`, `regressions.spec.ts` |
| Request guards, decline/withdraw/re-request, cancel reservation, concurrency lock, handover privacy | `ReservationServiceTest`, `ReservationConcurrencyIntegrationTest`, `regressions.spec.ts` |
| Media guards, staging→published promotion, EXIF stripping, reference-counted cleanup | `ImageSanitizerTest`, `MediaServiceTest`, `ListingsIntegrationTest`, `regressions.spec.ts` |
| Conversation uniqueness, concurrent create, `AFTER_COMMIT` rollback suppression, SSE heartbeat | `MessagingIntegrationTest`, `SseEventHubTest`, `marketplace-journey.spec.ts`, `regressions.spec.ts` |
| Module boundaries (no cross-module repository access) | `ModularityTests` |
| Flyway `V1`–`V3` migrations | `DatabaseMigrationIntegrationTest` (and all Testcontainers ITs) |
| Auth config, profile isolation, demo-auth production guard, account switching | `AuthAndProfileIntegrationTest`, `UserServiceTest`, `i18nAndAuth.test.ts`, `regressions.spec.ts` |
| Trilingual key parity & responsive `en`/`si`/`ta` rendering | `i18nAndAuth.test.ts`, `responsive.spec.ts` |
| Validation limits & API service contracts | `validation.test.ts`, `apiServices.test.ts`, `servicesAndPersistence.test.ts`, `GlobalExceptionHandlerTest` |
