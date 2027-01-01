import type { Request, Response } from "express";
import { listHotels } from "../services/hotelService.js";

export async function getHotels(_req: Request, res: Response) {
    try {
        const hotels = await listHotels();
        res.json(hotels);
    } catch (error) {
        console.error("Error fetching hotels:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
} 