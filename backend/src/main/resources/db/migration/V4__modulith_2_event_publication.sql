-- Spring Modulith 2.0 event publication table columns (non-destructive, additive migration)
ALTER TABLE event_publication
    ADD COLUMN IF NOT EXISTS completion_attempts    INTEGER     NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS last_resubmission_date TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS status                 TEXT;
