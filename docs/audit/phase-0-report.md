# Nikang — Phase 0 Audit Report

**Repository:** `Nikang` (monorepo — frontend relocated to `frontend/` in Phase 0.5)  
**Branch:** `redesign/editorial-magic-ui`  
**Scope:** Pre-backend frontend audit, refactoring, domain alignment, validation, testing, and documentation.  
**Status:** Implemented (Phase 0)

## 1. Executive Summary

Prior to Phase 0, the Nikang frontend had a strong visual design (desktop glass pill navbar, full-bleed hero, borderless gallery cards, OLED dark mode, trilingual support, and animated curved mobile bottom nav), but suffered from a monolithic state provider, missing persistence, broken town/radius filtering, broken uploaded-image previews, conflated domain statuses, duplicated messaging UI, no linter, no tests, and no backend-ready service layer.

Phase 0 resolved all confirmed **P0** and **P1** findings and high-value **P2** maintainability items **without redesigning the UI or introducing the Java backend prematurely**.

## 2. Prioritized Findings & Resolution Status

### P0 — Critical

| ID | Finding | Impact | Resolution |
| --- | --- | --- | --- |
| P0-1 | `useMarketplaceFilters` ignored `selectedCity` and `selectedRadius`. | Town and radius selectors had zero effect on listings or wanted requests. | **Fixed.** Extracted `src/lib/domain/marketplaceFilter.ts` with deterministic town matching and Haversine mock radius filtering, wired into `useMarketplaceFilters.ts`. |
| P0-2 | `src/app/give-away/page.tsx` used `URL.createObjectURL(file)` and revoked it on unmount. | Newly uploaded listing photos broke immediately upon navigation to `/items/[id]`. | **Fixed.** Validated uploads (`JPEG`/`PNG`/`WebP`, max `5 MB`, up to `5` photos) and converted to persistent Data URLs (`FileReader.readAsDataURL`). |
| P0-3 | Default `selectedCity = "All"` leaked into town `<select>` defaults in Give Away, Wanted, and Offer forms. | Invalid form town values could be submitted silently. | **Fixed.** Added valid town fallback (`SRI_LANKA_TOWNS[0]`) and centralized town validation in `src/lib/validation/schemas.ts`. |
| P0-4 | Monolithic `MarketplaceContext.tsx` (482 lines) held all auth, server-owned data, UI preferences, and search state in memory only. | Reloads lost user actions; any state change re-rendered the entire tree; impossible to swap to REST APIs cleanly. | **Fixed.** Split into `PreferencesContext`, `AuthContext`, `SearchUiContext`, and `MarketplaceDataContext` backed by typed async services and versioned `nikang_mock_store_v1`. |

### P1 — High Priority

| ID | Finding | Resolution |
| --- | --- | --- |
| P1-1 | `ItemStatus` conflated lifecycle (`available`), urgency (`urgent`), and physical condition (`repairable`). | **Fixed.** Separated `ListingStatus`, `ListingCondition`, and `isUrgent` + `deadlineAt` (ISO UTC, formatted in `Asia/Colombo`). |
| P1-2 | No multi-image model, no public vs private handover split, no `Reservation` entity, no participant-based unread tracking. | **Fixed.** Upgraded `src/types/marketplace.ts` and `src/data/mockData.ts`. |
| P1-3 | `WantedRequest` stored translated `categoryLabel` as data. | **Fixed.** Removed `categoryLabel`; UI computes localized label via `getCategoryLabel(category, language)`. |
| P1-4 | `DesktopMessagingWidget` and `/messages` duplicated filter bar, thread list, and chat panel markup. | **Fixed.** Extracted shared components under `src/features/messaging/components/`. |
| P1-5 | No ESLint configuration, no unit/regression test setup, no `.env.example`. | **Fixed.** Added `eslint.config.mjs`, `vitest.config.ts`, `.env.example`, `src/config/env.ts`, and 5 Vitest suites. |
| P1-6 | No request guards on `RESERVED`/`COLLECTED`/`EXPIRED`/`REMOVED` or own listings. | **Fixed.** Enforced `canRequestListing()` in both `items/[id]/page.tsx` and `requestService.ts`. |
| P1-7 | Modals lacked focus trapping and focus restoration (`SignInModal`, `OfferItemModal`). | **Fixed.** Created `src/components/shared/ModalDialog.tsx` with focus trap, Escape close, scroll lock, and return-to-trigger focus. |
| P1-8 | Missing loading, error, retry, and double-submit (`isSubmitting`) states across forms and views. | **Fixed.** Added `ListingCardSkeleton`, `ErrorBanner`, retry hooks, and `isSubmitting` guards across all forms. |

### P2 — Maintainability

| ID | Finding | Resolution |
| --- | --- | --- |
| P2-1 | Dead files `src/components/ui/dot-pattern.tsx` and `src/components/ui/number-ticker.tsx`. | **Removed.** |
| P2-2 | Unused state in `useMarketplaceFilters` (`activeTab`, `appliedQuery`, `totalAvailableCount`, `totalWantedCount`). | **Removed.** |
| P2-3 | Duplicate translation definitions and hardcoded English labels in nav/cards/categories. | **Fixed.** Centralized in `src/i18n/translations.ts` with `// REVIEW_NATIVE` markers on new SI/TA additions. |
| P2-4 | Unstable `key={req.itemId}` in `activity/page.tsx`. | **Fixed.** Uses unique `req.id`. |
| P2-5 | Stray JSX whitespace and unused `radiusLabel` in `Navbar.tsx`. | **Cleaned up.** |

### P3 — Deferred (Out of Scope for Phase 0)

- TanStack Query integration once real Spring Boot endpoints exist.
- Real object-storage signed URL uploads (replacing Data URLs in mock mode).
- Real Server-Sent Events (SSE) subscription for live messaging and notifications.
- Native speaker review of SI/TA strings marked `// REVIEW_NATIVE`.
- Automated Playwright visual regression suite and Lighthouse CI checks.
- Next.js Server Component conversion for public SEO listing detail metadata (`generateMetadata` backed by backend API).

## 3. Environment Note

During initial execution, the local system drive temporarily ran out of free disk space (`ENOSPC`), interrupting the initial `npm install`. After space was freed, all packages installed cleanly and all interrupted stub files were overwritten.

*(Note: During Phase 0.5, the Next.js frontend was moved into `frontend/` using Git-aware moves; source paths referenced above now reside under `frontend/src/`.)*
