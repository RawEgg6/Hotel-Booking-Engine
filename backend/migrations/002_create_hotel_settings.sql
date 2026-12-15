CREATE TABLE hotel_settings (
    hotel_id INT PRIMARY KEY REFERENCES hotels(hotel_id) ON DELETE CASCADE,
    max_stay_nights INT NOT NULL check (max_stay_nights > 0),
    max_rooms_per_booking INT NOT NULL check (max_rooms_per_booking > 0)
);