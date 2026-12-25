# Nikang End-to-End & Responsive Tests

Playwright suite verifying Nikang's full-stack user journeys and responsive layouts across desktop, tablet, and mobile viewports.

Uses your locally installed Google Chrome (`channel: "chrome"`) by default to avoid downloading duplicate browser binaries.

## Setup

```powershell
cd tests
$env:PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1"
npm install
```

## Commands

```powershell
# Responsive overflow, theme toggle & trilingual switcher checks (no login needed)
npm run test:responsive

# Two-user real marketplace journey (requires live PostGIS + MinIO + WSO2 IS + backend + frontend)
$env:E2E_USER_A_EMAIL = "usera@nikang.local"
$env:E2E_USER_A_PASSWORD = "<your-local-test-password>"
$env:E2E_USER_B_EMAIL = "userb@nikang.local"
$env:E2E_USER_B_PASSWORD = "<your-local-test-password>"
npm run test:journey
```

## Notes

- Test PNG fixtures live under `tests/fixtures/` (`photo-1.png`, `photo-2.png`).
- Reports (`playwright-report/`, `test-results/`) are gitignored.
- Never commit local test passwords or `.env.local` files.
