$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$InfraDir = Join-Path $RepoRoot "infrastructure"

Push-Location $InfraDir
try {
    # Preserves named volumes (nikang_pgdata, nikang_minio_data, nikang_wso2is_data).
    docker compose --profile identity down
} finally {
    Pop-Location
}

Write-Host "Stopped local Nikang containers. Persistent volumes were preserved."
