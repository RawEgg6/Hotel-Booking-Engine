# Phase 2 notes

## 1. Expected before I built it

Commit this before the code. For every Why: High item:

- Item: Availability. Show a room type only when the requested rooms are available on every night of the stay, and rooms × max guests per room ≥ guests.
  Expected result:

  **Business rules**
  - A night is a date from check-in up to, but not including, check-out.
  - A room type is available for the stay only if, on every one of those nights, rooms_offered minus rooms_booked is at least the rooms requested.
  - The room type must also hold everyone: rooms requested × max_guests ≥ guests.

  **How I expect it to work**
  - The backend takes the hotel, the check-in, checkout, rooms and guests and validates them first. Then it reads the table room inventory for that hotels room types for each night of the day if a room type doesn't have even one of the nights, it will not be returned to the response. The queries filter by hotel's ID so none of hotel A's customers see hotel B's rooms. If there are no rooms available, it sends an empty list and the page should display that no rooms are available.

  **Tests that would prove it**
  - A 3-night stay where only the middle night is full: the room type is not returned.
  - A stay where every night has enough rooms: the room type is returned.
  - A search for 2 rooms when only 1 is free on a night: the room type is not returned.
  - A search for 5 guests in 2 rooms that hold 2 each (4 in total): the room type is not returned.
  - Searching Hotel B returns none of Hotel A's room types.

- Item: Price. The total price is the sum of each night's rate, times the number of rooms.
  Expected result:

  **Business rules**
  - Each night's rate is the price on that night's room_inventory row, in paise.
  - Total = (sum of the nightly prices from check-in up to, but not including, check-out) × rooms.
  - The check-out night is not charged.

  **How I expect it to work**
  - The backend, in the service layer, adds up the nightly prices and multiplies by rooms, using whole integers. The frontend only displays the total(in ₹) the backend returns and does not calculate its own.

  **Tests that would prove it**
  - looking at actual row wise price in the DB for the rooms and days we are booking it for and then calculating it manually and seeing if it matches the calculation the frontend displays.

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

- i didn't understand how I could send error codes from the service to the controller for the search function. I understood I needed to make a app error class which extends the existing error class which can only contain a message to have it contain a status code as well.

## 5. Feedback log (from Phase 2 on)

Feedback I got on the last phase, and what I changed:

-
