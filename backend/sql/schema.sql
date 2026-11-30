CREATE TABLE IF NOT EXISTS rooms (
    id SERIAL PRIMARY KEY,

    slug VARCHAR(100) UNIQUE NOT NULL,

    name VARCHAR(150) NOT NULL,

    description TEXT,

    capacity INTEGER NOT NULL,

    size INTEGER,

    bed VARCHAR(150),

    base_price NUMERIC(10, 2) NOT NULL,

    active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS bookings (
    id BIGSERIAL PRIMARY KEY,

    confirmation_code VARCHAR(30) UNIQUE NOT NULL,

    room_id INTEGER NOT NULL
        REFERENCES rooms(id)
        ON DELETE RESTRICT,

    check_in DATE NOT NULL,

    check_out DATE NOT NULL,

    guests INTEGER NOT NULL,

    first_name VARCHAR(100) NOT NULL,

    last_name VARCHAR(100) NOT NULL,

    email VARCHAR(200) NOT NULL,

    phone VARCHAR(50) NOT NULL,

    note TEXT,

    arrival_time VARCHAR(20),

    status VARCHAR(30)
        NOT NULL
        DEFAULT 'pending',

    total_price NUMERIC(10, 2) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valid_dates
        CHECK (check_out > check_in),

    CONSTRAINT valid_guest_count
        CHECK (guests > 0)
);


CREATE INDEX IF NOT EXISTS idx_bookings_room_dates
ON bookings(room_id, check_in, check_out);


CREATE INDEX IF NOT EXISTS idx_bookings_confirmation
ON bookings(confirmation_code);


CREATE TABLE IF NOT EXISTS contact_messages (
    id BIGSERIAL PRIMARY KEY,

    full_name VARCHAR(150) NOT NULL,

    phone VARCHAR(50),

    email VARCHAR(200),

    subject VARCHAR(100),

    message TEXT NOT NULL,

    status VARCHAR(30)
        DEFAULT 'new',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


INSERT INTO rooms
(
    slug,
    name,
    description,
    capacity,
    size,
    bed,
    base_price
)
VALUES

(
    'standart-oda',
    'Standart Oda',
    'Modern ve konforlu şehir konaklaması.',
    2,
    24,
    'Çift Kişilik Yatak',
    2200
),

(
    'deluxe-oda',
    'Deluxe Oda',
    'Daha geniş yaşam alanı ve ekstra konfor.',
    2,
    32,
    'King Size Yatak',
    2800
),

(
    'aile-odasi',
    'Aile Odası',
    'Aileler için geniş ve konforlu konaklama alanı.',
    4,
    40,
    '2 Yatak',
    3600
),

(
    'twin-oda',
    'Twin Oda',
    'İki ayrı yataklı konforlu konaklama.',
    2,
    26,
    '2 Tek Kişilik Yatak',
    2750
),

(
    'economic-oda',
    'Economic Oda',
    'Sade ve ekonomik konaklama seçeneği.',
    2,
    20,
    'Çift Kişilik Yatak',
    2250
)

ON CONFLICT (slug)
DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    capacity = EXCLUDED.capacity,
    size = EXCLUDED.size,
    bed = EXCLUDED.bed,
    base_price = EXCLUDED.base_price;

    CREATE TABLE IF NOT EXISTS contact_messages (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(180) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'new',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);