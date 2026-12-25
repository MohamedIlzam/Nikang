# Nikang — AI Coding Agent Guidelines

These rules apply to all AI coding agents operating in this repository.

## Security & Secret Prevention (Non-Negotiable)

- **Never commit real credentials**, API keys, OAuth/OIDC client secrets, passwords, private keys, keystores, or populated `.env*` files.
- **Never print secret values** in terminal output, logs, pull request descriptions, or review comments.
- **Never bypass required checks** (do not use `git commit --no-verify`, `git push --no-verify`, or disable Gitleaks / sensitive-file guards to make a commit succeed).
- **Run safeguards before pushing:**
  - `node scripts/security/check-sensitive-files.mjs --mode=all`
  - `node scripts/security/run-gitleaks.mjs --mode=staged` (and `--mode=range` for outgoing commits)
- **Use placeholder-only configuration templates** (`.env.example`, `frontend/.env.example`, `infrastructure/.env.example`).
- **Never place private secrets in `NEXT_PUBLIC_*` variables** — Next.js inlines them into browser bundles.
- **If a credential is accidentally exposed**, stop immediately and alert the maintainer to revoke and rotate it. Never automatically rewrite shared Git history.

## Engineering & Domain Invariants

- Nikang is **100% free**: never add prices, payments, bidding, deposits, barter, or checkout logic.
- Follow Spring Modulith boundaries (`docs/architecture/module-boundaries.md`); never inject another module's repository directly.
- Read `docs/architecture/business-invariants.md` and `docs/architecture/state-transitions.md` before changing listings, reservations, media, or messaging.
- Preserve trilingual key parity (`en`, `si`, `ta`), light/dark tokens, and Windows PowerShell 5.1 compatibility in `scripts/*.ps1`.
- Never merge PRs, push directly to `main`, or force-push without explicit maintainer instruction.
