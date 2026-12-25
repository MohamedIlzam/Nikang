param(
    [switch]$WithIdentity,
    [int]$BackendPort = $(if ($env:SERVER_PORT) { [int]$env:SERVER_PORT } else { 8080 }),
    [int]$FrontendPort = 3000
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$InfraDir = Join-Path $RepoRoot "infrastructure"
$EnvFile = Join-Path $InfraDir ".env"

function Get-DotEnvValue {
    param([string]$Path, [string]$Key, [string]$Default)
    if (Test-Path $Path) {
        foreach ($line in Get-Content $Path) {
            if ($line -match "^\s*#") { continue }
            if ($line -match "^\s*$([regex]::Escape($Key))\s*=\s*(.+?)\s*$") {
                return $matches[1].Trim('"').Trim("'")
            }
        }
    }
    return $Default
}

if (-not (Test-Path $EnvFile)) {
    Copy-Item (Join-Path $InfraDir ".env.example") $EnvFile
    Write-Host "Created infrastructure/.env from .env.example"
}

$PgPort = Get-DotEnvValue -Path $EnvFile -Key "POSTGRES_PORT" -Default "5432"
$PgDb = Get-DotEnvValue -Path $EnvFile -Key "POSTGRES_DB" -Default "nikang"
$MinioApiPort = Get-DotEnvValue -Path $EnvFile -Key "MINIO_API_PORT" -Default "9000"
$MinioConsolePort = Get-DotEnvValue -Path $EnvFile -Key "MINIO_CONSOLE_PORT" -Default "9001"
$Wso2Port = Get-DotEnvValue -Path $EnvFile -Key "WSO2_IS_PORT" -Default "9443"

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
Write-Host "  PostgreSQL + PostGIS : localhost:$PgPort (db: $PgDb)"
Write-Host "  MinIO S3 API         : http://localhost:$MinioApiPort"
Write-Host "  MinIO Console        : http://localhost:$MinioConsolePort"
if ($WithIdentity) {
    Write-Host "  WSO2 Identity Server : https://localhost:$Wso2Port"
}
Write-Host ""
Write-Host "Next:"
Write-Host "  Backend  : cd backend; `$env:SPRING_PROFILES_ACTIVE='local'; `$env:SERVER_PORT='$BackendPort'; `$env:DATABASE_URL='jdbc:postgresql://localhost:$PgPort/$PgDb'; .\mvnw.cmd spring-boot:run"
Write-Host "  Frontend : cd frontend; `$env:NEXT_PUBLIC_DATA_MODE='api'; `$env:NEXT_PUBLIC_API_BASE_URL='http://localhost:$BackendPort/api/v1'; npm run dev -- -p $FrontendPort"
