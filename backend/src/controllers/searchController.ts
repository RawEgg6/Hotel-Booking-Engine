import type { Request, Response } from "express";
import { searchAvailableRooms } from "../services/searchService.js";
import { AppError } from "../error.js";

export async function searchRooms(req: Request, res: Response) {
    const hotelId = Number(req.params.hotel_id);
    const { check_in_date, check_out_date, no_of_rooms, no_of_guests } = req.query;

    const checkInDate = String(check_in_date);
    const checkOutDate = String(check_out_date);
    const noOfRooms = Number(no_of_rooms);
    const noOfGuests = Number(no_of_guests);

    try {
        const availableRooms = await searchAvailableRooms(hotelId, checkInDate, checkOutDate, noOfRooms, noOfGuests);
        res.json(availableRooms);
    } catch (error) {
        if (error instanceof AppError) {
            res.status(error.statusCode).json({ error: error.message });
        } else {
            console.error("Unexpected error during room search:", error);
            res.status(500).json({ error: "An unexpected error occurred" });
        }
    }
}