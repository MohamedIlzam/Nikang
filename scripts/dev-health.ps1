$ErrorActionPreference = "Continue"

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

$pg = docker exec nikang-postgres pg_isready -U nikang -d nikang 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "[UP]   PostgreSQL + PostGIS (localhost:5432)" -ForegroundColor Green
} else {
    Write-Host "[DOWN] PostgreSQL + PostGIS (localhost:5432)" -ForegroundColor Yellow
}

Check-Url -Name "MinIO S3 API" -Url "http://localhost:9000/minio/health/live"
Check-Url -Name "WSO2 Identity Server" -Url "https://localhost:9443/api/health-check/v1.0/health" -SkipCert
Check-Url -Name "Spring Boot Backend" -Url "http://localhost:8080/actuator/health"
Check-Url -Name "Next.js Frontend" -Url "http://localhost:3000"
