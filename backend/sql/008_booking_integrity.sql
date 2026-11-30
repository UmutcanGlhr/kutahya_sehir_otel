-- 008_booking_integrity.sql
--
-- Aynı oda için çakışan aktif rezervasyonları
-- PostgreSQL seviyesinde engeller.
--
-- [) aralığı kullanılır:
-- 10 Ekim giriş / 12 Ekim çıkış rezervasyonu,
-- 12 Ekim girişli yeni rezervasyonla çakışmaz.

CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS updated_at
TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE UNIQUE INDEX IF NOT EXISTS ux_bookings_booking_code
ON bookings (booking_code);

CREATE INDEX IF NOT EXISTS idx_bookings_room_dates
ON bookings (
    room_id,
    check_in,
    check_out
);

CREATE INDEX IF NOT EXISTS idx_bookings_status
ON bookings (status);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'bookings_valid_dates'
    ) THEN
        ALTER TABLE bookings
        ADD CONSTRAINT bookings_valid_dates
        CHECK (check_out > check_in);
    END IF;
END
$$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'bookings_valid_status'
    ) THEN
        ALTER TABLE bookings
        ADD CONSTRAINT bookings_valid_status
        CHECK (
            status IN (
                'pending',
                'confirmed',
                'cancelled'
            )
        );
    END IF;
END
$$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'bookings_no_active_overlap'
    ) THEN
        ALTER TABLE bookings
        ADD CONSTRAINT bookings_no_active_overlap
        EXCLUDE USING gist (
            room_id WITH =,
            daterange(
                check_in,
                check_out,
                '[)'
            ) WITH &&
        )
        WHERE (
            status IN (
                'pending',
                'confirmed'
            )
        );
    END IF;
END
$$;
