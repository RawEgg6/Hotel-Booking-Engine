# Schema

```mermaid
erDiagram
    hotels ||--|| hotel_settings : "has one"
    hotels ||--o{ room_types : "offers"
    room_types ||--o{ room_inventory : "has one row per night"
    hotels ||--o{ bookings : "receives"
    room_types ||--o{ bookings : "booked as"

    hotels {
        int hotel_id PK
        string name UK
        string logo_url
    }
    hotel_settings {
        int hotel_id PK, FK
        int max_stay_nights
        int max_rooms_per_booking
    }
    room_types {
        int room_type_id PK
        int hotel_id FK
        string name "unique per hotel"
        text description
        int max_guests
    }
    room_inventory {
        int room_type_id PK, FK
        date date PK
        int price "paise"
        int rooms_offered
        int rooms_booked "never above rooms_offered"
    }
    bookings {
        int booking_id PK
        string booking_reference UK
        int hotel_id FK
        int room_type_id FK
        date check_in_date
        date check_out_date
        int num_rooms
        int num_guests
        int total_price "paise"
        string guest_name
        string guest_email
        string idempotency_key "unique per hotel"
        string request_hash
        timestamptz created_at
    }
```

Availability on a night is `rooms_offered - rooms_booked` on that night's `room_inventory` row. Promotion tables are not in this diagram because promotions are deferred to Phase 3.
