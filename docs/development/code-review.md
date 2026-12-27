# Code Review & CodeRabbit Guide

## Reviewer Responsibilities

When reviewing a pull request, prioritize correctness and maintainability over personal style preferences:

1. **Scope & simplicity:** Confirm the PR solves the stated issue cleanly without unrelated churn, speculative abstractions, or unnecessary dependencies.
2. **Domain & security invariants:**
   - Strictly zero money (no selling, fees, bidding, or barter).
   - Demo authentication stays disabled in production (`isDemoAuthAllowed()` returns `false`).
   - Private handover details stay separated from public location metadata.
   - Upcoming backend PRs enforce ownership, participant scoping, Flyway migration safety, Spring Modulith boundaries, and single-active reservation transactions.
3. **UI & localization quality:** Verify light mode, OLED dark mode, mobile responsiveness (`320px–390px`), accessibility (keyboard navigation, ARIA, focus traps, touch targets), and `en`/`si`/`ta` translation parity.
4. **Testing evidence:** Check that meaningful unit/regression tests accompany logic fixes and that all CI checks pass.

## AI-Assisted Contributions

Contributors may use AI tools as long as they **understand and can explain every line submitted**, disclose material AI assistance in the PR template, and verify all tests locally. Bulk unreviewed AI-generated PRs will be closed without review.

## CodeRabbit Configuration (`.coderabbit.yaml`)

Nikang includes a root [`.coderabbit.yaml`](../../.coderabbit.yaml) aligned to CodeRabbit's official v2 schema (`https://coderabbit.ai/integrations/schema.v2.json`):

- Profile: `chill` with high-level summary enabled and poems/noise disabled.
- Auto-review enabled on non-draft PRs targeting `main`.
- Excludes binary assets, lockfiles, generated build/coverage artifacts, and `.stitch/`.
- Path-specific instructions cover:
  - `frontend/src/**/*.{ts,tsx}` — strict TypeScript, React/Next.js boundaries, re-render hygiene, accessibility, responsive dark/light tokens, SOLID.
  - `frontend/src/i18n/**` — trilingual key parity and mobile overflow caution.
  - `frontend/src/__tests__/**` — deterministic edge-case tests.
  - `backend/**` — Java 21, Spring Boot, Spring Modulith boundaries, PostGIS/Flyway safety, transaction consistency, REST contracts.
  - `infrastructure/**` — Docker hardening, secret hygiene.
  - `.github/**` — minimal permissions, safe `pull_request_target` usage.

### Manual Activation Steps (Maintainer Action Required)

Adding `.coderabbit.yaml` **does not** activate CodeRabbit automatically. To enable it:

1. Sign in at [https://coderabbit.ai](https://coderabbit.ai) with your GitHub account.
2. Install the **CodeRabbit GitHub App** on `MohamedIlzam/Nikang` (grant access only to the repositories you choose).
3. Confirm it detects `.coderabbit.yaml` automatically on the next pull request targeting `main`.
4. Review pricing/open-source plan terms before enabling any paid features.
