# Nikang Local Infrastructure

Docker Compose definitions for local development services supporting the Spring Boot backend.

> **Security note:** Default values inside `docker-compose.yml` and `.env.example` are **local-development-only placeholders**. Never reuse them in staging or production.

## Services

| Service | Image | Default Port(s) | Profile | Purpose |
| --- | --- | --- | --- | --- |
| `postgres` | `postgis/postgis:16-3.4-alpine` | `5432` | default | PostgreSQL 16 + PostGIS 3.4 spatial database |
| `minio` | `pgsty/minio@sha256:b6bfe7239bfc83fb90d31612d9704d86039dd714f7904b3f1ad68f211e602372` | `9000` (API), `9001` (Console) | default | S3-compatible object storage for listing photos |
| `minio-init` | `pgsty/mc@sha256:6dbd022bd3c11bad8242646240b8fcd28f6facc1121b3616f6d0a49771f05080` | — | default | Idempotently creates the `nikang-media` bucket with private `staging/` and public-read `published/` |
| `wso2is` | `wso2/wso2is:7.0.0` | `9443` (HTTPS) | `identity` | Self-hosted WSO2 Identity Server (OAuth 2.0 / OIDC) |

### Image Notes

- **MinIO (`pgsty/minio` & `pgsty/mc`):** Upstream `minio/minio` images are no longer published on Docker Hub. We use the drop-in S3-compatible `pgsty/minio` and `pgsty/mc` fork images pinned by immutable SHA-256 digests to avoid mutable `:latest` drift.
  - `pgsty/minio` digest created `2026-08-04T23:51:54Z`
  - `pgsty/mc` digest created `2026-12-15T23:15:31Z`
- **Bucket access policy:** `minio-init` sets anonymous access to `none` on the bucket root (keeping `staging/` private for raw, unprocessed uploads) and grants anonymous `download` only on `published/` (sanitized, metadata-stripped listing photos).

## Configurable Ports

If default ports conflict with existing local services (for example a local Windows PostgreSQL on `5432` or a service on `8080`), override them in `infrastructure/.env` (gitignored):

```dotenv
POSTGRES_PORT=5434
MINIO_API_PORT=9000
MINIO_CONSOLE_PORT=9001
WSO2_IS_PORT=9443
```

The PowerShell helper scripts respect these values and also support `-BackendPort` (default `8080`, or `$env:SERVER_PORT`) and `-FrontendPort` (default `3000`):

```powershell
.\scripts\dev-up.ps1 -WithIdentity -BackendPort 8081
.\scripts\dev-health.ps1 -BackendPort 8081
```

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

## WSO2 Identity Server Manual Configuration

When running with `--profile identity`, configure the OIDC web application once in the WSO2 Console (`https://localhost:9443/console`):

1. Create a Standard-Based (OIDC) Web Application (e.g., `nikang-web`) with **Authorization Code** grant and **PKCE** enabled.
2. Add authorized redirect URIs for your backend callback URL, e.g. `http://localhost:8080/login/oauth2/code/wso2` (and `http://localhost:8081/login/oauth2/code/wso2` if running the backend on `8081`).
3. Add post-logout redirect URIs matching your frontend origin (`http://localhost:3000`).
4. **Self-registration (optional):** Under **Login & Registration → User Onboarding → Self Registration**, enable user self-registration and configure SMTP if email verification is desired. Then set `OIDC_REGISTRATION_URL` (mapped to `nikang.auth.registration-url`) and `OIDC_LOGOUT_URL` (`nikang.auth.idp-logout-url`) in the backend environment.
5. **Local TLS trust:** Because WSO2 IS 7.0 uses a self-signed certificate locally, import its public certificate into a local Java truststore (keep the `.jks` and `.crt` files gitignored) and pass `-Djavax.net.ssl.trustStore=...` to the backend JVM.

## Optional Future Integrations

- **WSO2 API Manager** may be evaluated later as an optional API gateway without changing core backend modules.
