CREATE TABLE IF NOT EXISTS room_images (
    id BIGSERIAL PRIMARY KEY,

    room_id INTEGER NOT NULL
        REFERENCES rooms(id)
        ON DELETE CASCADE,

    image_url TEXT NOT NULL,

    sort_order INTEGER NOT NULL DEFAULT 0,

    is_cover BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_room_images_room
ON room_images(room_id);

CREATE INDEX IF NOT EXISTS idx_room_images_order
ON room_images(room_id, sort_order);


CREATE TABLE IF NOT EXISTS hotel_gallery (
    id BIGSERIAL PRIMARY KEY,

    category VARCHAR(50) NOT NULL,

    title VARCHAR(150),

    image_url TEXT NOT NULL,

    sort_order INTEGER NOT NULL DEFAULT 0,

    active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_hotel_gallery_category
ON hotel_gallery(category);

CREATE INDEX IF NOT EXISTS idx_hotel_gallery_order
ON hotel_gallery(category, sort_order);