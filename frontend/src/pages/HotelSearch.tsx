import { Link } from "react-router-dom";
import type { Hotel } from "../types";


interface HotelSearchProps {
    hotel: Hotel;
}

export default function HotelSearch({ hotel }: HotelSearchProps) {
    return (
        <div>
            <Link to="/hotels">Back to Hotels</Link>
            <h1>{hotel.name}</h1>
            <img src={hotel.logo_url} alt={`${hotel.name} logo`} width="100" />
            <p>Max Stay Nights: {hotel.max_stay_nights}</p>
            <p>Max Rooms per Booking: {hotel.max_rooms_per_booking}</p>
        </div>
    );
}