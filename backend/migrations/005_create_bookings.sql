CREATE TABLE bookings (
    booking_id SERIAL PRIMARY KEY,
    booking_reference VARCHAR(255) NOT NULL UNIQUE,
    hotel_id INT NOT NULL REFERENCES hotels(hotel_id),
    room_type_id INT NOT NULL REFERENCES room_types(room_type_id),
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    check (check_out_date > check_in_date),
    num_guests INT NOT NULL check (num_guests > 0),
    num_rooms INT NOT NULL check (num_rooms > 0),
    guest_name VARCHAR(255) NOT NULL,
    guest_email VARCHAR(255) NOT NULL,
    total_price INT NOT NULL check (total_price > 0),
    idempotency_key VARCHAR(255) NOT NULL,
    request_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (hotel_id, idempotency_key)
);