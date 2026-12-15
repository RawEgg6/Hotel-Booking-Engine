# Phase 1 notes

## 1. Expected before I built it

Commit this before the code. For every Why: High item:

- Item: Database schema
  Expected result:

  **Business rules**
  - A night is a date from check-in up to, but not including, check-out.
  - Rooms offered is how many rooms of a type the hotel puts up for sale on a date. Availability on a night is rooms offered minus rooms booked.
  - All money is stored as whole integers in paise.

  **Tables I think I need**
  1. hotels: This stores the top level details (the first screen you see) about all the hotels, i.e. name and logo_url. It will also have hotel_ID as the primary key.
  2. hotel_settings: This stores the settings per hotel. For now it has only two settings: the maximum number of nights a person can stay and the maximum number of rooms per booking. Its primary key and foreign key will be the hotel_ID, as it is a one-to-one relationship with the hotels table.
  3. room_types: Each hotel has its own naming convention and different room types, so this table holds the room types per hotel. A Deluxe in Hotel A is not the same as a Deluxe in Hotel B. The columns are a room_type_ID, a hotel_ID (foreign key), a name, a description and max guests. The hotel_ID and name combination should be unique, because one hotel shouldn't have two room types with the same name.
  4. inventory: This is how we store availability. The room_type_ID and the date together make the primary key. It stores the number of rooms offered and the number of rooms booked, and it makes sure the rooms booked never exceed the rooms offered. It also stores the price, as the price can change per night.
  5. promotions: This table would store the promotion, so it needs the hotel_ID the promotion is for and the percentage, plus a column or a way to store the rules, which I can't figure out yet. Promotions are deferred to Phase 3 (the order is 1, 2, 4, 3), so this table is not part of the Phase 1 schema.
  6. bookings: This table stores the booking details, i.e. id, reference, hotel_id, room_type_id, check_in, check_out, rooms, guests, total_price, guest_name, guest_email, idempotency_key, request_hash and created_at. The id is the primary key and the reference is unique. The hotel_id and idempotency_key are unique together. The hotel_id and room_type_id are foreign keys pointing to hotels and room_types. All of the columns are required.

  **Checks the database enforces**
  - hotel_settings: max_stay_nights >= 1 and max_rooms_per_booking >= 1.
  - room_types: max_guests >= 1.
  - inventory: price > 0, rooms_offered >= 0, rooms_booked >= 0, and rooms_booked <= rooms_offered.
  - bookings: check_out > check_in, rooms >= 1, guests >= 1 and total_price > 0.

  **How a multi-night stay reads availability**
  - Availability is one row per room type per night. A stay reads one row for each night from check-in up to, but not including, check-out.
  - A room type is free for the stay only if, on every one of those nights, rooms_offered minus rooms_booked is at least the rooms requested. One full night in the middle makes the whole stay unavailable.

  **How hotels stay separate**
  - Every table leads back to a hotel. room_types, hotel_settings and bookings carry hotel_ID directly. inventory reaches its hotel through room_type_ID.
  - Every query takes the hotel's ID and filters by it, so Hotel B never reads Hotel A's rows.

  **Tests that would prove it**
  - A query for Hotel B returns none of Hotel A's room types, prices or inventory.
  - A 3-night stay where only the middle night is full shows the room type as unavailable.
  - The database rejects a row where rooms_booked is greater than rooms_offered.

  **Where I expect to get stuck**
  - Storing promotion rules as data, so a new promotion needs no code change.
  - Making the last-room booking safe when many guests book at once.
  - Making a repeated booking request create only one booking.

## 2. Why sentences

For every requirement, one sentence for each pillar its level asks for. Start each with
its pillar: Rule, Choice, Alternative, Failure, Change or Impact. For Why: High, name
the test that proves it.

- Requirement:
  - Rule:
  - Failure:

## 3. Reflection

Three points. Each says what happened, what I did, and what it taught me.

1.
2.
3.

## 4. My N list

Things I couldn't do on my own in this phase:

1. I couldn't figure out how I can make the promotions table and have the table only store the rules. I thought I would do the rule calculation in the backend, but then each new promotion would require a backend logic change.
2. I couldn't figure out how to do the setup commands in the project root as well as learning how to use concurrently to run the back-end as well as the front-end server.
