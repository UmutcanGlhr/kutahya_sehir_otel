-- 007_auto_translations.sql

CREATE TABLE IF NOT EXISTS entity_translations (
    id BIGSERIAL PRIMARY KEY,
    entity_type VARCHAR(40) NOT NULL,
    entity_id BIGINT NOT NULL,
    field_key VARCHAR(80) NOT NULL,
    language VARCHAR(10) NOT NULL,
    content_value TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (
        entity_type,
        entity_id,
        field_key,
        language
    )
);

CREATE INDEX IF NOT EXISTS idx_entity_translations_lookup
ON entity_translations (
    entity_type,
    entity_id,
    language
);

CREATE INDEX IF NOT EXISTS idx_entity_translations_language
ON entity_translations (
    language
);

-- Mevcut Türkçe oda içeriklerini çeviri tablosuna taşı.
INSERT INTO entity_translations (
    entity_type,
    entity_id,
    field_key,
    language,
    content_value
)
SELECT
    'room',
    id,
    'name',
    'tr',
    COALESCE(name, '')
FROM rooms
ON CONFLICT (
    entity_type,
    entity_id,
    field_key,
    language
)
DO UPDATE SET
    content_value = EXCLUDED.content_value,
    updated_at = CURRENT_TIMESTAMP;

INSERT INTO entity_translations (
    entity_type,
    entity_id,
    field_key,
    language,
    content_value
)
SELECT
    'room',
    id,
    'description',
    'tr',
    COALESCE(description, '')
FROM rooms
ON CONFLICT (
    entity_type,
    entity_id,
    field_key,
    language
)
DO UPDATE SET
    content_value = EXCLUDED.content_value,
    updated_at = CURRENT_TIMESTAMP;

INSERT INTO entity_translations (
    entity_type,
    entity_id,
    field_key,
    language,
    content_value
)
SELECT
    'room',
    id,
    'bed',
    'tr',
    COALESCE(bed, '')
FROM rooms
ON CONFLICT (
    entity_type,
    entity_id,
    field_key,
    language
)
DO UPDATE SET
    content_value = EXCLUDED.content_value,
    updated_at = CURRENT_TIMESTAMP;

-- Mevcut Türkçe hizmet içeriklerini çeviri tablosuna taşı.
INSERT INTO entity_translations (
    entity_type,
    entity_id,
    field_key,
    language,
    content_value
)
SELECT
    'service',
    id,
    'title',
    'tr',
    COALESCE(title, '')
FROM hotel_services
ON CONFLICT (
    entity_type,
    entity_id,
    field_key,
    language
)
DO UPDATE SET
    content_value = EXCLUDED.content_value,
    updated_at = CURRENT_TIMESTAMP;

INSERT INTO entity_translations (
    entity_type,
    entity_id,
    field_key,
    language,
    content_value
)
SELECT
    'service',
    id,
    'description',
    'tr',
    COALESCE(description, '')
FROM hotel_services
ON CONFLICT (
    entity_type,
    entity_id,
    field_key,
    language
)
DO UPDATE SET
    content_value = EXCLUDED.content_value,
    updated_at = CURRENT_TIMESTAMP;
