import type { Hotel, SearchParams } from "./types"

export function validateSearchParams(params: SearchParams, hotel: Hotel) {
    const { check_in_date, check_out_date, no_of_rooms, no_of_guests } = params;
    const { max_stay_nights, max_rooms_per_booking } = hotel;

    if (!check_in_date || !check_out_date) {
        return ("Check-in and check-out dates are required");
    }

    if (no_of_guests < 1 || !Number.isInteger(no_of_guests)) {
        return ("Number of guests must be a whole number, at least 1");
    }

    if (no_of_rooms < 1 || !Number.isInteger(no_of_rooms)) {
        return ("Number of rooms must be a whole number, at least 1");
    }

    if (check_out_date <= check_in_date) {
        return ("Check-out date must be after check-in date");
    }

    if (check_in_date < new Date().toLocaleDateString("en-CA")) {
        return ("Check-in date cannot be in the past");
    }

    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);
    const stayDuration = (checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24);

    if (stayDuration > max_stay_nights) {
        return (`Stay duration exceeds maximum allowed of ${max_stay_nights} nights`);
    }

    if (no_of_rooms > max_rooms_per_booking) {
        return (`Number of rooms exceeds maximum allowed per booking of ${max_rooms_per_booking}`);
    }

    return null;
}