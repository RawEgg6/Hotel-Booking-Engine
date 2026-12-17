export interface Hotel {
    hotel_id: number;
    name: string;
    logo_url: string;
    max_stay_nights: number;
    max_rooms_per_booking: number;
}

export interface SearchParams {
    check_in_date: string;
    check_out_date: string;
    no_of_rooms: number;
    no_of_guests: number;
}

export interface AvailableRoom {
    room_type_id: number;
    name: string;
    description: string;
    total_price: number;
}