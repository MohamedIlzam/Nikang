# Nikang Infrastructure

**Status:** Reserved placeholder — infrastructure definitions begin in **Phase 1**.

This directory will contain local development and deployment infrastructure definitions:

- **Docker Compose** stacks for local/staging services:
  - PostgreSQL + PostGIS
  - Self-hosted **WSO2 Identity Server** (OAuth 2.0 / OpenID Connect)
  - S3-compatible object storage (e.g., MinIO for local development)
  - Backend (Spring Boot) and Frontend (Next.js) service profiles
- Database initialization scripts and PostGIS extension configuration
- Optional future **WSO2 API Manager** gateway/policy configuration
- Reverse proxy, TLS, observability, and deployment templates

Never commit private certificates, keystores (`*.jks`, `*.p12`, `*.key`, `*.pem`), database dumps, or populated `.env` files into this directory.
