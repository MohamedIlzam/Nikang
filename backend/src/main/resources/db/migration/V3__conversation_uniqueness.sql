-- Non-destructive uniqueness guard for idempotent conversation reuse.
-- Existing duplicate conversations (if any) keep participant_pair_key = NULL and are never deleted.

ALTER TABLE conversations
    ADD COLUMN IF NOT EXISTS participant_pair_key VARCHAR(73);

WITH pair_keys AS (
    SELECT
        cp.conversation_id,
        MIN(cp.user_id::text) || ':' || MAX(cp.user_id::text) AS pair_key
    FROM conversation_participants cp
    GROUP BY cp.conversation_id
    HAVING COUNT(*) = 2
),
ranked_listing AS (
    SELECT
        c.id,
        pk.pair_key,
        ROW_NUMBER() OVER (
            PARTITION BY c.listing_id, pk.pair_key
            ORDER BY c.created_at ASC, c.id ASC
        ) AS rn
    FROM conversations c
    JOIN pair_keys pk ON pk.conversation_id = c.id
    WHERE c.listing_id IS NOT NULL
),
ranked_wanted AS (
    SELECT
        c.id,
        pk.pair_key,
        ROW_NUMBER() OVER (
            PARTITION BY c.wanted_request_id, pk.pair_key
            ORDER BY c.created_at ASC, c.id ASC
        ) AS rn
    FROM conversations c
    JOIN pair_keys pk ON pk.conversation_id = c.id
    WHERE c.listing_id IS NULL AND c.wanted_request_id IS NOT NULL
)
UPDATE conversations c
SET participant_pair_key = COALESCE(rl.pair_key, rw.pair_key)
FROM (SELECT id, pair_key FROM ranked_listing WHERE rn = 1) rl
FULL OUTER JOIN (SELECT id, pair_key FROM ranked_wanted WHERE rn = 1) rw ON rl.id = rw.id
WHERE c.id = COALESCE(rl.id, rw.id)
  AND c.participant_pair_key IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_conv_listing_pair
    ON conversations (listing_id, participant_pair_key)
    WHERE listing_id IS NOT NULL AND participant_pair_key IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_conv_wanted_pair
    ON conversations (wanted_request_id, participant_pair_key)
    WHERE wanted_request_id IS NOT NULL AND participant_pair_key IS NOT NULL;
