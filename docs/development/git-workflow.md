# Git Workflow Guide

Nikang uses a lightweight **GitHub Flow** adapted to our monorepo (`frontend/`, `backend/`, `infrastructure/`, `tests/`, `docs/`).

## Branch Model

- **`main`** — Default branch. Always kept releasable and protected from direct pushes (recommended branch protection settings below).
- **Short-lived feature branches** — Created from the latest `main` (or an approved active base branch) using clear prefixes:
  - `feat/<topic>` — new user-facing capability
  - `fix/<topic>` — bug fix
  - `ci/<topic>` — GitHub Actions, Dependabot, labelling, automation
  - `docs/<topic>` — documentation updates
  - `i18n/<topic>` — English, Sinhala, or Tamil localization
  - `a11y/<topic>` — accessibility improvements
  - `test/<topic>` — automated tests and coverage
  - `chore/<topic>` — tooling, maintenance, or hygiene
- **Current reserved branch:** `feat/backend-foundation` is reserved for Phase 1 Spring Boot backend development.

## Conventional Commits

Every commit follows `<type>(<optional-scope>): <short imperative summary>`:

- `feat(frontend): add copy-link button to listing details`
- `fix(mock-store): preserve persisted JSON on quota error`
- `ci(frontend): remove path filter from pull_request trigger`
- `test(frontend): enable Vitest coverage reporting`
- `docs(contributing): document Git and review workflows`

## Pull Request Lifecycle

1. Create a focused branch and make minimal, reviewable commits.
2. Run all relevant local checks (see [`ci-cd.md`](ci-cd.md)).
3. Push the branch with upstream tracking: `git push -u origin <branch>`.
4. Open a Pull Request targeting `main` using `.github/PULL_REQUEST_TEMPLATE.md`.
5. Wait for **Frontend CI** (`Typecheck, Lint, Test & Build`), **PR Labeler**, and reviewer feedback (human + optional CodeRabbit).
6. Address comments with meaningful follow-up commits (no force pushing over shared review history).
7. Squash or merge into `main` once approved and checks are green, then delete the merged feature branch.

## Updating `feat/backend-foundation` After the Initial PR Merges

Once the consolidated `ci/repository-automation` pull request is merged into `main`:

```bash
git checkout main
git pull origin main
git checkout feat/backend-foundation
git rebase main
```

If `feat/backend-foundation` still has zero unique commits, `git rebase main` (or `git merge --ff-only main`) fast-forwards it cleanly onto `main` with all frontend, monorepo, OSS, and CI files included.

## Recommended GitHub Branch Protection (`main`)

Enable in **Settings → Branches → Branch protection rules** for `main`:

- Require a pull request before merging (at least 1 approval once co-maintainers join).
- Require status checks to pass before merging: **`Typecheck, Lint, Test & Build`**.
- Require branches to be up to date before merging.
- Dismiss stale pull request approvals when new commits are pushed.
- Block force pushes and branch deletions on `main`.
