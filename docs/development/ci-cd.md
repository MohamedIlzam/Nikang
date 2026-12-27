# CI/CD & Dependency Automation Guide

All automated checks run cleanly on **public GitHub Actions** without production secrets, cloud credentials, or automatic deployment.

## Frontend CI (`.github/workflows/frontend-ci.yml`)

- **Triggers:**
  - `pull_request` targeting `main` (no workflow-level `paths:` filter so required status checks are never permanently stuck pending on docs/CI-only PRs)
  - `push` to `main` and `ci/repository-automation`
  - `workflow_dispatch` (manual trigger)
- **Environment:** Node.js `22` LTS, `working-directory: frontend`, npm cache keyed on `frontend/package-lock.json`, `NEXT_PUBLIC_DATA_MODE=mock`, `NEXT_TELEMETRY_DISABLED=1`.
- **Permissions:** `contents: read` (minimal).
- **Concurrency:** Cancels superseded runs on the same PR/branch.
- **Timeout:** `15` minutes.
- **Checks executed:**
  1. `npm ci`
  2. `npm run typecheck`
  3. `npm run lint`
  4. `npm test`
  5. `npm run build`

No production deployment is automated in CI. When hosting the frontend separately (e.g., Vercel), configure **Root Directory** as `frontend/`.

## Local Test Coverage (`frontend/`)

Vitest uses `@vitest/coverage-v8` for local coverage reporting (no arbitrary percentage thresholds enforced):

```bash
cd frontend
npm run test:coverage
```

Outputs are generated under `frontend/coverage/` (terminal summary, HTML report, and `lcov.info`), which is ignored by `.gitignore`.

### Optional Future Codecov Integration

Once Phase 1 backend tests and sustained contributor PRs are active, Codecov can be added cleanly by:
1. Connecting `MohamedIlzam/Nikang` on Codecov (no repo secrets required for public uploads via OIDC/action tokenless mode when supported, or using `CODECOV_TOKEN`).
2. Running `npm run test:coverage` in `frontend-ci.yml` and uploading `frontend/coverage/lcov.info`.

## Dependabot (`.github/dependabot.yml`)

- **Active:** Weekly Monday updates for `npm` (`/frontend`, minor/patch grouped, max 5 open PRs) and `github-actions` (`/`, minor/patch grouped, max 3 open PRs).
- **Auto-merge:** Disabled. All dependency PRs go through normal CI and maintainer review.
- **Phase 1 Maven readiness:** A commented `maven` block for `/backend` is included in `.github/dependabot.yml` and should be uncommented once `backend/pom.xml` is created.

## Automatic PR Labelling (`.github/workflows/labeler.yml` + `.github/labeler.yml`)

Uses `actions/labeler@v5` with `pull_request_target` **without checking out or executing contributor code**, and minimal permissions (`contents: read`, `pull-requests: write`).

### Repository Labels to Create Manually in GitHub

Ensure these **8 labels** exist in **Issues → Labels** so every rule applies cleanly:

| Label | Mapped Paths |
| --- | --- |
| `frontend` | `frontend/**` |
| `backend` | `backend/**` |
| `infrastructure` | `infrastructure/**`, `**/Dockerfile*`, `**/docker-compose*.yml`, `**/docker-compose*.yaml` |
| `documentation` | `docs/**`, `**/*.md` |
| `ci/cd` | `.github/**`, `.coderabbit.yaml` |
| `testing` | `tests/**`, `frontend/src/__tests__/**`, `frontend/vitest.config.*` |
| `translation` | `frontend/src/i18n/**` |
| `dependencies` | `frontend/package.json`, `frontend/package-lock.json`, `backend/pom.xml` |
