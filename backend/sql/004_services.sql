CREATE TABLE IF NOT EXISTS hotel_services (
    id BIGSERIAL PRIMARY KEY,

    service_key VARCHAR(50) NOT NULL UNIQUE,

    title VARCHAR(120) NOT NULL,

    description TEXT NOT NULL DEFAULT '',

    icon VARCHAR(50) NOT NULL DEFAULT 'wifi',

    active BOOLEAN NOT NULL DEFAULT TRUE,

    sort_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_hotel_services_active
ON hotel_services(active);

CREATE INDEX IF NOT EXISTS idx_hotel_services_order
ON hotel_services(sort_order);


/*
|--------------------------------------------------------------------------
| VARSAYILAN HİZMETLER
|--------------------------------------------------------------------------
*/

INSERT INTO hotel_services (
    service_key,
    title,
    description,
    icon,
    active,
    sort_order
)
VALUES
(
    'wifi',
    'Hızlı Wi-Fi',
    'Otelin tüm alanlarında kesintisiz ve hızlı internet erişimi.',
    'wifi',
    TRUE,
    1
),
(
    'breakfast',
    'Açık Büfe Kahvaltı',
    'Güne özenle hazırlanan zengin kahvaltı seçenekleriyle başlayın.',
    'coffee',
    TRUE,
    2
),
(
    'reception',
    '24 Saat Resepsiyon',
    'Günün her saatinde ihtiyaçlarınız için yanınızdayız.',
    'clock',
    TRUE,
    3
),
(
    'parking',
    'Otopark',
    'Misafirlerimizin araçları için rahat ve güvenli park imkânı.',
    'car',
    TRUE,
    4
)
ON CONFLICT (service_key)
DO NOTHING;