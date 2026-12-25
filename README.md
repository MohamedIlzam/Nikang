# Nikang

A community-driven, **100% free** sharing marketplace for Sri Lanka. No buying, selling, deposits, bidding, or barter — just neighbours, students, and families passing useful items forward.

> **Project status:** Pre-release (Phase 1 core backend implemented on `feat/backend-foundation`). The Next.js frontend lives in `frontend/` and supports both `NEXT_PUBLIC_DATA_MODE=mock` (browser mock store) and `NEXT_PUBLIC_DATA_MODE=api` (Spring Boot REST + SSE). The Java 21 / Spring Boot / Spring Modulith API lives in `backend/` with Flyway PostGIS migrations and Testcontainers-backed CI. Live 2-user E2E verification against a running Docker + WSO2 Identity Server stack remains pending local Docker startup.

---

## The Problem Nikang Solves

Useful household items, university textbooks, electronics, and repairable bicycles often sit unused or end up discarded when students graduate or families relocate, while neighbours nearby struggle to afford them. Nikang provides a zero-cost, trilingual (`English`, `සිංහල`, `தமிழ்`) space to give away items directly, mark urgent 48-hour pickups, and post Wanted Requests for genuinely needed essentials.

## Current Status

| Area | Status | Location |
| --- | --- | --- |
| Next.js 15 / React 19 / TypeScript frontend | **Implemented (mock + API mode)** | [`frontend/`](frontend/) |
| Domain models, validation, service boundaries & unit tests | **Implemented (Phase 0)** | `frontend/src/` |
| Java 21 / Spring Boot 3.4 / Spring Modulith backend | **Implemented (Phase 1)** | [`backend/`](backend/) |
| PostgreSQL + PostGIS, Flyway migrations & Docker Compose | **Implemented (Phase 1)** | [`infrastructure/`](infrastructure/), `backend/src/main/resources/db/` |
| Self-hosted WSO2 Identity Server OIDC profile & BFF session | **Implemented (`oidc` profile)** | `backend/src/main/resources/application-oidc.yml` |
| Cross-application 2-user E2E & performance tests | **Planned (Phase 2)** | [`tests/`](tests/) |

## Implemented Frontend Features

- **Browse & Search (`/`):** Full-bleed hero carousel, keyword search, town & Haversine radius filtering (mock mode), category filter strip, urgent pickup showcase, and borderless editorial item cards.
- **Listing Details (`/items/[id]`):** Multi-image gallery, Sri Lanka Standard Time (`Asia/Colombo`) deadlines, status guards (`AVAILABLE`, `RESERVED`, `COLLECTED`, `EXPIRED`, `REMOVED`), owner status controls (demo mode), and request note form.
- **Give Away an Item (`/give-away`):** Multi-photo form (up to 5 photos, JPEG/PNG/WebP, max 5 MB, canvas compression for browser storage), structured urgent deadline presets (`8h`, `24h`, `48h`), and centralized validation.
- **Wanted Board (`/wanted`):** Community wanted requests filtered by town/category, creation form, and **Offer Item** modal.
- **Activity (`/activity`):** Saved items, sent requests & offers, and user giveaways.
- **Messaging (`/messages` + desktop floating widget):** Synchronized inbox with `All` / `Requested` / `Giving Away` filters, live reply threads, and per-participant unread tracking.
- **Guidelines & Safety (`/guidelines`):** Zero-cost community rules and public handover checklist.
- **Responsive UX:** Light & OLED dark modes, trilingual switcher (`EN`, `සිං`, `தமிழ்`), desktop floating glass pill navbar, and animated curved SVG mobile bottom navigation with a separate round `+` button.

## Planned Features (Phase 1+)

- Self-hosted **WSO2 Identity Server** authentication (OAuth 2.0 / OpenID Connect, BFF cookie session).
- Persistent **PostgreSQL + PostGIS** storage with **Flyway** migrations and server-side radius/distance search.
- Presigned **S3-compatible object storage** photo uploads with magic-byte validation and EXIF stripping.
- Transactional single-active **reservation locking** and server-enforced handover privacy.
- Real-time messaging and status updates over **Server-Sent Events (SSE)**.
- Moderation workflows and zero-cost policy enforcement.
- Optional future **WSO2 API Manager** gateway integration.

## Technology Stack

- **Frontend (Implemented):** Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS, Motion, Vitest, ESLint 9.
- **Backend (Implemented in Phase 1):** Java 21, Maven Wrapper, Spring Boot 3.4, Spring Modulith 1.3, Spring Security (OAuth 2.0 / OIDC BFF), REST APIs, Server-Sent Events (SSE), OpenAPI / Swagger.
- **Data & Identity (Implemented / Configured):** PostgreSQL 16 + PostGIS 3.4, Flyway, MinIO (S3-compatible object storage), self-hosted WSO2 Identity Server 7.0 (`oidc` profile).
- **Tooling & CI:** Docker Compose (`infrastructure/`), GitHub Actions (`frontend-ci.yml`, `backend-ci.yml`), Dependabot.

## Repository Structure

```text
nikang/
  frontend/         # Next.js 15 App Router frontend + colocated unit tests
  backend/          # Java 21 Spring Boot / Spring Modulith API + Testcontainers tests
  infrastructure/   # Docker Compose (PostGIS, MinIO, WSO2 IS profile) & init scripts
  tests/            # Reserved for future cross-application E2E & performance tests
  docs/             # Architecture, API contracts, security plan, audit & backlog docs
  .github/          # Issue/PR templates, CODEOWNERS, CI workflows, Dependabot
  .stitch/          # Design reference exports (pending maintainer public-release review)
```

> **Deployment note:** If deploying the frontend on Vercel or another PaaS, set the project **Root Directory** to `frontend/`.

## Local Development

### Prerequisites

- Node.js 22+ and npm (for `frontend/`)
- Java 21 (for `backend/`; Maven Wrapper `./mvnw` / `.\mvnw.cmd` is bundled)
- Docker Desktop (for PostGIS, MinIO, optional WSO2 IS profile, and running Testcontainers locally)

### Start Local Infrastructure

```powershell
.\scripts\dev-up.ps1                  # PostGIS + MinIO (drop-in pgsty/minio)
.\scripts\dev-up.ps1 -WithIdentity    # Include self-hosted WSO2 Identity Server 7.0
.\scripts\dev-health.ps1              # Check health of all local services
.\scripts\dev-down.ps1                # Stop containers without deleting volumes
```

(Manual Compose equivalent: `cd infrastructure; Copy-Item .env.example .env; docker compose --profile identity up -d`.)

### Run the Backend

```powershell
cd backend
$env:SPRING_PROFILES_ACTIVE = "local"   # add ",oidc" when WSO2 IS is running
.\mvnw.cmd spring-boot:run
```

Open Swagger UI at `http://localhost:8080/swagger-ui.html` and health check at `http://localhost:8080/actuator/health`.

Run backend checks (unit tests, Spring Modulith verification, and PostGIS Testcontainers when Docker is running):

```powershell
cd backend
.\mvnw.cmd -B verify
```

### Run the Frontend

```bash
cd frontend
cp .env.example .env.local   # Windows PowerShell: Copy-Item .env.example .env.local
npm ci
npm run dev
```

Open `http://localhost:3000`. The frontend runs in `NEXT_PUBLIC_DATA_MODE=mock` by default and persists changes safely in browser `localStorage` (`nikang_mock_store_v1`). Set `NEXT_PUBLIC_DATA_MODE=api` and `NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1` in `frontend/.env.local` to connect to the live Spring Boot backend (API mode never silently falls back to mock data). Demo profile switching is automatically disabled when `NEXT_PUBLIC_APP_ENV=production`.

### Quality Checks & Tests

Run from `frontend/`:

```bash
npm run typecheck      # TypeScript strict check
npm run lint           # ESLint (next/core-web-vitals + next/typescript)
npm test               # Vitest unit & domain regression suite
npm run test:coverage  # Vitest suite with v8 coverage report (frontend/coverage/)
npm run build          # Production Next.js build
```

### End-to-End & Responsive Tests

See [`tests/README.md`](tests/README.md) for running the Playwright suite (`npm run test:responsive` and the 2-user live `npm run test:journey`).

### Troubleshooting

- **`next build` fails while `next dev` is running:** Stop the dev server first, delete `frontend/.next`, and re-run `npm run build`.
- **Reset local mock data:** Open browser DevTools → Application → Local Storage and remove `nikang_mock_store_v1` (and `nikang_preferences_v1` if resetting theme/language).
- **Node version mismatch:** Use Node.js 22+ to match `.github/workflows/frontend-ci.yml`.
- **Storage quota warning on image uploads:** Large photos are automatically compressed via Canvas in mock mode; remove older test listings from `nikang_mock_store_v1` if browser storage fills up.

## Documentation

- [Phase 1 Architecture & API Summary](docs/architecture/phase-1-summary.md)
- [Frontend Architecture](docs/architecture/frontend-architecture.md)
- [System Design](docs/architecture/system-design.md)
- [Database Design (Proposed)](docs/architecture/database-design.md)
- [Module Boundaries (Proposed)](docs/architecture/module-boundaries.md)
- [Business Rules & State Machines](docs/architecture/business-rules.md)
- [API Contracts (Proposed)](docs/api/api-contracts.md)
- [Authentication & Security Plan](docs/security/authentication-plan.md)
- [Test Strategy](docs/testing/test-strategy.md)
- [Contributor Issue Backlog](docs/contributing/issue-backlog.md)
- [Git Workflow Guide](docs/development/git-workflow.md)
- [CI/CD & Coverage Guide](docs/development/ci-cd.md)
- [Code Review & CodeRabbit Guide](docs/development/code-review.md)
- [Licensing Decision Brief](docs/legal/licensing-decision.md)

## Contributing & Governance

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md) before opening a pull request. See [ROADMAP.md](ROADMAP.md) for upcoming milestones.

- **Maintainer:** `@MohamedIlzam`
- **License:** Pending maintainer selection — see [`docs/legal/licensing-decision.md`](docs/legal/licensing-decision.md) (no `LICENSE` file has been applied yet).
