param(
    [switch]$Force,
    [switch]$SkipInstall
)

$ErrorActionPreference = "Stop"
$RepoRoot = (git rev-parse --show-toplevel).Trim()
$CurrentHooksPath = (git config --get core.hooksPath 2>$null)

if ($CurrentHooksPath -and $CurrentHooksPath -ne ".githooks" -and -not $Force) {
    Write-Host "WARNING: core.hooksPath is already set to '$CurrentHooksPath'." -ForegroundColor Yellow
    Write-Host "Refusing to overwrite it automatically. Re-run with -Force to switch to .githooks." -ForegroundColor Yellow
    exit 1
}

if (-not $SkipInstall) {
    Write-Host "Ensuring pinned Gitleaks binary is installed..."
    node (Join-Path $RepoRoot "scripts\security\run-gitleaks.mjs") --install
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

git config --local core.hooksPath .githooks
Write-Host "Configured git core.hooksPath=.githooks (local repo config)." -ForegroundColor Green
Write-Host "Hooks active: .githooks/pre-commit, .githooks/pre-push"
