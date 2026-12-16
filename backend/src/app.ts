import express from "express";
import { getHotels } from "./controllers/hotelController.js";
import { searchRooms } from "./controllers/searchController.js";

export const app = express();

app.get("/api/hotels", getHotels);

app.get("/api/hotels/:hotel_id/search", searchRooms);

