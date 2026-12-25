# Security Development Guide

Concise guide to preventing secret leaks, running local/CI security checks, and managing credentials safely in Nikang.

## 1. Secret Management & Environment Variables

- Real local values live only in gitignored files (`infrastructure/.env`, `infrastructure/.env.local`, `frontend/.env.local`, `*.jks`, `*.crt`).
- Committed templates (`.env.example`, `frontend/.env.example`, `infrastructure/.env.example`) must contain **placeholder values only**.
- **`NEXT_PUBLIC_*` rule:** Never place passwords, client secrets, API keys, or private tokens in `NEXT_PUBLIC_*` variables — Next.js embeds them into public browser bundles.
- Never print secret values in terminal output, logs, PR descriptions, or comments.

## 2. Local Git Hooks (Pre-Commit & Pre-Push)

Install the repository's version-controlled hooks (preserves any existing custom `core.hooksPath` unless `-Force` / `--force` is passed):

- **Windows PowerShell 5.1+:**
  ```powershell
  .\scripts\security\install-hooks.ps1
  ```
- **Linux / macOS:**
  ```bash
  ./scripts/security/install-hooks.sh
  ```

What runs automatically:
- **`.githooks/pre-commit`:** Sensitive-file policy guard (`--mode=all`) + pinned Gitleaks `v8.30.1` on staged changes (`--redact`).
- **`.githooks/pre-push`:** Sensitive-file policy guard (`--mode=tracked`) + Gitleaks on all outgoing commit ranges (`remote_sha..local_sha`, catching intermediate commits even when the final tree is clean).

Do **not** bypass hooks with `--no-verify`.

### Manual & Full-History Scans

```bash
# Check tracked & staged files against sensitive-file policy
node scripts/security/check-sensitive-files.mjs --mode=all

# Install pinned Gitleaks v8.30.1 (SHA-256 verified, stored under ~/.nikang-tools/)
node scripts/security/run-gitleaks.mjs --install

# Scan full repository Git history (redacted)
node scripts/security/run-gitleaks.mjs --mode=history

# Run security safeguard regression tests (isolated temp repo, synthetic fixtures)
node --test scripts/security/test-safeguards.mjs
```

### Updating Pinned Gitleaks Version

1. Check the official release and `checksums.txt` at https://github.com/gitleaks/gitleaks/releases.
2. Update `GITLEAKS_VERSION` and all four platform SHA-256 hashes in `scripts/security/run-gitleaks.mjs`.
3. Run `node scripts/security/run-gitleaks.mjs --install` and `node --test scripts/security/test-safeguards.mjs`.

## 3. Handling False Positives

- Keep `.gitleaks.toml` based on `[extend] useDefault = true`.
- Never add broad exclusions for source code, docs, tests, or `.env.example` templates.
- If a genuine false positive occurs, add the narrowest possible path/rule/regex allowlist entry in `.gitleaks.toml` with a justification comment and maintainer review.

## 4. Credential Exposure Response

If a real API key, password, token, private key, or keystore is ever committed or pushed:

1. **Assume it is compromised immediately** — even if deleted in a later commit.
2. **Revoke and rotate** the credential at the provider / WSO2 IS / database right away.
3. Audit recent access logs for unauthorized use.
4. Remove the file/value via a clean follow-up commit (`git rm --cached <path>` if tracked).
5. **Do not automatically rewrite shared Git history.** Coordinate any history rewrite explicitly with the maintainer after rotation is complete.

## 5. GitHub Security Checks & CI

The [`Security`](../../.github/workflows/security.yml) workflow runs on **all** pull requests and pushes to `main` / `feat/**` (no path filters, minimal `contents: read`, actions pinned to immutable commit SHAs):

- **`Secret Scanning (Gitleaks)`:** Scans PR/push commit ranges (or full history on new branches/`workflow_dispatch`) with `--redact`.
- **`Sensitive File Policy & Safeguard Tests`:** Runs `check-sensitive-files.mjs --mode=tracked` and `node --test scripts/security/test-safeguards.mjs`.
- **`Dependency Vulnerability Scan (OSV-Scanner)`:** Runs pinned Google OSV-Scanner `v2.8.1` (`scripts/security/run-osv-scanner.mjs --scan`) across `frontend/package-lock.json`, `tests/package-lock.json`, and `backend/pom.xml` with strict exit codes. Uses only individual, time-boxed exceptions in `.osv-scanner.toml` (never blanket exclusions).
- **`GitHub Dependency Review`:** Runs native `actions/dependency-review-action` (`fail-on-severity: high`) on pull requests with **no silent fallback**. Fails loudly if GitHub Dependency Graph is disabled or API permissions fail.

Dependabot (`.github/dependabot.yml`) checks `npm` (`/frontend`, `/tests`), `maven` (`/backend`), `github-actions` (`/`), and `docker-compose` (`/infrastructure`) weekly.

### Tracked Dependency Advisories

- **`tests/`:** `0` vulnerabilities.
- **`frontend/`:** `4` advisories on bundled `postcss@8.4.31` inside `next@15.5.31` (`GHSA-6g55-p6wh-862q`, `GHSA-r28c-9q8g-f849`, `GHSA-fxqj-rqcc-2cmp`, `GHSA-qx2v-qp2m-jg93`). Temporarily time-boxed in `.osv-scanner.toml` until `2027-02-28`; remediation plan in [`docs/security/nextjs-16-migration-plan.md`](nextjs-16-migration-plan.md). Never run `npm audit fix --force`.
- **`backend/` (`backend/pom.xml`):** Unsuppressed OSV-Scanner baseline reported **142 advisories** against `spring-boot-starter-parent:3.4.5` (including critical/high advisories in `spring-webmvc`, `tomcat-embed-core`, `netty-handler`, `spring-security-*`, and `spring-boot-autoconfigure`). `OSV-Scanner` intentionally **fails loudly** until Spring Boot is upgraded (latest compatible lines: `3.4.13`, `3.5.16`, or `4.0.11`) in a dedicated upgrade PR.

## 6. Maintainer Verification Checklist (GitHub Settings)

Enable manually under **Repository → Settings**:

- **Code security & analysis:**
  - [x] Secret scanning & Push protection *(already enabled)*
  - [ ] Enable **Dependency graph** *(required by `Dependency Review` workflow job — currently returns `403 Forbidden` / SBOM `404`)*
  - [ ] Enable **Dependabot alerts** *(currently `404` / disabled)*
  - [ ] Enable **Dependabot security updates** *(currently `disabled`)*
  - [ ] Enable **CodeQL default setup** for **Java**, **JavaScript/TypeScript**, and **GitHub Actions** (do **not** also add a manual CodeQL workflow; currently `not-configured`)
  - [ ] Optional: Enable **Secret scanning non-provider patterns** and **validity checks** (currently `disabled`, if available on your plan)
- **Branches / Rulesets (`main`):**
  - Require pull requests before merging, block force pushes, and mark these status checks as required:
    - `Compile, Modulith & Integration Tests`
    - `Typecheck, Lint, Test & Build`
    - `Secret Scanning (Gitleaks)`
    - `Sensitive File Policy & Safeguard Tests`
    - `Dependency Review`
