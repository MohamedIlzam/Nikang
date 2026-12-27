# Database Design (Proposed PostgreSQL + PostGIS)

**Status:** Proposed (Phase 1+ backend schema in `backend/` with **Flyway** migrations, aligned to Phase 0 TypeScript domain contracts in `frontend/src/types/marketplace.ts`).

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
  USERS ||--o{ LISTINGS : gives
  USERS ||--o{ WANTED_REQUESTS : posts
  USERS ||--o{ BOOKMARKS : saves
  USERS ||--o{ ITEM_REQUESTS : requests
  USERS ||--o{ OFFERS : submits
  LISTINGS ||--o{ LISTING_IMAGES : has
  LISTINGS ||--o{ BOOKMARKS : saved_by
  LISTINGS ||--o{ ITEM_REQUESTS : receives
  LISTINGS ||--o| RESERVATIONS : locked_by
  ITEM_REQUESTS ||--o| RESERVATIONS : creates
  WANTED_REQUESTS ||--o{ OFFERS : receives
  CONVERSATIONS ||--o{ CONVERSATION_PARTICIPANTS : includes
  CONVERSATIONS ||--o{ MESSAGES : contains
  LISTINGS ||--o{ CONVERSATIONS : context
  WANTED_REQUESTS ||--o{ CONVERSATIONS : context
```

## 2. Core Tables

- **`users`**: `id (UUID PK)`, `oidc_subject (UNIQUE)`, `display_name`, `home_town`, `home_district`, `location (GEOGRAPHY(POINT, 4326))`, `role_label`, `is_verified (BOOLEAN, server-only)`, `status`, `created_at`.
- **`listings`**: `id (UUID PK)`, `giver_id (FK users)`, `title (VARCHAR(90))`, `description (TEXT)`, `category_code (VARCHAR(32))`, `condition (ENUM: LIKE_NEW, GOOD, FAIR, REPAIRABLE)`, `status (ENUM: DRAFT, AVAILABLE, RESERVED, COLLECTED, EXPIRED, REMOVED)`, `is_urgent (BOOLEAN)`, `deadline_at (TIMESTAMPTZ NULL)`, `town`, `district`, `public_point (GEOGRAPHY(POINT, 4326))`, `handover_spot (TEXT, private)`, `pickup_notes (TEXT, private)`, `created_at`, `updated_at`.
- **`listing_images`**: `id (UUID PK)`, `listing_id (FK)`, `object_key`, `url`, `alt_text`, `sort_order (SMALLINT)`.
- **`wanted_requests`**: `id (UUID PK)`, `requester_id (FK users)`, `title`, `category_code`, `description`, `town`, `district`, `public_point`, `radius_km (INT)`, `status (ENUM: OPEN, FULFILLED, EXPIRED, REMOVED)`, `needed_by_at (TIMESTAMPTZ NULL)`, `needed_by_label`, `created_at`.
- **`bookmarks`**: `user_id (FK)`, `listing_id (FK)`, `created_at`, `PRIMARY KEY (user_id, listing_id)`.
- **`item_requests`**: `id (UUID PK)`, `listing_id (FK)`, `requester_id (FK)`, `note`, `status (ENUM: PENDING, ACCEPTED, DECLINED, CANCELLED)`, `created_at`, `updated_at`. Partial unique index on `(listing_id, requester_id)` where `status IN ('PENDING','ACCEPTED')`.
- **`offers`**: `id (UUID PK)`, `wanted_request_id (FK)`, `offerer_id (FK)`, `item_summary`, `town`, `availability`, `status (ENUM: PENDING, ACCEPTED, DECLINED, CANCELLED)`, `created_at`.
- **`reservations`**: `id (UUID PK)`, `listing_id (FK)`, `request_id (FK UNIQUE)`, `giver_id (FK)`, `requester_id (FK)`, `status (ENUM: PENDING, CONFIRMED, COLLECTED, CANCELLED, EXPIRED)`, `scheduled_at`, `expires_at`, `created_at`, `updated_at`. Partial unique index ensuring at most one active (`PENDING`/`CONFIRMED`) reservation per listing.
- **`conversations`**: `id (UUID PK)`, `listing_id (FK NULL)`, `wanted_request_id (FK NULL)`, `type (ENUM: REQUEST, OFFER)`, `last_message_at`, `created_at`.
- **`conversation_participants`**: `conversation_id (FK)`, `user_id (FK)`, `last_read_at (TIMESTAMPTZ NULL)`, `PRIMARY KEY (conversation_id, user_id)`.
- **`messages`**: `id (UUID PK)`, `conversation_id (FK)`, `sender_id (FK)`, `body (TEXT)`, `created_at`.

## 3. Spatial Indexing

- `CREATE INDEX idx_listings_public_point ON listings USING GIST (public_point);`
- `CREATE INDEX idx_wanted_public_point ON wanted_requests USING GIST (public_point);`
- Query radius using `ST_DWithin(public_point, :origin, :radiusMeters)` and compute distance with `ST_Distance(public_point, :origin) / 1000.0`.
