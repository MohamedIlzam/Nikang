-- Nikang Phase 1 initial relational + PostGIS schema
-- All timestamps are persisted in UTC (TIMESTAMPTZ).

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- Reference tables: categories & Sri Lankan towns
-- ---------------------------------------------------------------------------
CREATE TABLE categories (
    code        VARCHAR(32) PRIMARY KEY,
    icon        VARCHAR(48) NOT NULL,
    featured    BOOLEAN     NOT NULL DEFAULT FALSE,
    sort_order  SMALLINT    NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE towns (
    code         VARCHAR(48) PRIMARY KEY,
    name         VARCHAR(80) NOT NULL UNIQUE,
    district     VARCHAR(80) NOT NULL,
    location     GEOGRAPHY(POINT, 4326) NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_towns_location ON towns USING GIST (location);

-- ---------------------------------------------------------------------------
-- Users & profiles (linked to self-hosted WSO2 Identity Server `sub`)
-- ---------------------------------------------------------------------------
CREATE TABLE users (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    oidc_subject   VARCHAR(128) NOT NULL UNIQUE,
    display_name   VARCHAR(60)  NOT NULL,
    home_town_code VARCHAR(48)  REFERENCES towns (code),
    role_label     VARCHAR(80)  NOT NULL DEFAULT 'Community member',
    is_verified    BOOLEAN      NOT NULL DEFAULT FALSE,
    account_status VARCHAR(24)  NOT NULL DEFAULT 'ACTIVE',
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_users_display_name_len CHECK (char_length(trim(display_name)) >= 2),
    CONSTRAINT chk_users_account_status CHECK (account_status IN ('ACTIVE', 'SUSPENDED', 'DELETED'))
);

-- ---------------------------------------------------------------------------
-- Free item listings (public coarse location separated from private handover)
-- ---------------------------------------------------------------------------
CREATE TABLE listings (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    giver_id      UUID         NOT NULL REFERENCES users (id),
    title         VARCHAR(90)  NOT NULL,
    summary       VARCHAR(160) NOT NULL,
    description   TEXT         NOT NULL,
    category_code VARCHAR(32)  NOT NULL REFERENCES categories (code),
    condition     VARCHAR(24)  NOT NULL,
    status        VARCHAR(24)  NOT NULL DEFAULT 'AVAILABLE',
    is_urgent     BOOLEAN      NOT NULL DEFAULT FALSE,
    deadline_at   TIMESTAMPTZ,
    town_code     VARCHAR(48)  NOT NULL REFERENCES towns (code),
    public_point  GEOGRAPHY(POINT, 4326) NOT NULL,
    -- Private handover fields (MUST NOT be returned in public unauthenticated responses)
    handover_spot VARCHAR(140) NOT NULL DEFAULT '',
    pickup_notes  VARCHAR(400) NOT NULL DEFAULT '',
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_listings_title_len CHECK (char_length(trim(title)) BETWEEN 3 AND 90),
    CONSTRAINT chk_listings_desc_len CHECK (char_length(trim(description)) BETWEEN 10 AND 1200),
    CONSTRAINT chk_listings_condition CHECK (condition IN ('LIKE_NEW', 'GOOD', 'FAIR', 'REPAIRABLE')),
    CONSTRAINT chk_listings_status CHECK (status IN ('DRAFT', 'AVAILABLE', 'RESERVED', 'COLLECTED', 'EXPIRED', 'REMOVED')),
    CONSTRAINT chk_listings_urgent_deadline CHECK ((NOT is_urgent) OR deadline_at IS NOT NULL)
);

CREATE INDEX idx_listings_public_point ON listings USING GIST (public_point);
CREATE INDEX idx_listings_status_created ON listings (status, created_at DESC);
CREATE INDEX idx_listings_category_status ON listings (category_code, status);
CREATE INDEX idx_listings_town_status ON listings (town_code, status);
CREATE INDEX idx_listings_giver ON listings (giver_id, created_at DESC);

CREATE TABLE listing_images (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id   UUID         NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    object_key   VARCHAR(255) NOT NULL UNIQUE,
    public_url   VARCHAR(512) NOT NULL,
    alt_text     VARCHAR(160) NOT NULL DEFAULT '',
    content_type VARCHAR(32)  NOT NULL,
    size_bytes   BIGINT       NOT NULL,
    sort_order   SMALLINT     NOT NULL DEFAULT 0,
    validated    BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_listing_images_mime CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
    CONSTRAINT chk_listing_images_size CHECK (size_bytes > 0 AND size_bytes <= 5242880),
    CONSTRAINT chk_listing_images_sort CHECK (sort_order BETWEEN 0 AND 4)
);

CREATE INDEX idx_listing_images_listing ON listing_images (listing_id, sort_order);

-- ---------------------------------------------------------------------------
-- Wanted board & offers
-- ---------------------------------------------------------------------------
CREATE TABLE wanted_requests (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requester_id    UUID         NOT NULL REFERENCES users (id),
    title           VARCHAR(90)  NOT NULL,
    category_code   VARCHAR(32)  NOT NULL REFERENCES categories (code),
    description     TEXT         NOT NULL,
    town_code       VARCHAR(48)  NOT NULL REFERENCES towns (code),
    public_point    GEOGRAPHY(POINT, 4326) NOT NULL,
    radius_km       INTEGER      NOT NULL DEFAULT 15,
    status          VARCHAR(24)  NOT NULL DEFAULT 'OPEN',
    needed_by_at    TIMESTAMPTZ,
    needed_by_label VARCHAR(80)  NOT NULL DEFAULT 'Flexible timing',
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_wanted_title_len CHECK (char_length(trim(title)) BETWEEN 3 AND 90),
    CONSTRAINT chk_wanted_desc_len CHECK (char_length(trim(description)) BETWEEN 10 AND 1200),
    CONSTRAINT chk_wanted_radius CHECK (radius_km BETWEEN 1 AND 200),
    CONSTRAINT chk_wanted_status CHECK (status IN ('OPEN', 'FULFILLED', 'EXPIRED', 'REMOVED'))
);

CREATE INDEX idx_wanted_public_point ON wanted_requests USING GIST (public_point);
CREATE INDEX idx_wanted_status_created ON wanted_requests (status, created_at DESC);

CREATE TABLE offers (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wanted_request_id UUID         NOT NULL REFERENCES wanted_requests (id) ON DELETE CASCADE,
    offerer_id        UUID         NOT NULL REFERENCES users (id),
    item_summary      VARCHAR(160) NOT NULL,
    town_code         VARCHAR(48)  NOT NULL REFERENCES towns (code),
    availability      VARCHAR(120) NOT NULL,
    status            VARCHAR(24)  NOT NULL DEFAULT 'PENDING',
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_offers_summary_len CHECK (char_length(trim(item_summary)) BETWEEN 3 AND 160),
    CONSTRAINT chk_offers_availability_len CHECK (char_length(trim(availability)) BETWEEN 3 AND 120),
    CONSTRAINT chk_offers_status CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED'))
);

CREATE INDEX idx_offers_wanted ON offers (wanted_request_id, created_at DESC);
CREATE INDEX idx_offers_offerer ON offers (offerer_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- Bookmarks
-- ---------------------------------------------------------------------------
CREATE TABLE bookmarks (
    user_id    UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    listing_id UUID        NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, listing_id)
);

-- ---------------------------------------------------------------------------
-- Item requests & single-active reservation concurrency lock
-- ---------------------------------------------------------------------------
CREATE TABLE item_requests (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id   UUID         NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    requester_id UUID         NOT NULL REFERENCES users (id),
    note         VARCHAR(400) NOT NULL DEFAULT '',
    status       VARCHAR(24)  NOT NULL DEFAULT 'PENDING',
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_item_requests_status CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED'))
);

CREATE UNIQUE INDEX uq_active_item_request
    ON item_requests (listing_id, requester_id)
    WHERE status IN ('PENDING', 'ACCEPTED');

CREATE INDEX idx_item_requests_requester ON item_requests (requester_id, created_at DESC);

CREATE TABLE reservations (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id   UUID        NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    request_id   UUID        NOT NULL UNIQUE REFERENCES item_requests (id),
    giver_id     UUID        NOT NULL REFERENCES users (id),
    requester_id UUID        NOT NULL REFERENCES users (id),
    status       VARCHAR(24) NOT NULL DEFAULT 'CONFIRMED',
    scheduled_at TIMESTAMPTZ,
    expires_at   TIMESTAMPTZ,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_reservations_status CHECK (status IN ('PENDING', 'CONFIRMED', 'COLLECTED', 'CANCELLED', 'EXPIRED')),
    CONSTRAINT chk_reservations_parties_distinct CHECK (giver_id <> requester_id)
);

CREATE UNIQUE INDEX uq_single_active_reservation_per_listing
    ON reservations (listing_id)
    WHERE status IN ('PENDING', 'CONFIRMED');

-- ---------------------------------------------------------------------------
-- Messaging (participant-scoped threads & per-participant read cursors)
-- ---------------------------------------------------------------------------
CREATE TABLE conversations (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id        UUID        REFERENCES listings (id) ON DELETE SET NULL,
    wanted_request_id UUID        REFERENCES wanted_requests (id) ON DELETE SET NULL,
    type              VARCHAR(16) NOT NULL,
    last_message_text VARCHAR(1000) NOT NULL DEFAULT '',
    last_message_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_conversations_type CHECK (type IN ('REQUEST', 'OFFER')),
    CONSTRAINT chk_conversations_context CHECK (listing_id IS NOT NULL OR wanted_request_id IS NOT NULL)
);

CREATE INDEX idx_conversations_last_msg ON conversations (last_message_at DESC);

CREATE TABLE conversation_participants (
    conversation_id UUID        NOT NULL REFERENCES conversations (id) ON DELETE CASCADE,
    user_id         UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    last_read_at    TIMESTAMPTZ,
    joined_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (conversation_id, user_id)
);

CREATE INDEX idx_conv_participants_user ON conversation_participants (user_id);

CREATE TABLE messages (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID          NOT NULL REFERENCES conversations (id) ON DELETE CASCADE,
    sender_id       UUID          NOT NULL REFERENCES users (id),
    body            VARCHAR(1000) NOT NULL,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_messages_body_nonempty CHECK (char_length(trim(body)) BETWEEN 1 AND 1000)
);

CREATE INDEX idx_messages_conversation_created ON messages (conversation_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- Notifications & moderation reports
-- ---------------------------------------------------------------------------
CREATE TABLE notifications (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    type        VARCHAR(40)  NOT NULL,
    title       VARCHAR(120) NOT NULL,
    body        VARCHAR(400) NOT NULL DEFAULT '',
    target_path VARCHAR(255),
    read_at     TIMESTAMPTZ,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_created ON notifications (user_id, created_at DESC);

CREATE TABLE reports (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id    UUID         NOT NULL REFERENCES users (id),
    target_type    VARCHAR(24)  NOT NULL,
    target_id      UUID         NOT NULL,
    reason         VARCHAR(40)  NOT NULL,
    details        VARCHAR(600) NOT NULL DEFAULT '',
    status         VARCHAR(24)  NOT NULL DEFAULT 'OPEN',
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    resolved_at    TIMESTAMPTZ,
    CONSTRAINT chk_reports_target_type CHECK (target_type IN ('LISTING', 'WANTED', 'USER', 'MESSAGE')),
    CONSTRAINT chk_reports_status CHECK (status IN ('OPEN', 'REVIEWED', 'ACTIONED', 'DISMISSED'))
);

-- Spring Modulith event publication table (for reliable @ApplicationModuleListener outbox)
CREATE TABLE IF NOT EXISTS event_publication (
    id               UUID        NOT NULL,
    listener_id      TEXT        NOT NULL,
    event_type       TEXT        NOT NULL,
    serialized_event TEXT        NOT NULL,
    publication_date TIMESTAMPTZ NOT NULL,
    completion_date  TIMESTAMPTZ,
    PRIMARY KEY (id)
);
