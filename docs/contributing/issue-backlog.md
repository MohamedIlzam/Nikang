# Nikang — Contributor Issue Backlog

These **20 local backlog issues** are grounded directly in the actual repository state after Phase 0.5. **Do not publish them to GitHub until the maintainer reviews the licensing and repository-visibility checklist.**

---

## Good First Issues (3)

### 1. Convert `frontend/vitest.config.ts` to eliminate Vite native ESM hint
- **Problem statement:** Running `npm test` prints a benign Vite warning because `vitest.config.ts` uses ESM syntax while `frontend/package.json` omits `"type": "module"`.
- **Expected behaviour:** `npm test` runs cleanly with zero Vite config loader warnings.
- **Relevant files:** `frontend/vitest.config.ts`
- **Acceptance criteria:** Switch to `vitest.config.mts` (or document `"type": "module"` compatibility) and confirm `npm test`, `npm run lint`, and `npm run build` pass.
- **Suggested labels:** `good first issue`, `frontend`, `chore`
- **Difficulty:** Easy
- **Dependencies:** None

### 2. Add character count indicators to Give Away and Wanted textareas
- **Problem statement:** `VALIDATION_LIMITS` enforces max lengths (`titleMax: 90`, `descriptionMax: 1200`, `requestNoteMax: 400`), but users cannot see remaining characters while typing.
- **Expected behaviour:** Subtle `current/max` counter appears below title/description/request-note inputs using tabular numerals.
- **Relevant files:** `frontend/src/app/give-away/page.tsx`, `frontend/src/app/wanted/page.tsx`, `frontend/src/app/items/[id]/page.tsx`, `frontend/src/lib/validation/schemas.ts`
- **Acceptance criteria:** Uses `VALIDATION_LIMITS` constants (no duplicated magic numbers), respects light/dark contrast, and passes all checks.
- **Suggested labels:** `good first issue`, `frontend`, `ux`
- **Difficulty:** Easy
- **Dependencies:** None

### 3. Add share/copy-link button to Listing Detail page
- **Problem statement:** Neighbours viewing `/items/[id]` have no quick button to copy the listing link to share in WhatsApp/campus groups.
- **Expected behaviour:** Clicking "Copy link" copies `window.location.href` with a brief "Copied" confirmation and graceful fallback if Clipboard API is unavailable.
- **Relevant files:** `frontend/src/app/items/[id]/page.tsx`
- **Acceptance criteria:** Accessible label, keyboard operable, no hydration errors, works in light/dark mode.
- **Suggested labels:** `good first issue`, `frontend`, `enhancement`
- **Difficulty:** Easy
- **Dependencies:** None

---

## Intermediate Issues (3)

### 4. Sync home browse filters with URL search parameters
- **Problem statement:** `selectedCity`, `selectedRadius`, `selectedCategory`, `sortBy`, `urgentOnly`, and `searchQuery` reset on full page reload and cannot be bookmarked or shared as URLs.
- **Expected behaviour:** Filters reflect in `?city=&radius=&category=&q=&sort=&urgent=1` and restore cleanly when navigating back or reloading.
- **Relevant files:** `frontend/src/context/SearchUiContext.tsx`, `frontend/src/hooks/useMarketplaceFilters.ts`, `frontend/src/components/MarketplaceHomeView.tsx`
- **Acceptance criteria:** Invalid query param values fall back safely (`"All"`, `"all"`, `"newest"`), zero hydration mismatch, back/forward navigation works.
- **Suggested labels:** `frontend`, `enhancement`
- **Difficulty:** Medium
- **Dependencies:** None

### 5. Add inline edit & cancel controls for pending item requests and offers
- **Problem statement:** `ItemRequestStatus` supports `CANCELLED`, and `ActivityPage` displays sent requests/offers, but users cannot cancel a pending request they submitted in `/activity`.
- **Expected behaviour:** Users can cancel their own `PENDING` request with confirmation, updating both `requestedItems` and `mockStore`.
- **Relevant files:** `frontend/src/services/requestService.ts`, `frontend/src/context/MarketplaceDataContext.tsx`, `frontend/src/app/activity/page.tsx`
- **Acceptance criteria:** Cancelling transitions status explicitly to `CANCELLED`, allows requesting again if needed, and adds a Vitest test in `servicesAndPersistence.test.ts`.
- **Suggested labels:** `frontend`, `enhancement`, `state-management`
- **Difficulty:** Medium
- **Dependencies:** None

### 6. Show a non-blocking banner when browser `localStorage` quota is exceeded
- **Problem statement:** `mockStore.ts` safely catches `QuotaExceededError` and exports `getLastPersistenceError()`, and `give-away/page.tsx` sets `imageError` before calling `router.push(...)`, so the user navigates away before reading the warning.
- **Expected behaviour:** A dismissible global or detail-page toast/banner notifies the user if their latest mock write remained in memory only.
- **Relevant files:** `frontend/src/mocks/mockStore.ts`, `frontend/src/context/MarketplaceDataContext.tsx`, `frontend/src/components/AppShell.tsx`, `frontend/src/app/give-away/page.tsx`
- **Acceptance criteria:** Existing persisted data remains intact; user clearly sees the warning after navigation when `QUOTA_EXCEEDED` occurs.
- **Suggested labels:** `frontend`, `bug`, `ux`
- **Difficulty:** Medium
- **Dependencies:** None

---

## Advanced Issues (2)

### 7. Replace `frontend/src/app/layout.tsx` Google Fonts `<link>` for Material Symbols or silence ligature flash cleanly
- **Problem statement:** `npm run lint` emits 2 warnings on `layout.tsx` lines 55 for the external `Material Symbols Outlined` `<link>` (`google-font-display` and `no-page-custom-font`).
- **Expected behaviour:** Icons load reliably across all routes without ligature text flash and ideally without ESLint font warnings (e.g., evaluate self-hosted subsetted SVG icons or local font bundling).
- **Relevant files:** `frontend/src/app/layout.tsx`, `frontend/src/app/globals.css`, `frontend/src/components/**`
- **Acceptance criteria:** Zero broken icons across all routes, acceptable bundle impact documented, `npm run lint` reports zero font warnings without disabling lint rules.
- **Suggested labels:** `frontend`, `performance`, `enhancement`
- **Difficulty:** Hard
- **Dependencies:** Maintainer sign-off on asset licensing/bundling

### 8. Prepare TanStack Query adapter layer behind existing `src/services/*` hooks
- **Problem statement:** `MarketplaceDataContext` manually manages `isLoading`, `error`, and `reloadData` for all server-owned collections.
- **Expected behaviour:** Introduce an optional, minimal TanStack Query hook layer for `listings`, `wanted`, `bookmarks`, and `conversations` that calls existing `src/services/*` without breaking mock mode or visual components.
- **Relevant files:** `frontend/src/context/MarketplaceDataContext.tsx`, `frontend/src/services/*`, `frontend/package.json`
- **Acceptance criteria:** Cache invalidation works cleanly across create/update/toggle/reply mutations; bundle size delta documented.
- **Suggested labels:** `frontend`, `architecture`, `enhancement`
- **Difficulty:** Hard
- **Dependencies:** Maintainer approval before Phase 1 API wiring

---

## Maintainer-Owned Issues (6)

### 9. Bootstrap Java 21 Spring Boot / Spring Modulith backend in `backend/`
- **Problem statement:** `backend/` is currently a placeholder directory awaiting backend architecture setup.
- **Expected behaviour:** Maven project with Java 21, Spring Boot, Spring Modulith verification test, OpenAPI (`springdoc-openapi`), Actuator health probes, and module packages matching `docs/architecture/module-boundaries.md`.
- **Relevant files:** `backend/`, `docs/architecture/module-boundaries.md`
- **Acceptance criteria:** `mvn test` passes including `ApplicationModules.verify()`, exposes `/actuator/health`, zero secrets committed.
- **Suggested labels:** `backend`, `architecture`, `maintainer-only`
- **Difficulty:** Hard
- **Dependencies:** License selection

### 10. Author Flyway migrations and PostGIS spatial schema
- **Problem statement:** Core entities (`users`, `listings`, `listing_images`, `wanted_requests`, `bookmarks`, `item_requests`, `offers`, `reservations`, `conversations`, `conversation_participants`, `messages`) need versioned SQL migrations and GiST spatial indexes.
- **Expected behaviour:** Reproducible Flyway migrations run cleanly against PostgreSQL + PostGIS with partial unique constraints for active requests/reservations.
- **Relevant files:** `backend/`, `infrastructure/`, `docs/architecture/database-design.md`
- **Acceptance criteria:** Verified via Testcontainers (`postgis/postgis`), rollback/seed strategy documented for local dev.
- **Suggested labels:** `backend`, `database`, `maintainer-only`
- **Difficulty:** Hard
- **Dependencies:** #9

### 11. Set up self-hosted WSO2 Identity Server in Docker Compose
- **Problem statement:** Nikang uses self-hosted WSO2 Identity Server (OAuth 2.0 / OIDC) instead of a hosted SaaS IdP.
- **Expected behaviour:** `infrastructure/` provides a reproducible local Docker Compose configuration with placeholder env vars and documented OIDC application setup steps.
- **Relevant files:** `infrastructure/`, `.env.example`, `docs/security/authentication-plan.md`
- **Acceptance criteria:** Starts locally with zero committed credentials/keystores; setup steps verified end-to-end.
- **Suggested labels:** `infrastructure`, `security`, `maintainer-only`
- **Difficulty:** Hard
- **Dependencies:** #9

### 12. Implement Spring Security BFF authentication & resource authorization
- **Problem statement:** Client-side guards cannot protect private handover details, listing mutations, or participant conversations.
- **Expected behaviour:** OAuth 2.0 Auth Code + PKCE login against WSO2 Identity Server with `HttpOnly`/`Secure`/`SameSite=Lax` cookies, CSRF protection, `GET /api/v1/auth/me`, `POST /api/v1/auth/logout`, and server-enforced ownership/participant checks.
- **Relevant files:** `backend/`, `docs/security/authentication-plan.md`, `docs/api/api-contracts.md`
- **Acceptance criteria:** Integration tests cover 401/403 paths, private handover omission on public `GET /listings/{id}`, and read-only `isVerified`.
- **Suggested labels:** `backend`, `security`, `maintainer-only`
- **Difficulty:** Hard
- **Dependencies:** #10, #11

### 13. Implement transactional single-active reservation workflow
- **Problem statement:** Race conditions could allow two neighbours to reserve the same free listing simultaneously.
- **Expected behaviour:** Request acceptance and reservation confirmation run inside PostgreSQL transactions protected by row locks and partial unique indexes, emitting Spring Modulith domain events.
- **Relevant files:** `backend/`, `docs/architecture/business-rules.md`
- **Acceptance criteria:** Concurrent reservation test confirms exactly one succeeds and the loser receives `409 Conflict`.
- **Suggested labels:** `backend`, `database`, `maintainer-only`
- **Difficulty:** Hard
- **Dependencies:** #10, #12

### 14. Configure privately operated production deployment & backup runbook
- **Problem statement:** Nikang is open-source software with privately operated production infrastructure requiring repeatable, secret-free deployment templates.
- **Expected behaviour:** Production container configs, TLS proxy notes, PostgreSQL backup/restore procedures, S3-compatible bucket policies, and monitoring alerts (stored privately if sensitive, public templates sanitized).
- **Relevant files:** `infrastructure/`, `SECURITY.md`
- **Acceptance criteria:** Documented DR test steps, zero production secrets in Git, Vercel/PaaS root directory documented as `frontend/`.
- **Suggested labels:** `infrastructure`, `operations`, `maintainer-only`
- **Difficulty:** Hard
- **Dependencies:** #9–#13

---

## Documentation (2)

### 15. Add contributor quick-start troubleshooting section
- **Problem statement:** First-time Windows/macOS/Linux contributors may hit Node version mismatches, stale `.next/` errors when building alongside `next dev`, or port conflicts.
- **Expected behaviour:** Clear troubleshooting section covering common local setup pitfalls in `CONTRIBUTING.md` or `docs/`.
- **Relevant files:** `CONTRIBUTING.md`, `README.md`
- **Acceptance criteria:** Concise, accurate, no personal filesystem paths.
- **Suggested labels:** `documentation`, `good first issue`
- **Difficulty:** Easy
- **Dependencies:** None

### 16. Replace Stitch-synced sample images with verified CC0/original photography inventory
- **Problem statement:** Redistribution rights for `frontend/public/images/*` (`books.png`, generated hero photos, and Stitch `item_*.jpg` files) must be confirmed or replaced before public release.
- **Expected behaviour:** Asset manifest table (`docs/legal/asset-inventory.md` or section in `docs/legal/`) listing every image/icon/font source, license, and attribution.
- **Relevant files:** `frontend/public/images/`, `frontend/public/icons/`, `docs/legal/`
- **Acceptance criteria:** Every asset in `frontend/public/` has a documented license or replacement plan approved by maintainer.
- **Suggested labels:** `documentation`, `legal`, `good first issue`
- **Difficulty:** Easy
- **Dependencies:** Maintainer asset confirmation

---

## Localisation (2)

### 17. Native-speaker review of Sinhala & Tamil translations (`// REVIEW_NATIVE`)
- **Problem statement:** Entries marked `// REVIEW_NATIVE` in `frontend/src/i18n/translations.ts` were drafted during Phase 0 and need review for natural phrasing and tone.
- **Expected behaviour:** Native Sinhala and Tamil reviewers refine flagged copy and remove reviewed `// REVIEW_NATIVE` markers.
- **Relevant files:** `frontend/src/i18n/translations.ts`
- **Acceptance criteria:** All keys stay identical across `en`, `si`, `ta`; `npm test` passes; long strings do not overflow mobile nav or cards.
- **Suggested labels:** `i18n`, `good first issue`
- **Difficulty:** Easy
- **Dependencies:** None

### 18. Localize static copy in `GuidelinesPage`, `ActivityPage`, and `MessagesPage`
- **Problem statement:** While home/nav/categories/status labels are localized via `translations.ts`, several headings and helper labels in `/guidelines`, `/activity`, `/messages`, `/wanted`, and `/give-away` remain English-only.
- **Expected behaviour:** Move remaining UI copy into `frontend/src/i18n/translations.ts` while keeping user-generated content separate.
- **Relevant files:** `frontend/src/i18n/translations.ts`, `frontend/src/app/guidelines/page.tsx`, `frontend/src/app/activity/page.tsx`, `frontend/src/app/messages/page.tsx`
- **Acceptance criteria:** Complete key parity across `en`/`si`/`ta`, `npm test` passes, UI verified in all three scripts.
- **Suggested labels:** `i18n`, `frontend`
- **Difficulty:** Medium
- **Dependencies:** #17 recommended

---

## Accessibility (1)

### 19. Add keyboard arrow navigation & screen-reader live regions for filters and tabs
- **Problem statement:** `Activity` tabs (`role="tablist"`) and `CategoryStrip` lack arrow-key roving focus, and updating search/town/radius filters does not announce result counts to screen readers via `aria-live`.
- **Expected behaviour:** Arrow keys move focus across tabs; a polite `aria-live="polite"` status announces updated listing counts when filters change.
- **Relevant files:** `frontend/src/app/activity/page.tsx`, `frontend/src/components/CategoryStrip.tsx`, `frontend/src/components/MarketplaceHomeView.tsx`
- **Acceptance criteria:** Keyboard-only flow verified cleanly; focus ring clearly visible in light and dark modes; no layout changes.
- **Suggested labels:** `accessibility`, `frontend`
- **Difficulty:** Medium
- **Dependencies:** None

---

## Testing (1)

### 20. Add automated Playwright smoke suite under `tests/` and optional CI job
- **Problem statement:** Phase 0.5 verified user journeys with a local Chrome script; there is not yet a committed cross-browser E2E test suite in `tests/`.
- **Expected behaviour:** Minimal Playwright smoke tests covering homepage search, town/radius filtering, Give Away upload persistence, messaging sync, theme/language persistence, and mobile nav overflow at `390x844`.
- **Relevant files:** `tests/`, `.github/workflows/`
- **Acceptance criteria:** Runs reliably against `frontend/` production build (`next start`) in GitHub Actions without secrets or external services.
- **Suggested labels:** `testing`, `ci`, `frontend`
- **Difficulty:** Medium
- **Dependencies:** None
