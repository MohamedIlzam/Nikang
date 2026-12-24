# Nikang Local Infrastructure

Docker Compose definitions for local development services supporting the Spring Boot backend.

> **Security note:** Default values inside `docker-compose.yml` and `.env.example` are **local-development-only placeholders**. Never reuse them in staging or production.

## Services

| Service | Image | Default Port(s) | Profile | Purpose |
| --- | --- | --- | --- | --- |
| `postgres` | `postgis/postgis:16-3.4-alpine` | `5432` | default | PostgreSQL 16 + PostGIS 3.4 spatial database |
| `minio` | `minio/minio:RELEASE.2025-02-28T09-55-16Z` | `9000` (API), `9001` (Console) | default | S3-compatible object storage for listing photos |
| `minio-init` | `minio/mc:RELEASE.2025-02-21T16-00-46Z` | — | default | Idempotently creates the `nikang-media` bucket |
| `wso2is` | `wso2/wso2is:7.0.0` | `9443` (HTTPS) | `identity` | Self-hosted WSO2 Identity Server (OAuth 2.0 / OIDC) |

## Quick Start

### Windows PowerShell

```powershell
cd infrastructure
Copy-Item .env.example .env

# Start PostgreSQL/PostGIS and MinIO (lightweight default)
docker compose up -d

# Include self-hosted WSO2 Identity Server (heavier, ~2 GB RAM)
docker compose --profile identity up -d

# Check container health
docker compose ps

# Follow logs
docker compose logs -f postgres

# Stop services (keeps persistent volumes)
docker compose down

# Stop and delete all local dev data volumes
docker compose down -v
```

### Linux / macOS (Bash)

```bash
cd infrastructure
cp .env.example .env
docker compose up -d
# With WSO2 Identity Server:
docker compose --profile identity up -d
docker compose ps
docker compose down
```

## Optional Future Integrations

- **WSO2 API Manager** may be evaluated later as an optional API gateway without changing core backend modules.
