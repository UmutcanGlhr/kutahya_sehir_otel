CREATE TABLE IF NOT EXISTS bookings (
    id BIGSERIAL PRIMARY KEY,

    booking_code VARCHAR(30),

    room_id INTEGER REFERENCES rooms(id) ON DELETE RESTRICT,

    full_name VARCHAR(150),
    phone VARCHAR(50),
    email VARCHAR(180),

    adults INTEGER DEFAULT 1,
    children INTEGER DEFAULT 0,

    check_in DATE,
    check_out DATE,
    nights INTEGER,

    special_request TEXT,

    total_price NUMERIC(12, 2),

    status VARCHAR(30) DEFAULT 'pending',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS booking_code VARCHAR(30);

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS room_id INTEGER;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS full_name VARCHAR(150);

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS phone VARCHAR(50);

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS email VARCHAR(180);

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS adults INTEGER DEFAULT 1;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS children INTEGER DEFAULT 0;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS check_in DATE;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS check_out DATE;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS nights INTEGER;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS special_request TEXT;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS total_price NUMERIC(12, 2);

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS status VARCHAR(30) DEFAULT 'pending';

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

CREATE UNIQUE INDEX IF NOT EXISTS
idx_bookings_booking_code
ON bookings (booking_code)
WHERE booking_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS
idx_bookings_room_dates
ON bookings (
    room_id,
    check_in,
    check_out
);

CREATE INDEX IF NOT EXISTS
idx_bookings_status
ON bookings (status);

CREATE INDEX IF NOT EXISTS
idx_bookings_created_at
ON bookings (created_at DESC);