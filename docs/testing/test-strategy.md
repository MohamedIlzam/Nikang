# Testing Strategy

## 1. Phase 0 Test Setup (Implemented)

- **Runner:** Vitest (`frontend/vitest.config.mts`, `node` environment, `@/` alias mapped to `./src`).
- **Commands (run from `frontend/`):** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Automated Suites (`frontend/src/__tests__/`):**
  1. `marketplaceFilter.test.ts` — Town & Haversine radius matching, urgent vs browse separation, query/category/city filters, nearest distance sorting, wanted request filtering.
  2. `dateAndTransitions.test.ts` — Relative timestamps, `Asia/Colombo` deadline formatting, expiry detection, listing & reservation FSM transition enforcement, request eligibility guards.
  3. `validation.test.ts` — Listing, image file format/size/count, wanted request, offer, request note, chat reply, and demo sign-in validation.
  4. `servicesAndPersistence.test.ts` — Mock store creation, listing status transitions, bookmark toggling, duplicate request prevention, unavailable-listing rejection, participant-scoped unread tracking, simulated failure propagation, and `QuotaExceededError` data preservation.
  5. `i18nAndAuth.test.ts` — Key parity across `en`/`si`/`ta`, category label coverage across all locales, production demo-auth disablement guard.

## 2. Proposed Testing Pyramid (Phase 1+)

- **Frontend Unit & Component Tests:** Expand Vitest with React Testing Library (`jsdom`) for `ModalDialog` focus trap, `GiveAwayPage` upload/validation errors, `DesktopMessagingWidget` vs `/messages` parity.
- **Backend Unit & Modulith Tests:** JUnit 5 + Spring Modulith `ApplicationModules.verify()` to enforce module boundaries + Testcontainers (`postgres` with `postgis/postgis` image) for spatial queries and partial unique index race conditions.
- **Contract Tests:** OpenAPI schema generation (`springdoc-openapi`) with generated TypeScript DTO checks against `frontend/src/types/marketplace.ts`.
- **End-to-End & Visual Regression:** Playwright suites under root `tests/` across `320px`, `375px`, `390px`, `768px`, `1024px`, `1440px` viewports, dark/light themes, and long Sinhala/Tamil strings (also verifying curved mobile bottom nav and glass pill navbar).
