ALTER TABLE hotel_reviews
ADD COLUMN IF NOT EXISTS source_type VARCHAR(20) NOT NULL DEFAULT 'manual';

ALTER TABLE hotel_reviews
ADD COLUMN IF NOT EXISTS google_review_id TEXT;

ALTER TABLE hotel_reviews
ADD COLUMN IF NOT EXISTS reviewer_photo_url TEXT;

ALTER TABLE hotel_reviews
ADD COLUMN IF NOT EXISTS google_review_url TEXT;

ALTER TABLE hotel_reviews
ADD COLUMN IF NOT EXISTS google_updated_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS ux_hotel_reviews_google_review_id
ON hotel_reviews (google_review_id)
WHERE google_review_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_hotel_reviews_source_type
ON hotel_reviews (source_type);

ALTER TABLE review_settings
ADD COLUMN IF NOT EXISTS google_sync_enabled BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE review_settings
ADD COLUMN IF NOT EXISTS google_last_sync_at TIMESTAMPTZ;

ALTER TABLE review_settings
ADD COLUMN IF NOT EXISTS google_account_id TEXT;

ALTER TABLE review_settings
ADD COLUMN IF NOT EXISTS google_location_id TEXT;

ALTER TABLE review_settings
ADD COLUMN IF NOT EXISTS google_sync_error TEXT;
