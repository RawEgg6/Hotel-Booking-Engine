import {pool} from "../db/pool.js";

export interface RoomNight {
    room_type_id: number;
    name: string;
    description: string;
    max_guests: number;
    date: string;
    price: number;
    rooms_offered: number;
    rooms_booked: number;
}

export async function findInventoryForStay(hotel_id: number, check_in_date: string, check_out_date: string): Promise<RoomNight[]> {
    const result = await pool.query<RoomNight>(
        `SELECT 
            rt.room_type_id, 
            rt.name, 
            rt.description, 
            rt.max_guests, 
            ri.date::text AS date, 
            ri.price, 
            ri.rooms_offered, 
            ri.rooms_booked
        FROM room_types rt JOIN room_inventory ri ON 
        rt.room_type_id = ri.room_type_id
        WHERE rt.hotel_id = $1
        AND ri.date >= $2
        AND ri.date < $3
        ORDER BY rt.room_type_id, ri.date`,
        [hotel_id, check_in_date, check_out_date]
    );

    return result.rows;
}