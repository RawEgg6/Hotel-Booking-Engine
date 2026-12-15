import express from "express";
import { getHotels } from "./controllers/hotelController.js";

export const app = express();

app.get("/api/hotels", getHotels);


