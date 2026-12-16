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

- Requirement: One command starts frontend and backend
  - Rule: A developer must be able to start the whole app with one command, `npm run dev`, with the schema already up to date. It serves no true business logic, just makes setup and testing easy.
  - Choice: I built it this way because it runs both the back end and front end concurrently while showing the logs of each with the correct label, this makes it easy to diagnose where something went wrong.
  - Alternative: the other way would be to run the back end and front end one by one but this would make every developer open both terminals, close both terminals and restart both terminals and it would be hectic.
  - Failure: If a migration fails halfway, or Postgres isn't reachable, migrate.ts rolls back that file's transaction and exits with code 1, and because the scripts are chained with `&&`, `dev` stops there instead of starting the servers on a broken schema.
  - Change: if my script is removed then developers go back to opening two terminals: one for the front end, one for the back end, and running migrate by hand to keep the schema current, so a new migration won't be applied until someone remembers to run it.
  - Impact: if the script is wrong, the people affected are the developers and reviewers. A broken `dev` means that they won't be able to see the hotel's page running and will lose time in setup.

- Requirement: Backend split into controllers, services and repositories
  - Rule: it enforces engineering principles and makes sure each layer does only what it is allowed to do. Example controllers handle HTTP and only repositories write SQL and services will hold the business rules. It is not a clear business logic that it fills but just makes reading and maintaining code easy.
  - Choice: i built it this way so that the code is maintainable and I can trace errors and develop layer by layer.
  - Alternative: the alternative would be to combine all three of them in one file. This would reduce the number of files but it would make debugging incredibly complex and the amount of things a snippet of code does will be increased. To not deal with this, I didn't go with it.
  - Failure: If the database query in the hotel repository throws, for example because Postgres is down, the controller catches it, logs the real error on the server and returns a 500 with a generic message, so the frontend shows its error state and no database details reach the browser.
  - Change: If the SQL moved into the controller, a schema change would mean editing HTTP code, and the Phase 2 booking rules would end up mixed with SQL and request handling, so they couldn't be tested without a real request.
  - Impact: the developers are affected, because they can no longer change one layer without touching the others.

- Requirement: Database schema
  - Rule: The schema enforces a few business rules. Availability on a night is rooms offered minus rooms booked, and rooms booked can never go above rooms offered, so a room can't be sold twice. All money is whole integers in paise, and each hotel's rooms, prices and bookings stay separate from every other hotel's.
  - Choice: I stored availability as one room_inventory row per room type per night, with the room type and date as the primary key, so a multi-night stay is checked by reading one row per night. Price sits on that row because it can change per night, for example on weekends. Bookings have UNIQUE(hotel_id, idempotency_key), so a repeated request creates only one booking.
  - Alternative: I considered storing availability per date range instead of per night, which needs fewer rows, but a range has to be split every time one night is booked or its price changes, and that logic gets hard. I also considered storing money as decimals like 3000.00, but whole paise integers avoid rounding errors when prices are added and multiplied.
  - Failure: If a bug in the application tries to book more rooms than are offered, the CHECK (rooms_booked <= rooms_offered) makes the database reject the write. The same happens for a booking with check-out on or before check-in, or a zero price, so bad data can't get in even when the code has a bug.
  - Change: If the CHECK on rooms_booked is removed, a bug or a race could push booked above offered, and the stay would look available when it is not. If room_inventory were changed to per-range rows, every availability query and every booking update would have to be rewritten, and the seed data too.
  - Impact: If the schema is wrong, a guest could pay for a room that is already taken or get charged the wrong total, and the hotel would be overbooked or paid the wrong amount. If one hotel's data showed up on another hotel's page, both hotels would be affected.
  - Test that proves it: Try to insert or update a room_inventory row with rooms_booked greater than rooms_offered, and the database must reject it with a check constraint error.

- Requirement: Seed data for two hotels
  - Rule: The database must start with two hotels, each with its own settings, room types and 60 days of inventory, so the app can show that hotels stay separate.
  - Choice: The seed runs in one transaction and starts with first tunrcating old data, so it always ends in the same state.
  - Alternative: I could have written the inserts by hand in a SQL file, but a script lets me generate 60 days of inventory with a loop instead of typing 360 rows.
  - Failure: If the seed is run twice, the TRUNCATE clears the old rows first, so the table still holds 360 inventory rows and not 720.
  - Change: If the TRUNCATE is removed, a second run would add duplicate hotels and fail on the unique name constraint.
  - Impact: Developers and reviewers are affected, because they need the same hotels and prices every time to test the app.

- Requirement: Landing page that lists hotels
  - Rule: The first screen must show every hotel from the database with its name and logo.
  - Choice: The page fetches `/api/hotels` with a plain `fetch` in a `useEffect` and keeps hotels, loading and error in `useState`, and the Vite proxy sends `/api` to the backend, so the frontend only uses relative URLs.
  - Alternative: I could have called `http://localhost:3000` directly and turned on CORS in the backend. I didn't use CORS because a hardcoded backend address would have to change for every environment.
  - Failure: If the request fails or the backend is down, the page checks `response.ok` and shows an error message, and while it waits it shows a loading message, so the guest never sees a blank screen.
  - Change: If the fetch is removed or the proxy is wrong, the page can't reach the backend and shows the error state instead of the hotels.
  - Impact: A guest would not be able to find or pick their hotel, which blocks every booking for that hotel.

## 3. Reflection

Three points. Each says what happened, what I did, and what it taught me.

1. I wasn't sure whether price belonged on the room type or on each night. The room type was simpler, but then every night costs the same and weekends cost more. So I put price on the room_inventory row, one per room type per night, and it can change by date. What I took from it: build the table around the question you ask most, which here is what a room costs on a given night.
2. I couldn't work out when the idempotency key should refresh. A double click and a guest who changed their dates both send a request, and the server has to treat them differently. My design stores a request hash with each booking. If the details are the same, the same key is reused and the server returns the existing booking. If the details change, the hash changes and the guest gets a new key. The key tells the server whether this is the same attempt, and the hash tells it whether the request is the same.

## 4. My N list

Things I couldn't do on my own in this phase:

1. I couldn't figure out how I can make the promotions table and have the table only store the rules. I thought I would do the rule calculation in the backend, but then each new promotion would require a backend logic change.
2. I couldn't figure out how to do the setup commands in the project root as well as learning how to use concurrently to run the back-end as well as the front-end server.
3. I couldn't figure out when will I update the idempotency key. I knew I had to distinguish between a genuine attempt and a double click or a double request sent to the back end. For this I had to understand how will I track and distinguish. So for that I learned how I can use the hash of the details to track if a detail has changed and will it require a new idempotency key.
