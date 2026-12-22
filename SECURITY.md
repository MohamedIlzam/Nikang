# Security Policy

## Project Status

Nikang is currently in **pre-release development**. Only the Next.js frontend exists in `frontend/` using mock local persistence (`NEXT_PUBLIC_DATA_MODE=mock`). The Java Spring Boot backend, database, and self-hosted WSO2 Identity Server are planned for Phase 1.

There is **no public production deployment** accepting real user accounts or personal data from this repository at this time.

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues, discussions, or pull requests.

When this repository is made public:

1. Use **GitHub Private Vulnerability Reporting** under the repository's **Security** tab (recommended maintainer setup prior to public release).
2. Include as much detail as possible:
   - Affected path or component (e.g., `frontend/src/services/authService.ts`)
   - Steps to reproduce or proof of concept
   - Potential impact
   - Suggested remediation (if known)

A dedicated security contact address may also be added by the maintainer prior to public launch.

## Response Expectations

As a community open-source project operated on volunteer time, initial acknowledgment is best-effort (target: within 7 days once public). Critical issues affecting authentication, authorization, or private user data exposure will be prioritized ahead of feature work.

## Supported Versions

Only the latest commit on the default branch is actively maintained during pre-release.

## Out of Scope (Pre-Release Mock Mode)

- Simulated client-side demo profile switching in `NEXT_PUBLIC_APP_ENV=development` (automatically disabled when `NEXT_PUBLIC_APP_ENV=production`).
- Client-modifiable `localStorage` data inside `nikang_mock_store_v1` (mock store is strictly for local preview; production authorization will be enforced server-side).
- Synthetic sample listings and placeholder town coordinates in `frontend/src/data/mockData.ts`.

## Security Practices for Contributors

- Never commit `.env.local`, API keys, OIDC client secrets, private keys, certificates, or database dumps.
- Never place confidential credentials in `NEXT_PUBLIC_*` environment variables.
- Review [`docs/security/authentication-plan.md`](docs/security/authentication-plan.md) before proposing auth-related changes.
