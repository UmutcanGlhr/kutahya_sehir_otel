CREATE TABLE IF NOT EXISTS review_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    google_rating NUMERIC(2,1) NOT NULL DEFAULT 0,
    google_review_count INTEGER NOT NULL DEFAULT 0,
    google_maps_url TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT review_settings_single_row CHECK (id = 1),
    CONSTRAINT review_settings_rating_range CHECK (
        google_rating >= 0 AND google_rating <= 5
    ),
    CONSTRAINT review_settings_count_nonnegative CHECK (
        google_review_count >= 0
    )
);

INSERT INTO review_settings (
    id,
    google_rating,
    google_review_count,
    google_maps_url
)
VALUES (
    1,
    0,
    0,
    ''
)
ON CONFLICT (id)
DO NOTHING;


CREATE TABLE IF NOT EXISTS hotel_reviews (
    id BIGSERIAL PRIMARY KEY,
    author_name VARCHAR(120) NOT NULL,
    rating SMALLINT NOT NULL DEFAULT 5,
    review_text TEXT NOT NULL,
    review_date DATE,
    source_label VARCHAR(80) NOT NULL DEFAULT 'Google Yorumu',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT hotel_reviews_rating_range CHECK (
        rating >= 1 AND rating <= 5
    )
);

CREATE INDEX IF NOT EXISTS idx_hotel_reviews_active
ON hotel_reviews(active);

CREATE INDEX IF NOT EXISTS idx_hotel_reviews_order
ON hotel_reviews(sort_order);
