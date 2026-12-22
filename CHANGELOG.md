# Changelog

All notable changes to Nikang will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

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
