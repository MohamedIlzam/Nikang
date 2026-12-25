# Security Policy

## Project Status

Nikang is in **active pre-release development** (full-stack Next.js frontend in `frontend/`, Spring Boot + Spring Modulith backend in `backend/`, Docker local infrastructure in `infrastructure/`, and Playwright E2E tests in `tests/`).

There is **no public production deployment** accepting real user accounts or personal data from this repository at this time.

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues, discussions, or pull requests.

1. Use **GitHub Private Vulnerability Reporting** under the repository's **Security** tab (recommended maintainer setup prior to public launch).
2. Include as much detail as possible:
   - Affected path or component (e.g., `backend/src/main/java/lk/nikang/media/MediaService.java`)
   - Steps to reproduce or proof of concept
   - Potential impact
   - Suggested remediation (if known)

## Response Expectations

As a community open-source project operated on volunteer time, initial acknowledgment is best-effort (target: within 7 days). Critical issues affecting authentication, authorization, secret exposure, or private user data are prioritized ahead of feature work.

## Supported Versions

Only the latest commit on the default branch (`main`) and active pre-release integration branch are maintained.

## Out of Scope (Pre-Release Local Modes)

- Simulated client-side demo profile switching in `NEXT_PUBLIC_APP_ENV=development` (automatically disabled when `NEXT_PUBLIC_APP_ENV=production`).
- Client-modifiable `localStorage` data inside `nikang_mock_store_v1` (mock mode is strictly for local preview; production authorization is enforced server-side).
- Synthetic sample listings and placeholder town coordinates in `frontend/src/data/mockData.ts` and `R__dev_seed_data.sql`.

## Secret Prevention & Incident Response

- **Never commit** `.env`, `.env.local`, API keys, OIDC client secrets, private keys, keystores (`.jks`, `.p12`), certificates (`.crt`, `.pem`), DB dumps, or browser auth state.
- **Never place private secrets in `NEXT_PUBLIC_*` variables** — Next.js exposes them to the browser.
- **Local & CI safeguards:** Install the repository Git hooks (`scripts/security/install-hooks.ps1` or `install-hooks.sh`) which run our sensitive-file guard and pinned Gitleaks (`v8.30.1`) with redacted output.
- **If a credential is accidentally committed or pushed:** Assume it is compromised. **Revoke and rotate it immediately** even if removed in a later commit. Do **not** automatically rewrite shared Git history without explicit maintainer coordination.
- See [`docs/security/security-development-guide.md`](docs/security/security-development-guide.md) and [`docs/security/authentication-plan.md`](docs/security/authentication-plan.md) for full details.
