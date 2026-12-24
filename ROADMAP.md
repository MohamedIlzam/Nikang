# Nikang Roadmap

This roadmap separates **completed** work from **planned** milestones. No backend services are live yet.

## Phase 0 — Frontend Audit & Backend Readiness *(Completed)*

- Audited the Next.js 15 / React 19 frontend and removed dead UI primitives.
- Upgraded domain models (`ListingStatus`, `ListingCondition`, `isUrgent`/`deadlineAt`, multi-image `images[]`, public vs. private handover separation, `Reservation`, participant-based unread tracking).
- Fixed P0 bugs: town/radius filtering, persistent uploaded image previews, and invalid `"All"` town defaults in forms.
- Split monolithic `MarketplaceContext` into `PreferencesContext`, `AuthContext`, `SearchUiContext`, and `MarketplaceDataContext`.
- Introduced typed async services (`frontend/src/services/*`) backed by a versioned mock store (`nikang_mock_store_v1`).
- Added centralized validation, accessible `ModalDialog`, loading skeletons, error banners with retry, ESLint 9, and Vitest regression tests.

## Phase 0.5 — Open-Source Readiness & Monorepo Restructuring *(Completed Locally)*

- Restructured repository into `frontend/`, `backend/`, `infrastructure/`, `tests/`, `docs/`, and `.github/`.
- Hardened mock store against `QuotaExceededError` (preserving previously valid persisted data) and added canvas image compression for uploads.
- Verified core user journeys in headless Chrome (desktop & mobile viewports).
- Aligned architecture docs to **self-hosted WSO2 Identity Server**, **Flyway**, **Docker Compose**, **S3-compatible object storage**, and **GitHub Actions** (optional future **WSO2 API Manager**).
- Added OSS documentation, issue/PR templates, `CODEOWNERS`, Dependabot, Frontend CI workflow, licensing decision brief, and contributor backlog.

## Phase 1 — Core Backend & Identity *(Implemented on `feat/backend-foundation`)*

1. Initialized Java 21 / Maven Wrapper / Spring Boot 3.4 / Spring Modulith 1.3 service in `backend/`.
2. Provisioned Docker Compose stack in `infrastructure/` (PostgreSQL 16 + PostGIS 3.4, MinIO, optional self-hosted WSO2 Identity Server 7.0 `identity` profile).
3. Authored Flyway migrations (`V1__init_schema.sql`, `V2__seed_reference_data.sql`, plus local repeatable seed `R__dev_seed_data.sql`) with PostGIS GiST indexes and partial unique reservation constraints.
4. Implemented OAuth 2.0 / OIDC login profile (`oidc`) with Spring Security BFF HTTP-only cookie sessions, SPA CSRF, and auto-provisioned user profiles (`lk.nikang.users`).
5. Delivered REST APIs for categories, locations, listings (PostGIS radius/distance search + lifecycle transitions), S3 presigned photo uploads (`ImageSanitizer` magic-byte check & EXIF stripping), wanted requests & offers, bookmarks, item requests, and row-locked single-active reservations (`lk.nikang.reservations`).
6. Implemented participant-scoped messaging and Server-Sent Events (SSE) real-time updates (`lk.nikang.messaging`).
7. Wired `frontend/` API mode (`NEXT_PUBLIC_DATA_MODE=api`) with `X-XSRF-TOKEN` CSRF headers, `PageResponse` unwrapping, redacted `privateHandover` handling, safe unauthenticated browsing, and SSE reconnection.
8. Verified with GitHub Actions `Backend CI` (Spring Modulith `verify()` + PostGIS Testcontainers integration & concurrency tests) and local frontend checks (`typecheck`, `lint`, 28 Vitest tests, `next build`).

See [`docs/architecture/phase-1-summary.md`](docs/architecture/phase-1-summary.md) for the module graph, ER diagram, endpoint matrix, and local Docker / 2-user E2E runbook.

## Phase 2 — Trust, Safety & Hardening *(Planned)*

- Moderation and reporting workflows enforcing the zero-cost policy.
- Scheduled listing/reservation expiration job and notifications.
- Native speaker review of all `// REVIEW_NATIVE` Sinhala and Tamil strings.
- Cross-application Playwright E2E, contract, and performance suites in `tests/`.
- Server-side SEO metadata (`generateMetadata`) for public listing detail pages.
- Optional future WSO2 API Manager integration if API governance/rate-limiting needs justify it.
