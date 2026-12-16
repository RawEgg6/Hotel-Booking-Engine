import {findHotelSettingsById, type HotelSettings} from "../repositories/hotelRepository.js";
import {findInventoryForStay, type RoomNight} from "../repositories/searchRepository.js";
import { AppError } from "../error.js";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface AvailableRoom {
    room_type_id: number;
    name: string;
    description: string;
    total_price: number;
}

function isValidDate(text: string): boolean {
    if (!DATE_PATTERN.test(text)) return false;
    const date = new Date(text);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

export async function searchAvailableRooms(hotel_id: number, check_in_date: string, check_out_date: string, no_of_rooms: number, no_of_guests: number) {
    if (!Number.isInteger(hotel_id) || hotel_id < 1) {
        throw new AppError("Hotel not found", 404);
    }
    
    if (!isValidDate(check_in_date)) {
        throw new AppError("Invalid check-in date", 400);
    }

    if (!isValidDate(check_out_date)) {
        throw new AppError("Invalid check-out date", 400);
    }

    if (!Number.isInteger(no_of_guests) || no_of_guests < 1) {
        throw new AppError("Number of guests must be a whole number, at least 1", 400);
    }

    if (!Number.isInteger(no_of_rooms) || no_of_rooms < 1) {
        throw new AppError("Number of rooms must be a whole number, at least 1", 400);
    }

     if (check_out_date <= check_in_date) {
        throw new AppError("Check-out date must be after check-in date", 400);
    }

    if (check_in_date < new Date().toLocaleDateString("en-CA")) {
        throw new AppError("Check-in date cannot be in the past", 400);
    }

    const hotelSettings: HotelSettings | undefined = await findHotelSettingsById(hotel_id);
    
    if (!hotelSettings) {
        throw new AppError(`Hotel not found`, 404);
    }

    const { max_stay_nights, max_rooms_per_booking } = hotelSettings;


    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);
    const stayDuration = (checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24);

    if (stayDuration > max_stay_nights) {
        throw new AppError(`Stay duration exceeds maximum allowed of ${max_stay_nights} nights`, 400);
    }

    if (no_of_rooms > max_rooms_per_booking) {
        throw new AppError(`Number of rooms exceeds maximum allowed per booking of ${max_rooms_per_booking}`, 400);
    }

    const inventory: RoomNight[] = await findInventoryForStay(hotel_id, check_in_date, check_out_date);

    const roomsByType = new Map<number, RoomNight[]>()

    for (const roomNight of inventory) {
        if (!roomsByType.has(roomNight.room_type_id)) {
            roomsByType.set(roomNight.room_type_id, []);
        }
        roomsByType.get(roomNight.room_type_id)!.push(roomNight);
    }

    const availableRooms: AvailableRoom[] = [];

    for (const [roomTypeId, roomNights] of roomsByType) {
        if (roomNights.length !== stayDuration) {
            continue;
        }
        
        const enoughRooms = roomNights.every(night => night.rooms_offered - night.rooms_booked >= no_of_rooms)
        if (!enoughRooms) continue;

        const first = roomNights[0]; if (!first) continue;
        if (!(no_of_rooms * first.max_guests >= no_of_guests)) continue;
   
        const totalPrice = roomNights.reduce((sum, night) => sum + night.price, 0) * no_of_rooms;

        availableRooms.push({
            room_type_id: roomTypeId,
            name: first.name,
            description: first.description,
            total_price: totalPrice
        });
    }

    return availableRooms;
}