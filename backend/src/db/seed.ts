import {pool} from "./pool.js";
import {seedHotels} from "./seedData.js";


async function seedDatabase() {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await client.query("TRUNCATE TABLE hotels RESTART IDENTITY CASCADE;");
        for (const hotel of seedHotels) {
            const hotelResult = await client.query(
                `INSERT INTO hotels (name, logo_url) VALUES ($1, $2) RETURNING hotel_id`,
                [hotel.name, hotel.logoUrl]
            );
            const hotelId = hotelResult.rows[0].hotel_id;
            await client.query(
                `INSERT INTO hotel_settings (hotel_id, max_stay_nights, max_rooms_per_booking) VALUES ($1, $2, $3)`,
                [hotelId, hotel.maxStayNights, hotel.maxRoomsPerBooking]
            );
            for (const roomType of hotel.roomTypes) {
                const roomTypeResult = await client.query(
                    `INSERT INTO room_types (hotel_id, name, description, max_guests) VALUES ($1, $2, $3, $4) RETURNING room_type_id`,
                    [hotelId, roomType.name, roomType.description, roomType.maxGuests]
                );
                const roomTypeId = roomTypeResult.rows[0].room_type_id;

                for (let day = 0; day < 60; day++) {
                    const date = new Date();
                    date.setDate(date.getDate() + day);
                    const isWeekend = hotel.weekendDays.includes(date.getDay());
                    const rate = isWeekend ? roomType.weekendRate : roomType.weekdayRate;

                    await client.query(
                        `INSERT INTO room_inventory (room_type_id, date, price, rooms_offered) VALUES ($1, $2, $3, $4)`,
                        [roomTypeId, date.toLocaleDateString("en-CA"), rate, roomType.roomsOffered]
                    );
                }
            }
        }
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

seedDatabase().catch(error => {
    console.error("Error seeding database:", error);
    process.exitCode = 1;
}).finally(() => pool.end());