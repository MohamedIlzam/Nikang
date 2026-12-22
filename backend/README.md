# Nikang Backend

**Status:** Reserved placeholder — backend implementation begins in **Phase 1**.

This directory will house the Nikang API service built with:

- **Java 21** & **Maven**
- **Spring Boot** & **Spring Modulith**
- **Spring Security** (OAuth 2.0 / OpenID Connect with self-hosted **WSO2 Identity Server**)
- **PostgreSQL** with **PostGIS** (spatial radius/distance queries)
- **Flyway** (versioned database migrations)
- **REST APIs** (`/api/v1/*`) & **Server-Sent Events** (real-time messaging and reservation updates)
- **S3-compatible object storage** integration (presigned uploads with MIME verification and EXIF stripping)

## Planned Domain Modules

See [`docs/architecture/module-boundaries.md`](../docs/architecture/module-boundaries.md) and [`docs/api/api-contracts.md`](../docs/api/api-contracts.md) for proposed module responsibilities and REST contracts:

- `identity`
- `listings`
- `wanted`
- `requests` (requests & reservations)
- `bookmarks`
- `messaging`
- `moderation`

Frontend dependencies live independently inside [`../frontend/`](../frontend/). Do not add Node.js dependencies to this directory.
