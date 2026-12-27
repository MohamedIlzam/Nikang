# Nikang Implementation Roadmap

## Phase 0 — Frontend Audit, Refactoring & Backend Readiness (Completed)

- Installed `vitest`, `eslint`, `@eslint/eslintrc`, `eslint-config-next`.
- Removed dead UI components (`dot-pattern.tsx`, `number-ticker.tsx`).
- Upgraded domain models (`ListingStatus`, `ListingCondition`, `isUrgent`/`deadlineAt`, multi-image `images[]`, `PublicLocation` vs `PrivateHandoverDetails`, `Reservation`, participant-based unread tracking).
- Fixed P0 bugs: town/radius filtering, persistent photo previews, `"All"` town leakage into forms.
- Built versioned `mockStore` and typed async service layer (`frontend/src/services/*`) with `mock` / `api` mode switch.
- Split monolithic `MarketplaceContext` into `PreferencesContext`, `AuthContext`, `SearchUiContext`, and `MarketplaceDataContext`.
- Extracted shared messaging components and accessible primitives (`ModalDialog`, `ListingCardSkeleton`, `ErrorBanner`).
- Added centralized validation, loading/error/retry states, double-submit guards, `Asia/Colombo` date utilities, 5 Vitest suites, and architecture docs.

## Phase 0.5 — Open-Source Readiness & Monorepo Restructuring (Completed Locally)

- Restructured repository into `frontend/`, `backend/`, `infrastructure/`, `tests/`, `docs/`, and `.github/` using Git-aware moves.
- Added quota-safe mock storage handling (`QuotaExceededError`) and client-side canvas image compression.
- Aligned architecture docs to self-hosted WSO2 Identity Server, Flyway, Docker Compose, S3-compatible object storage, GitHub Actions, and optional future WSO2 API Manager.
- Added root OSS docs (`README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `ROADMAP.md`, `CHANGELOG.md`), GitHub templates, `CODEOWNERS`, Dependabot, Frontend CI, licensing decision brief, and contributor issue backlog.

## Phase 1 — Core Spring Boot, PostGIS & WSO2 IS Backend (Maintainer-Led)

1. **Bootstrap & Infra:** Java 21 + Maven + Spring Boot + Spring Modulith in `backend/`; Docker Compose in `infrastructure/` (PostgreSQL + PostGIS, self-hosted WSO2 Identity Server, local S3-compatible storage).
2. **Migrations:** Flyway migrations for core schema and PostGIS GiST indexes.
3. **Authentication:** Self-hosted WSO2 Identity Server OAuth 2.0 / OIDC (Auth Code + PKCE BFF cookie session) with `GET /api/v1/auth/me` and `POST /api/v1/auth/logout`.
4. **Listings & Spatial Search:** `listings` module with PostGIS `ST_DWithin` / `ST_Distance` queries and presigned S3-compatible photo uploads (with EXIF stripping).
5. **Wanted, Bookmarks & Requests:** `wanted`, `bookmarks`, and `requests` modules with transactional single-active reservation lock and duplicate request guard.
6. **Messaging & SSE:** Participant-scoped conversations, per-participant `last_read_at`, and `/api/v1/events` SSE stream.
7. **Frontend Wiring:** Set `NEXT_PUBLIC_DATA_MODE=api`, layer TanStack Query on top of `frontend/src/services/*`, and switch uploads to presigned S3 URLs.

## Phase 2 — Trust, Safety & Quality Hardening

- Moderation & reporting module (zero-cost policy enforcement, commercial spam flagging).
- Scheduled job to transition expired `AVAILABLE`/`RESERVED` listings and notify owners.
- Native speaker review of all `// REVIEW_NATIVE` Sinhala and Tamil strings in `frontend/src/i18n/translations.ts`.
- Cross-application Playwright E2E and performance suite in `tests/`.
- Server-side `generateMetadata` on public `/items/[id]` pages for SEO.
- Optional future WSO2 API Manager gateway integration.
