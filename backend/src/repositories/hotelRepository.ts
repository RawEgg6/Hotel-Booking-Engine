import {pool} from "../db/pool.js";

export interface Hotel {
    hotel_id: number;
    name: string;
    logo_url: string;
}

export interface HotelSettings {
    hotel_id: number;
    max_stay_nights: number;
    max_rooms_per_booking: number;
}

export async function findAllHotels(): Promise<Hotel[]> {
    const result = await pool.query<Hotel>("SELECT hotel_id, name, logo_url FROM hotels ORDER BY hotel_id");
    return result.rows;
}

export async function findHotelSettingsById(hotel_id: number): Promise<HotelSettings | undefined> {
    const result = await pool.query<HotelSettings>("SELECT hotel_id, max_stay_nights, max_rooms_per_booking FROM hotel_settings WHERE hotel_id = $1", [hotel_id]);
    return result.rows[0];
}