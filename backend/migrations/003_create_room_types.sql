CREATE TABLE room_types (
    room_type_id SERIAL PRIMARY KEY,
    hotel_id INT NOT NULL REFERENCES hotels(hotel_id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    max_guests INT NOT NULL check (max_guests > 0),
    UNIQUE (hotel_id, name)
);