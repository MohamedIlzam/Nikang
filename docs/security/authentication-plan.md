# Authentication & Security Plan

## 1. Current State — Phase 0 / 0.5 (Implemented)

- Demo authentication (`authService.signInDemo`) is **strictly isolated** and guarded by `isDemoAuthAllowed()` in `frontend/src/config/env.ts`.
- When `NEXT_PUBLIC_APP_ENV === "production"`, `isDemoAuthAllowed()` **unconditionally returns `false`**, even if `NEXT_PUBLIC_DEMO_AUTH_ENABLED=true`.
- When `NEXT_PUBLIC_DATA_MODE === "api"`, demo sign-in throws `403 DEMO_AUTH_DISABLED`.
- Demo profiles always set `isVerified: false` and `isDemo: true`.
- `frontend/src/lib/api/httpClient.ts` uses `credentials: "include"` rather than storing bearer tokens in `localStorage`.
- `.env.example` and `frontend/.env.example` contain placeholders only; no secrets are committed.

## 2. Proposed Production Auth Flow (Self-Hosted WSO2 Identity Server + Spring Security)

```mermaid
sequenceDiagram
  participant B as Browser (Next.js — frontend/)
  participant S as Spring Boot BFF / API (backend/)
  participant I as Self-Hosted WSO2 Identity Server (OIDC)

  B->>S: GET /oauth2/authorization/wso2is
  S-->>B: 302 Redirect (OAuth 2.0 Auth Code + PKCE)
  B->>I: User authenticates
  I-->>S: Authorization Code callback
  S->>I: Exchange code for tokens (server-side)
  S-->>B: Set-Cookie (HttpOnly, Secure, SameSite=Lax)
  B->>S: API calls (credentials: include)
  S-->>B: Authorized response scoped to user `sub`
```

WSO2 Identity Server runs as a **self-hosted service** (configured under `infrastructure/` with Docker Compose in Phase 1). **WSO2 API Manager** is an optional future addition for API governance or centralized rate limiting and is not required for Phase 1.

## 3. Required Backend Authorization Checks

Client-side UI hiding (e.g., hiding the request button or owner status buttons) is **never** a security boundary. Spring Security must enforce:

1. **Listing mutations (`PATCH /listings/{id}/status`, `DELETE`)**: caller must be listing owner or `MODERATOR`/`ADMIN`.
2. **Private handover details (`privateHandover`)**: returned only to listing owner or user with an `ACCEPTED` request / active `Reservation`.
3. **Requests**: caller cannot request their own listing; listing must be `AVAILABLE` and unexpired.
4. **Conversations & messages**: caller must exist in `conversation_participants`; non-participants receive `403`/`404`.
5. **Verification badges (`isVerified`)**: writable only by trusted backend verification workflow or `ADMIN`.
6. **File uploads**: presigned S3-compatible uploads with server-side MIME verification via magic bytes, size limit enforcement, and EXIF stripping (removes embedded GPS coordinates from uploaded photos).
7. **Rate limiting & CSRF**: CSRF protection for cookie-authenticated mutating endpoints; rate limits on posting, requests, messages, and reports.
8. **XSS safety**: React escapes text by default; backend must validate plain-text inputs and reject raw HTML/script payloads.
