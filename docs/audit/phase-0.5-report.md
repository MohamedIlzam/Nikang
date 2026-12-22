# Nikang — Phase 0.5 Report: Open-Source Readiness, Monorepo Restructuring & Final Frontend Verification

**Repository:** `Nikang` · **Branch:** `redesign/editorial-magic-ui`  
**Owner (from Git metadata):** `@MohamedIlzam`  
**Status:** Local preparation complete. **NOT yet ready for public release** until the maintainer completes the required licensing, asset-rights, and repository-settings actions listed in Sections 7–8.

---

## 1. Monorepo Restructuring Summary

The Next.js 15 frontend was cleanly relocated into `frontend/` using Git-aware moves (`git mv`) to preserve history without introducing Turborepo, Nx, or npm workspaces. No nested Git repositories were initialized.

### Final Repository Tree

```text
nikang/
  .github/
    ISSUE_TEMPLATE/
      bug_report.yml
      config.yml
      documentation.yml
      feature_request.yml
      translation.yml
    workflows/
      frontend-ci.yml
    CODEOWNERS
    PULL_REQUEST_TEMPLATE.md
    dependabot.yml
  .stitch/                    # Preserved design exports (pending maintainer review)
  backend/
    README.md                 # Reserved for Java 21 / Spring Boot / Spring Modulith
  docs/
    api/api-contracts.md
    architecture/
      business-rules.md
      database-design.md
      frontend-architecture.md
      module-boundaries.md
      system-design.md
    audit/
      phase-0-report.md
      phase-0.5-report.md
    contributing/
      issue-backlog.md
    legal/
      licensing-decision.md
    security/
      authentication-plan.md
    testing/
      test-strategy.md
    implementation-roadmap.md
  frontend/
    public/
      icons/
      images/
    src/
      __tests__/
      app/
      components/
      config/
      context/
      data/
      features/
      hooks/
      i18n/
      lib/
      mocks/
      services/
      types/
    .env.example
    eslint.config.mjs
    next.config.ts
    package-lock.json
    package.json
    postcss.config.mjs
    tailwind.config.ts
    tsconfig.json
    vitest.config.ts
  infrastructure/
    README.md                 # Reserved for Docker Compose, PostGIS, WSO2 IS, S3, deployment
  tests/
    README.md                 # Reserved for future cross-application E2E & perf tests
  .env.example                # Full-stack shared placeholders (no secrets)
  .gitignore
  CHANGELOG.md
  CODE_OF_CONDUCT.md
  CONTRIBUTING.md
  README.md
  ROADMAP.md
  SECURITY.md
```

### Files Moved & Config Updates
- **Tracked `git mv` moves:** `src/`, `public/`, `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs` → `frontend/`.
- **Untracked moves:** `eslint.config.mjs`, `vitest.config.ts` → `frontend/`.
- **Disposable root artifacts removed prior to move:** `node_modules/`, `.next/`, `tsconfig.tsbuildinfo`, `next-env.d.ts`.
- **Config updates:**
  - `frontend/eslint.config.mjs`: removed stale `docs/**` ignore (now at repo root) and added `coverage/**`.
  - Split `.env.example` into root full-stack placeholders and `frontend/.env.example` (`NEXT_PUBLIC_*` placeholders for **self-hosted WSO2 Identity Server**).
  - Updated `.github/workflows/frontend-ci.yml` (`working-directory: frontend`, `cache-dependency-path: frontend/package-lock.json`) and `.github/dependabot.yml` (`directory: "/frontend"`).
- **Dependencies reinstalled:** Clean `npm ci` inside `frontend/` installed 390 packages from the existing `frontend/package-lock.json` (`exit 0`). No new runtime or dev dependencies were added to the repository.
- **Deployment configuration note:** No `vercel.json` or `.vercel/` directory was found. When connecting a hosting provider (e.g., Vercel), set **Root Directory** to `frontend/`.

---

## 2. Phase 0 Verification & Before/After Validation Results

| Check | Phase 0 (Root) | Phase 0.5 Final (`frontend/`) |
| --- | --- | --- |
| `npm ci` | N/A | **PASS** (390 packages, exit `0`) |
| `npm run typecheck` | PASS (exit `0`) | **PASS** (exit `0`) |
| `npm run lint` | PASS (exit `0`, 2 font warnings) | **PASS** (exit `0`, 2 pre-existing `layout.tsx` Material Symbols warnings) |
| `npm test` | PASS (5 files, 22/22 tests) | **PASS** (5 files, **23/23 tests** in 404 ms) |
| `npm run build` | PASS (13/13 routes) | **PASS** (13/13 routes; transient `next/font/google` CDN flake observed once after move, passed cleanly on retry and final build) |
| Real-Chrome Playwright (`verify_nikang.mjs`) | NOT TESTED | **PASS (8/8 checks, `PAGE_ERRORS=0`, `CONSOLE_ERRORS=0`)** |

### Real-Chrome Playwright Flow Verification (`http://localhost:3000`)
Executed via isolated `playwright-core` (outside the repository, using local Chrome without modifying `frontend/package.json`):
1. Homepage load, static assets (`/icons/nikang.svg`, `/icons/icon-192x192.png`, `/manifest.webmanifest`, `/favicon.ico` all HTTP `200`), and search filtering (`"calculator"`) — **PASS**
2. Location (`Kandy`) & radius (`15 km`) filtering (excludes distant towns `Jaffna`, `Galle`) — **PASS**
3. Give Away PNG upload & reload persistence (`complete: true`, `naturalWidth: 2`) — **PASS**
4. Messaging synchronization (`DesktopMessagingWidget` + `/messages`) & reply persistence across reload — **PASS**
5. Theme switching (light → dark) & reload persistence — **PASS**
6. Trilingual switching (`EN` → `සිං` → `தமிழ்`) & reload persistence — **PASS**
7. Mobile viewport (`390×844`): zero horizontal overflow (`/` and `/give-away`), animated curved SVG bottom nav `<path>` `d` attribute updates across all 4 routes, separate round `+` link opens `/give-away` — **PASS**
8. Wanted Request & Offer modal validation (empty/whitespace rejected) + valid offer synced to `/activity` — **PASS**

---

## 3. Regressions & Gaps Discovered and Fixed

1. **Storage quota safety (`frontend/src/mocks/mockStore.ts`):** Added `lastPersistenceError` tracking (`QUOTA_EXCEEDED` / `STORAGE_UNAVAILABLE`), `getLastPersistenceError()`, and `clearPersistenceError()`. On `QuotaExceededError`, previously valid persisted `localStorage` JSON is preserved intact and never deleted/overwritten. Added a unit regression test in `frontend/src/__tests__/servicesAndPersistence.test.ts`.
2. **Large image upload compression (`frontend/src/app/give-away/page.tsx`):** Added client-side HTML5 Canvas downscaling (`max 1280px`, `image/jpeg` quality `0.82` for uploads > 350 KB, with safe raw Data URL fallback) to stay safely inside browser `localStorage` quotas.
3. **Theme/language immediate persistence race (`frontend/src/context/PreferencesContext.tsx`):** Caught by Playwright during rapid toggle-then-reload testing (`isDarkNow=true -> afterReload=false`). Fixed by persisting `nikang_preferences_v1` synchronously inside `toggleTheme` and `setLanguage` rather than waiting solely for the post-render `useEffect`. Re-verified in Chrome (`afterReload=true`).
4. **Outdated Asgardeo references:** Replaced remaining references in `SignInModal.tsx`, `env.ts`, `authService.ts`, `.env.example`, and architecture/security/roadmap docs with **self-hosted WSO2 Identity Server** (OAuth 2.0 / OIDC), with **WSO2 API Manager** noted strictly as an optional future integration.
5. **Personal filesystem path leak:** Scrubbed local absolute path references from `docs/audit/phase-0-report.md`. Automated scan across `frontend/src/`, `docs/`, `.github/`, `.env.example`, `frontend/.env.example`, and root markdown files returned **0 personal path matches** and **0 Asgardeo plan references** (only the historical changelog line noting the change).

---

## 4. Repository Hygiene & Asset Origin Audit

| Asset / Path | Source / Origin | Redistribution / Publication Status |
| --- | --- | --- |
| `frontend/public/images/books.png` | User-supplied image | **REQUIRES MAINTAINER REVIEW** — verify license/ownership before public release. |
| `frontend/public/images/hero_giveaway_box.jpg`, `hero_repairable_diy.jpg` | AI-generated during prior session | **REQUIRES MAINTAINER REVIEW** — verify redistribution terms / replace if desired. |
| `frontend/public/images/item_*.jpg` (8 files) | Synced from Stitch project `1132362154087030358` | **REQUIRES MAINTAINER REVIEW** — confirm redistribution rights or replace with CC0/original photography. |
| `.stitch/` directory (tracked) | Stitch design HTML/WEBP exports + `metadata.json` containing project ID and legacy brand name `"Saviya"` | **REQUIRES MAINTAINER REVIEW** — decide whether to keep publicly, sanitize `metadata.json`, or untrack before release (not deleted). |
| `frontend/public/icons/*`, `favicon.ico`, `icon.png`, `apple-icon.png` | Nikang brand icon package | **REQUIRES MAINTAINER REVIEW** — confirm ownership and trademark terms separate from code license. |
| Google Fonts (`Radio Canada Big`, `Plus Jakarta Sans`, `Spline Sans Mono`) | Google Fonts (SIL OFL-1.1) | Suitable for open-source usage. |
| `Material Symbols Outlined` | Google Fonts (Apache-2.0) | Suitable for open-source usage. |
| `frontend/src/components/ui/*` (6 files) | Adapted Magic UI primitives (MIT) | Compatible with MIT/Apache-2.0/AGPL-3.0; preserve attribution if required by chosen license. |
| Sample data (`frontend/src/data/mockData.ts`) | Synthetic Sri Lankan listings & placeholder town coordinates | Suitable for publication (no real personal data). |
| Existing Git commits (`80a4779`, `6094442`) | Contain author's university email (`it24610792@my.sliit.lk`) | **REQUIRES MAINTAINER REVIEW** — history was NOT rewritten; decide if acceptable before going public. |

`.gitignore` was expanded to block `.env` secrets (keeping placeholder examples), private keys/certificates, database backups/local DBs, build outputs (`.next/`, `out/`, `dist/`, `build/`, `target/`), `node_modules/`, IDE personal files, logs/tmp/cache, local uploads, and test coverage/Playwright artifacts.

---

## 5. Open-Source Documentation, CI & Contributor Backlog

- **Root OSS documentation:** `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` (Contributor Covenant v2.1), `SECURITY.md`, `ROADMAP.md`, `CHANGELOG.md`.
- **Licensing decision brief:** `docs/legal/licensing-decision.md` (compares MIT, Apache-2.0, and AGPL-3.0; **no `LICENSE` file created** pending maintainer decision).
- **GitHub configuration:** 5 structured issue templates under `.github/ISSUE_TEMPLATE/`, `.github/PULL_REQUEST_TEMPLATE.md` (includes screenshot & AI-assistance comprehension attestation), `.github/CODEOWNERS` (`@MohamedIlzam`), `.github/dependabot.yml`, and `.github/workflows/frontend-ci.yml` (minimal `contents: read` permissions, mock mode, zero production secrets, no auto-deploy).
- **Contributor backlog:** `docs/contributing/issue-backlog.md` with **20 concrete local issues** grouped across Good First (3), Intermediate (3), Advanced (2), Maintainer-Owned (6), Documentation (2), Localisation (2), Accessibility (1), and Testing (1). Not published to GitHub.

---

## 6. Outstanding Licensing & Publication Concerns

1. **Software license not yet selected:** Maintainer must choose MIT, Apache-2.0, or AGPL-3.0 and add the corresponding `LICENSE` file (plus trademark notice for Nikang branding if desired).
2. **Media & `.stitch/` assets:** Verify redistribution rights for `frontend/public/images/*`, brand icons, and `.stitch/` exports (which contain the Stitch project ID and legacy name `"Saviya"`).
3. **Commit history email:** Decide whether the author email in existing commits should remain in a public repo.
4. **Contact channels:** Add dedicated moderation/security contact emails or enable **GitHub Private Vulnerability Reporting** once public.
5. **npm audit notice:** `npm ci` reported 2 vulnerabilities (1 moderate, 1 high) in transitive packages; review separately before public release (do not run blind `npm audit fix --force`).
6. **Non-blocking quota warning:** In `give-away/page.tsx`, `imageError` is set right before `router.push(...)` if `QUOTA_EXCEEDED` occurs — tracked as backlog issue #6.
7. **Pre-existing ESLint warnings:** 2 warnings in `frontend/src/app/layout.tsx` for the external `Material Symbols Outlined` `<link>` — tracked as backlog issue #7.

---

## 7. Remaining Maintainer Actions Before Public Release

1. Review and select a license from `docs/legal/licensing-decision.md`, then add `LICENSE`.
2. Confirm redistribution rights for `frontend/public/images/*` and `frontend/public/icons/*` (or replace images with CC0/original photos).
3. Decide whether to keep, sanitize, or remove `.stitch/` before making the repo public.
4. Review existing Git commits for author email privacy preferences.
5. Commit the local Phase 0 + Phase 0.5 changes on `redesign/editorial-magic-ui` (ideally separating restructuring vs. docs/features when opening a PR).
6. Enable GitHub branch protection, required `Frontend CI` status check, and **Private Vulnerability Reporting** in repository settings (and add a security/moderation contact if desired).
7. When connecting Vercel/hosting, set **Root Directory** to `frontend/`.

---

## 8. Final Readiness Checklist

| Status | Item |
| --- | --- |
| `PASS` | Monorepo restructuring (`frontend/`, `backend/`, `infrastructure/`, `tests/`, `docs/`, `.github/`) via Git-aware moves |
| `PASS` | `npm ci`, `npm run typecheck`, `npm run lint`, `npm test` (23/23), `npm run build` (13/13 routes) inside `frontend/` |
| `PASS` | Real-Chrome Playwright verification (8/8 core flows, 0 page/console errors) |
| `PASS` | Quota-safe mock storage (`QuotaExceededError` preserves existing JSON + regression test) |
| `PASS` | Theme & language synchronous persistence fix verified across reload |
| `PASS` | Architecture docs aligned to self-hosted WSO2 IS, Flyway, Docker Compose, S3-compatible storage, optional WSO2 API Manager |
| `PASS` | Personal filesystem paths removed; zero active `Asgardeo` plans remaining |
| `PASS` | `.gitignore`, root OSS docs, GitHub templates, `CODEOWNERS`, Dependabot, Frontend CI, 20-issue backlog |
| `PASS` | Non-destructive Git handling (no push, merge, reset, history rewrite, or visibility change) |
| `DEFERRED` | Backend implementation, Flyway migrations, Docker Compose, self-hosted WSO2 IS setup (Phase 1) |
| `DEFERRED` | Native-speaker review of `// REVIEW_NATIVE` SI/TA strings (Backlog #17) |
| `DEFERRED` | Committed Playwright E2E suite in `tests/` (Backlog #20) and TanStack Query wiring (Backlog #8) |
| `NOT TESTED` | GitHub Actions workflow execution on GitHub servers (not pushed yet) |
| `REQUIRES MAINTAINER REVIEW` | Software license selection (`MIT` / `Apache-2.0` / `AGPL-3.0`) and `LICENSE` file creation |
| `REQUIRES MAINTAINER REVIEW` | Redistribution rights for `frontend/public/images/*`, brand icons, and `.stitch/` exports |
| `REQUIRES MAINTAINER REVIEW` | Existing Git commit email visibility & 2 transitive `npm ci` audit advisories |
| `REQUIRES MAINTAINER REVIEW` | Hosting Root Directory (`frontend/`), Private Vulnerability Reporting, and public repo visibility |
