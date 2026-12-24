# Changelog

All notable changes to Nikang will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Phase 1 — Core Backend & Real Marketplace Implementation (`feat/backend-foundation`)

#### Added
- Docker Compose development stack in `infrastructure/` (`postgis/postgis:16-3.4-alpine`, `minio`, `mc`, and optional `wso2/wso2is:7.0.0` under the `identity` profile) with PostgreSQL init script (`01-extensions.sql`).
- Java 21 / Spring Boot 3.4.5 / Spring Modulith 1.3.5 backend in `backend/` with bundled Maven Wrapper (`mvnw` / `mvnw.cmd`), `local` / `prod` / `oidc` profiles, global error envelope (`ApiErrorResponse`), `PageResponse`, OpenAPI/Swagger, and `Backend CI` GitHub Actions workflow.
- Flyway schema (`V1__init_schema.sql`, `V2__seed_reference_data.sql`, local `R__dev_seed_data.sql`) with 15 marketplace tables, `event_publication`, PostGIS `GEOGRAPHY(POINT, 4326)`, GiST indexes, and partial unique indexes (`uq_active_item_request`, `uq_single_active_reservation_per_listing`).
- WSO2 Identity Server OAuth 2.0 / OIDC BFF session authentication (`NIKANG_SESSION` HTTP-only cookie, `secure: true` in `prod`, SPA CSRF), first-login user provisioning, and `/api/v1/auth/me`, `/api/v1/auth/logout`, `/api/v1/users/me` (`lk.nikang.users`).
- Media storage module (`lk.nikang.media`) with path-style AWS SDK v2 S3 presigner (`POST /api/v1/media/presign`), magic-byte content validation, and `ImageIO` EXIF stripping for JPEG/PNG.
- Listings module (`lk.nikang.listings`) with PostGIS `ST_DWithin` / `ST_Distance` search, owner-only guards, `ListingLifecycle` transitions, and strict `privateHandover` redaction for public/non-accepted viewers.
- Requests & reservations module (`lk.nikang.reservations`) enforcing single active reservation via `PESSIMISTIC_WRITE` row locks plus PostgreSQL partial unique constraint, with 2-thread concurrency Testcontainers test.
- Wanted board & offers (`lk.nikang.wanted`) and bookmarks (`lk.nikang.bookmarks`) modules.
- Participant-scoped messaging and real-time Server-Sent Events hub (`lk.nikang.messaging`, `GET /api/v1/events`) with microsecond-aligned read cursors and paginated message history.
- Frontend API mode integration (`frontend/src/lib/api/httpClient.ts`, `services/*`, `MarketplaceDataContext.tsx`) adding `X-XSRF-TOKEN` double-submit headers, `PageResponse` unwrapping, redacted `privateHandover` normalization, credentialed SSE subscription with exponential-backoff reconnect, and `apiServices.test.ts` (28 total frontend tests).
- Architecture & API summary document in `docs/architecture/phase-1-summary.md`.

### Phase 0.5 — Open-Source Readiness & Monorepo Restructuring

#### Added
- Monorepo layout separating `frontend/`, `backend/`, `infrastructure/`, `tests/`, `docs/`, and `.github/` without introducing Turborepo, Nx, or npm workspaces.
- Placeholder `README.md` guides in `backend/`, `infrastructure/`, and `tests/`.
- Separate root `.env.example` (full-stack placeholders) and `frontend/.env.example` (frontend `NEXT_PUBLIC_*` placeholders).
- Open-source documentation: `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `ROADMAP.md`, `CHANGELOG.md`.
- Licensing decision comparison brief in `docs/legal/licensing-decision.md` (no license applied pending maintainer choice).
- GitHub templates (`.github/ISSUE_TEMPLATE/*`, `.github/PULL_REQUEST_TEMPLATE.md`), `.github/CODEOWNERS`, `.github/dependabot.yml`, and `.github/workflows/frontend-ci.yml`.
- Contributor issue backlog in `docs/contributing/issue-backlog.md` (20 grounded issues).
- Phase 0.5 audit report in `docs/audit/phase-0.5-report.md`.
- `QuotaExceededError` tracking in `frontend/src/mocks/mockStore.ts` with regression test ensuring existing persisted JSON stays intact.
- Client-side canvas image downscaling for large uploaded photos in `frontend/src/app/give-away/page.tsx`.

#### Changed
- Moved Next.js frontend files and dependencies into `frontend/` using Git-aware moves (`git mv`).
- Updated architecture documentation and source comments from WSO2 Asgardeo to **self-hosted WSO2 Identity Server** (OAuth 2.0 / OIDC), with optional future WSO2 API Manager.
- Expanded `.gitignore` for full-stack secrets, certificates, database backups, local databases, build artifacts, uploads, IDE files, and test coverage outputs.
- Scrubbed personal local filesystem paths from repository documentation.

### Phase 0 — Frontend Audit, Refactoring & Backend Readiness

#### Added
- ESLint 9 (`eslint-config-next`) and Vitest regression suite (`5` suites, `22` initial tests).
- Domain logic modules: `src/lib/date.ts` (`Asia/Colombo`), `src/lib/domain/listingTransitions.ts`, `src/lib/domain/marketplaceFilter.ts`, `src/lib/validation/schemas.ts`, and `src/i18n/translations.ts`.
- Typed async service layer (`src/services/*`), HTTP client (`src/lib/api/httpClient.ts`), runtime config guard (`src/config/env.ts`), and versioned mock store (`src/mocks/mockStore.ts`).
- Split context providers: `PreferencesContext`, `AuthContext`, `SearchUiContext`, `MarketplaceDataContext`.
- Shared accessible primitives (`ModalDialog`, `ListingCardSkeleton`, `ErrorBanner`) and messaging components (`MessageFilterBar`, `MessageThreadList`, `ChatThreadPanel`).
- Initial audit, architecture, API, security, testing, and roadmap documentation under `docs/`.

#### Fixed
- Town and radius filtering in `useMarketplaceFilters` (previously ignored `selectedCity` and `selectedRadius`).
- Broken uploaded image previews on navigation after publishing in Give Away.
- Default `"All"` town leaking into listing, wanted, and offer forms.
- Missing request guards on `RESERVED`/`COLLECTED`/`EXPIRED`/`REMOVED` and owned listings.
- Modal focus trapping, Escape handling, and focus restoration.
- Desktop hero search input `aria-expanded` accessibility warning.

#### Removed
- Dead UI primitives (`dot-pattern.tsx`, `number-ticker.tsx`).
