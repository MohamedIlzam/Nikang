param(
    [switch]$WithIdentity
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$InfraDir = Join-Path $RepoRoot "infrastructure"

if (-not (Test-Path (Join-Path $InfraDir ".env"))) {
    Copy-Item (Join-Path $InfraDir ".env.example") (Join-Path $InfraDir ".env")
    Write-Host "Created infrastructure/.env from .env.example"
}

Push-Location $InfraDir
try {
    if ($WithIdentity) {
        docker compose --profile identity up -d
    } else {
        docker compose up -d
    }
    docker compose --profile identity ps
} finally {
    Pop-Location
}

Write-Host ""
Write-Host "Services:"
Write-Host "  PostgreSQL + PostGIS : localhost:5432 (db: nikang)"
Write-Host "  MinIO S3 API         : http://localhost:9000"
Write-Host "  MinIO Console        : http://localhost:9001"
if ($WithIdentity) {
    Write-Host "  WSO2 Identity Server : https://localhost:9443"
}
Write-Host ""
Write-Host "Next:"
Write-Host "  Backend  : cd backend; `$env:SPRING_PROFILES_ACTIVE='local'; .\mvnw.cmd spring-boot:run"
Write-Host "  Frontend : cd frontend; `$env:NEXT_PUBLIC_DATA_MODE='api'; npm run dev"
