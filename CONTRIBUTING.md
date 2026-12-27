# Contributing to Nikang

Thank you for helping build a free, community-driven sharing marketplace for Sri Lanka.

## Before You Start

1. Check [`ROADMAP.md`](ROADMAP.md) and [`docs/contributing/issue-backlog.md`](docs/contributing/issue-backlog.md) to find open work and confirm scope.
2. Read the concise engineering guides in [`docs/development/`](docs/development/) and [`docs/security/`](docs/security/):
   - [Git Workflow Guide](docs/development/git-workflow.md)
   - [CI/CD & Coverage Guide](docs/development/ci-cd.md)
   - [Code Review & CodeRabbit Guide](docs/development/code-review.md)
   - [Security Development Guide](docs/security/security-development-guide.md)
3. Install the local secret-prevention Git hooks (sensitive-file guard + pinned Gitleaks `v8.30.1`):
   - **Windows PowerShell:** `.\scripts\security\install-hooks.ps1`
   - **Linux / macOS:** `./scripts/security/install-hooks.sh`
4. Open or comment on an issue before starting large changes so we avoid duplicate effort.
5. Note that backend architecture, database schema, self-hosted WSO2 Identity Server setup, authentication/authorization, core reservation transactions, and production deployment are currently **maintainer-owned**.

## Fork-Based Workflow

1. Fork the repository and clone your fork locally.
2. Create a feature branch from the latest default branch using a clear prefix:
   - `feat/<short-topic>` — new user-facing capability
   - `fix/<short-topic>` — bug fix
   - `docs/<short-topic>` — documentation updates
   - `i18n/<short-topic>` — English, Sinhala, or Tamil translations
   - `a11y/<short-topic>` — accessibility improvements
   - `test/<short-topic>` — automated tests
   - `chore/<short-topic>` — tooling or maintenance
3. Make focused, minimal edits inside the relevant workspace directory (`frontend/`, `docs/`, etc.).
4. Run all required checks in `frontend/` before pushing:
   ```bash
   cd frontend
   npm run typecheck
   npm run lint
   npm test
   npm run test:coverage
   npm run build
   ```
5. Open a Pull Request filling out `.github/PULL_REQUEST_TEMPLATE.md`.

## Commit Conventions

Use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat(frontend): add keyboard navigation to CategoryStrip`
- `fix(mock-store): preserve persisted state on quota exceeded`
- `i18n(si): refine urgent pickup labels`
- `docs: clarify WSO2 Identity Server redirect flow`
- `test(validation): cover max image count boundary`

Keep commits scoped so reviewers can follow your intent easily.

## Coding Standards

- **TypeScript:** Keep `strict: true` clean. Avoid `any`, unsafe assertions, and dead code.
- **React & Next.js:** Keep route files focused on composition. Prefer focused context hooks (`usePreferences`, `useAuth`, `useSearchUi`, `useMarketplaceData`) and put reusable business logic in `frontend/src/lib/`.
- **Styling:** Reuse existing Nikang Tailwind theme tokens (`light-*` / `dark-*`) and preserve both light mode and OLED dark mode.
- **Dependencies:** Do not add new packages without justifying why existing utilities cannot solve the problem.
- **Honesty:** Do not fabricate metrics, user counts, backend integrations, or passing test claims.

## Pull Request Expectations

- **Small and focused:** Avoid unrelated refactoring, mass formatting diffs, or meaningless documentation edits.
- **UI screenshots required:** For any visual or layout change, attach before/after screenshots covering **light mode**, **dark mode**, **desktop**, and **mobile (`390px`)**.
- **Accessibility:** Provide semantic HTML, keyboard focus visibility, Escape handling on dialogs, accessible labels, and touch targets (`>= 44px` on mobile). Respect `prefers-reduced-motion`.
- **Trilingual readiness:** Do not hardcode new user-facing copy where `frontend/src/i18n/translations.ts` applies. Verify layout resilience with longer Sinhala and Tamil strings.

## Translation Contributions

Interface translations live in `frontend/src/i18n/translations.ts` (`en`, `si`, `ta`).

- Entries marked `// REVIEW_NATIVE` were drafted during refactoring and especially benefit from native Sinhala and Tamil review.
- Keep all translation keys identical across `en`, `si`, and `ta` (`npm test` verifies key parity).
- Never use translated display text as database identifiers or filter keys.

## Responsible AI-Assisted Contribution Policy

You may use AI coding tools to help explore, draft, or debug code, **provided that**:

1. **You understand and can explain every line you submit.** If a reviewer asks why a change works or why an alternative was rejected, you must be able to answer directly.
2. **You verify every claim locally.** Never submit untested generated code or unverified documentation.
3. **No bulk or low-effort submissions.** Large unreviewed AI-generated pull requests, speculative abstractions, unnecessary dependencies, and cosmetic churn will be closed without review.
4. **Disclose material AI assistance** in the pull request template.
