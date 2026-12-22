# Cross-Application Tests

**Status:** Reserved placeholder — cross-application test suites will be added in **Phase 1+**.

This directory is reserved for tests that span multiple applications or services:

- End-to-end (E2E) user journeys across `frontend/`, `backend/`, and `infrastructure/` (e.g., Playwright)
- API contract verification against the Spring Boot OpenAPI specification
- Spatial query integration and reservation concurrency tests
- Load and performance benchmarks

Frontend unit and domain regression tests remain **colocated with the frontend** under [`../frontend/src/__tests__/`](../frontend/src/__tests__/) and are executed via `npm test` inside `frontend/`.
