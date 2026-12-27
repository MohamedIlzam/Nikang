# System Design — Nikang Platform

**Note:** Frontend layers (`frontend/`) are **Implemented (Phase 0 / Phase 0.5)**. Backend services (`backend/`), infrastructure (`infrastructure/`), database, identity server, object storage, and SSE channels are **Proposed (Phase 1+)**.

## 1. High-Level Architecture (Proposed Production)

```mermaid
flowchart LR
  User["Browser / PWA\n(Next.js 15 App Router — frontend/)"] -->|"HTTPS / REST + SSE\n(HttpOnly Cookie Session)"| API["Spring Boot / Java 21\nSpring Modulith API (backend/)"]
  User -->|"OAuth 2.0 / OIDC\n(Auth Code + PKCE)"| IdP["Self-Hosted WSO2 Identity Server\n(infrastructure/)"]
  API -->|"Token Exchange & JWT Validation"| IdP
  API -->|"JPA + Flyway + PostGIS"| DB[("PostgreSQL + PostGIS")]
  API -->|"Presigned PUT / Read"| Obj["S3-Compatible Object Storage\n(Listing Photos)"]
  API -->|"Live Messages & Status"| SSE["SSE Stream\n(/api/v1/events)"]
  APIM["WSO2 API Manager\n(Optional Future Gateway)"] -.-> API
```

## 2. Technology Stack

| Layer | Technology | Status |
| --- | --- | --- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS, Motion (`frontend/`) | Implemented |
| Frontend Quality & CI | Vitest, ESLint 9, GitHub Actions (`frontend-ci.yml`), Dependabot | Implemented |
| Backend | Java 21, Maven, Spring Boot, Spring Modulith, Spring Security, REST APIs, SSE (`backend/`) | Proposed |
| Database & Migrations | PostgreSQL + PostGIS (spatial distance/radius queries), Flyway | Proposed |
| Authentication | Self-hosted WSO2 Identity Server (OAuth 2.0 & OpenID Connect) | Proposed |
| Object Storage | S3-compatible object storage (presigned uploads, EXIF stripping) | Proposed |
| Local / Staging Infra | Docker Compose (`infrastructure/`) | Proposed |
| API Gateway | WSO2 API Manager | Optional future integration |

## 3. Key Cross-Cutting Concerns

- **Zero-Cost Policy Enforcement:** Server rejects any listing, request, or offer containing currency/price/barter fields or flagged commercial spam patterns.
- **Spatial Privacy:** Public responses expose town/district and computed PostGIS distance rounded to `0.1 km`. Exact handover landmarks and pickup notes are withheld until a request is accepted or viewed by the owner.
- **Timezones:** All timestamps are persisted in UTC (`TIMESTAMPTZ`, ISO 8601). Deadlines are rendered in `Asia/Colombo` (`IST`, UTC+05:30).
- **Observability:** Structured JSON logs, correlation IDs (`X-Request-Id`), Spring Actuator health/readiness probes.
- **Independent Hosting:** Open-source codebase with privately operated production infrastructure; Vercel/PaaS frontend deployments should use root directory `frontend/`.
