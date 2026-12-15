import {pool} from "../db/pool.js";

export interface Hotel {
    hotel_id: number;
    name: string;
    logo_url: string;
}

export async function findAllHotels(): Promise<Hotel[]> {
    const result = await pool.query<Hotel>("SELECT hotel_id, name, logo_url FROM hotels ORDER BY hotel_id");
    return result.rows;
}