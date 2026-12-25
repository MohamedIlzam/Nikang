param(
    [int]$BackendPort = $(if ($env:SERVER_PORT) { [int]$env:SERVER_PORT } else { 8080 }),
    [int]$FrontendPort = 3000
)

$ErrorActionPreference = "Continue"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$EnvFile = Join-Path $RepoRoot "infrastructure\.env"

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

$PgPort = Get-DotEnvValue -Path $EnvFile -Key "POSTGRES_PORT" -Default "5432"
$PgUser = Get-DotEnvValue -Path $EnvFile -Key "POSTGRES_USER" -Default "nikang"
$PgDb = Get-DotEnvValue -Path $EnvFile -Key "POSTGRES_DB" -Default "nikang"
$MinioApiPort = Get-DotEnvValue -Path $EnvFile -Key "MINIO_API_PORT" -Default "9000"
$Wso2Port = Get-DotEnvValue -Path $EnvFile -Key "WSO2_IS_PORT" -Default "9443"

function Check-Url {
    param([string]$Name, [string]$Url, [switch]$SkipCert)
    try {
        if ($SkipCert) {
            $code = curl.exe -sk -o NUL -w "%{http_code}" --max-time 4 $Url
        } else {
            $code = curl.exe -s -o NUL -w "%{http_code}" --max-time 4 $Url
        }
        if ($code -ge 200 -and $code -lt 400) {
            Write-Host "[UP]   $Name ($Url) -> HTTP $code" -ForegroundColor Green
        } else {
            Write-Host "[DOWN] $Name ($Url) -> HTTP $code" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "[DOWN] $Name ($Url) -> unreachable" -ForegroundColor Red
    }
}

Write-Host "Nikang Local Service Health"
Write-Host "---------------------------"

$null = docker exec nikang-postgres pg_isready -U $PgUser -d $PgDb 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "[UP]   PostgreSQL + PostGIS (localhost:$PgPort)" -ForegroundColor Green
} else {
    Write-Host "[DOWN] PostgreSQL + PostGIS (localhost:$PgPort)" -ForegroundColor Yellow
}

Check-Url -Name "MinIO S3 API" -Url "http://localhost:$MinioApiPort/minio/health/live"
Check-Url -Name "WSO2 Identity Server" -Url "https://localhost:$Wso2Port/api/health-check/v1.0/health" -SkipCert
Check-Url -Name "Spring Boot Backend" -Url "http://localhost:$BackendPort/actuator/health"
Check-Url -Name "Next.js Frontend" -Url "http://localhost:$FrontendPort"
