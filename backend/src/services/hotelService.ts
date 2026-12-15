import { findAllHotels, type Hotel } from "../repositories/hotelRepository.js";

export async function listHotels(): Promise<Hotel[]> {
    return findAllHotels();
}
