CREATE TABLE room_inventory (
    room_type_id INT NOT NULL REFERENCES room_types(room_type_id) ON DELETE CASCADE,
    date DATE NOT NULL,
    price INT NOT NULL check (price > 0),
    rooms_offered INT NOT NULL check (rooms_offered >= 0),
    rooms_booked INT NOT NULL check (rooms_booked >= 0) DEFAULT 0,
    PRIMARY KEY (room_type_id, date),
    check (rooms_booked <= rooms_offered)
);