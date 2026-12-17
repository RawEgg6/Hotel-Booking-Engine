import { Link, useSearchParams } from "react-router-dom";
import type { Hotel, SearchParams } from "../types";
import { useState } from "react";
import { validateSearchParams } from "../validateSearch"

interface HotelSearchProps {
    hotel: Hotel;
}

export default function HotelSearch({ hotel }: HotelSearchProps) {
    const [searchParams, setSearchParams] = useSearchParams();
    
    const [checkInDate, setCheckInDate] = useState<string>(searchParams.get("check_in_date") ?? "");
    const [checkOutDate, setCheckOutDate] = useState<string>(searchParams.get("check_out_date") ?? "");
    const [noOfRooms, setNoOfRooms] = useState<string>(searchParams.get("no_of_rooms") ?? "1");
    const [noOfGuests, setNoOfGuests] = useState<string>(searchParams.get("no_of_guests") ?? "1");
    const [message, setMessage] = useState<string | null>(null);

    function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const params: SearchParams = {
            check_in_date: checkInDate,
            check_out_date: checkOutDate,
            no_of_rooms: Number(noOfRooms),
            no_of_guests: Number(noOfGuests),
        };

        const error = validateSearchParams(params, hotel);
        setMessage(error);
        if (error) return;

        setSearchParams({
            check_in_date: checkInDate,
            check_out_date: checkOutDate,
            no_of_rooms: noOfRooms,
            no_of_guests: noOfGuests,
        });
    }

    return (
        <div>
            <Link to="/hotels">Back to Hotels</Link>
            <h1>{hotel.name}</h1>
            <img src={hotel.logo_url} alt={`${hotel.name} logo`} width="100" />
            <p>Max Stay Nights: {hotel.max_stay_nights}</p>
            <p>Max Rooms per Booking: {hotel.max_rooms_per_booking}</p>
            <form onSubmit={handleSubmit}>
                <label>
                    Check-in Date:
                    <input type="date" value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} />
                </label>
                <br />
                <label>
                    Check-out Date:
                    <input type="date" value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} />
                </label>
                <br />
                <label>
                    Number of Rooms:
                    <input type="number" min="1" max={hotel.max_rooms_per_booking} value={noOfRooms} onChange={(e) => setNoOfRooms(e.target.value)} />
                </label>
                <br />
                <label>
                    Number of Guests:
                    <input type="number" min="1" value={noOfGuests} onChange={(e) => setNoOfGuests(e.target.value)} />
                </label>
                <br />
                {message && <p style={{ color: 'red' }}>{message}</p>}
                <button type="submit">Search</button>
            </form>
        </div>
    );
}