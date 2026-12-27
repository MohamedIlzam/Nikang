# Next.js 16 Migration Plan (PostCSS / Next.js Advisory Remediation)

**Status:** Planned (separate PR — do **not** run `npm audit fix --force` on PR #1).

## 1. Why a Major Migration Is Required

- Current version: `next@15.5.31` (latest published `15.x` release as of 2026-12-26).
- `next@15.5.31` bundles `postcss@8.4.31` internally under `node_modules/next/node_modules/postcss`.
- No non-breaking `15.x` patch exists that updates bundled `postcss` to `>= 8.5.23`.
- Resolving these advisories requires upgrading to **`next@16.5.3`** (major version bump).

## 2. Individually Tracked Temporary Exceptions (`.osv-scanner.toml`)

All four exceptions are individually listed in `.osv-scanner.toml` with `ignoreUntil = 2027-02-28`:

| Advisory ID | CVSS | Affected Package | Fixed In | Mitigation / Notes |
| --- | --- | --- | --- | --- |
| `GHSA-6g55-p6wh-862q` | 7.5 (High) | `postcss@8.4.31` (bundled in `next@15.5.31`) | `8.5.12` / `next@16.5.3` | Build-time CSS processor; no untrusted CSS input compiled at runtime |
| `GHSA-r28c-9q8g-f849` | 7.5 (High) | `postcss@8.4.31` (bundled in `next@15.5.31`) | `8.5.18` / `next@16.5.3` | Path traversal in previous source map loading; build-time only |
| `GHSA-fxqj-rqcc-2cmp` | 6.3 (Medium) | `postcss@8.4.31` (bundled in `next@15.5.31`) | `8.5.23` / `next@16.5.3` | Follow-up source map disclosure fix; build-time only |
| `GHSA-qx2v-qp2m-jg93` | 6.1 (Medium) | `postcss@8.4.31` (bundled in `next@15.5.31`) | `8.5.10` / `next@16.5.3` | Unescaped `</style>` in CSS stringify; build-time only |

*(No `backend/pom.xml` advisories are suppressed in `.osv-scanner.toml`.)*

## 3. Compatibility Checks & Migration Steps

1. Create branch `chore/upgrade-next-16` from `main` after PR #1 merges.
2. Upgrade `next@16.5.3` and `eslint-config-next@16.5.3` together (verify compatibility with `react@19.0.0`, `react-dom@19.0.0`, `motion@15.x`, and `tailwindcss@3.4.17`).
3. Replace deprecated `next lint` script with the ESLint CLI (`npx @next/codemod@canary next-lint-to-eslint-cli .`).
4. Audit App Router dynamic routes and request APIs (`frontend/src/app/items/[id]/page.tsx`, `layout.tsx`, `manifest.webmanifest`) for Next.js 16 async params/headers conventions.
5. Check `frontend/next.config.ts` and `frontend/postcss.config.mjs` for deprecated options.
6. Remove all four `GHSA-*` entries from `.osv-scanner.toml`.

## 4. Required Regression Verification

- `cd frontend && npm ci && npm run typecheck && npm run lint && npm test && npm run test:coverage && npm run build`
- `node scripts/security/run-osv-scanner.mjs --scan` (must pass with **0** Next.js/PostCSS exceptions)
- `cd frontend && npm audit --omit=dev` (must report **0** high/critical advisories)
- Live Playwright suites (`responsive.spec.ts`, `marketplace-journey.spec.ts`, `regressions.spec.ts`) covering light/dark modes, `en`/`si`/`ta` switching, `360px`–`1920px` viewports, uploads, reservations, and SSE chat.
