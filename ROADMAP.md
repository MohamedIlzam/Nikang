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

## Phase 1 — Core Backend & Identity *(Planned — Maintainer-Led)*

1. Initialize Java 21 / Maven / Spring Boot / Spring Modulith service in `backend/`.
2. Provision Docker Compose stack in `infrastructure/` (PostgreSQL + PostGIS, self-hosted WSO2 Identity Server, local S3-compatible storage).
3. Author Flyway migrations for core schema and PostGIS spatial indexes.
4. Implement OAuth 2.0 / OIDC login (Auth Code + PKCE BFF cookie session) with Spring Security and self-hosted WSO2 Identity Server.
5. Deliver REST APIs for listings, PostGIS spatial search, presigned photo uploads (with EXIF stripping), wanted requests, bookmarks, requests, and transactional single-active reservations.
6. Implement participant-scoped messaging and Server-Sent Events (SSE) for real-time updates.
7. Connect `frontend/` by switching `NEXT_PUBLIC_DATA_MODE=api` and layering TanStack Query over `frontend/src/services/*`.

## Phase 2 — Trust, Safety & Hardening *(Planned)*

- Moderation and reporting workflows enforcing the zero-cost policy.
- Scheduled listing/reservation expiration job and notifications.
- Native speaker review of all `// REVIEW_NATIVE` Sinhala and Tamil strings.
- Cross-application Playwright E2E, contract, and performance suites in `tests/`.
- Server-side SEO metadata (`generateMetadata`) for public listing detail pages.
- Optional future WSO2 API Manager integration if API governance/rate-limiting needs justify it.
