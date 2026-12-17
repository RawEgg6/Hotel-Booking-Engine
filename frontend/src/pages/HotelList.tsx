import { Link } from 'react-router-dom';
import type { Hotel } from "../types";

interface HotelListProps {
    hotels: Hotel[];
}

export default function HotelList({ hotels }: HotelListProps) {
    return (
        <>
        <h1>Hotels</h1>
        <ul>
            {hotels.map(hotel => (
            <li key={hotel.hotel_id}>
                <Link to={`/hotels/${hotel.hotel_id}`}>
                    <img src={hotel.logo_url} alt={`${hotel.name} logo`} width="50" />
                    {hotel.name}
                </Link>
            </li>
            ))}
        </ul>
        </>
    )
}