import { Link, useSearchParams } from "react-router-dom";
import type { Hotel, SearchParams, AvailableRoom } from "../types";
import { useState, useEffect } from "react";
import { validateSearchParams } from "../validateSearch"

interface HotelSearchProps {
    hotel: Hotel;
}

export default function HotelSearch({ hotel }: HotelSearchProps) {
    const [searchParams, setSearchParams] = useSearchParams();

    const checkIn = searchParams.get("check_in_date");
    const checkOut = searchParams.get("check_out_date");
    const rooms = searchParams.get("no_of_rooms") ?? "1";
    const guests = searchParams.get("no_of_guests") ?? "1";
    const sort = searchParams.get("sort");

    const [checkInDate, setCheckInDate] = useState<string>(checkIn ?? "");
    const [checkOutDate, setCheckOutDate] = useState<string>(checkOut ?? "");
    const [noOfRooms, setNoOfRooms] = useState<string>(rooms);
    const [noOfGuests, setNoOfGuests] = useState<string>(guests);
    const [message, setMessage] = useState<string | null>(null);

    const [availableRooms, setAvailableRooms] = useState<AvailableRoom[] | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!checkIn || !checkOut) {
            setAvailableRooms(null);
            setError(null);
            setLoading(false);
            return;
        }

        const params: SearchParams = {
            check_in_date: checkIn,
            check_out_date: checkOut,
            no_of_rooms: Number(rooms),
            no_of_guests: Number(guests),
        };

        const problem = validateSearchParams(params, hotel);
        if (problem) {
            setError(problem);
            setAvailableRooms(null);
            setLoading(false);
            return;
        }

        const controller = new AbortController();


        async function load() {
            setLoading(true);
            setError(null);
            try {
                const queryParams = new URLSearchParams({
                    check_in_date: params.check_in_date,
                    check_out_date: params.check_out_date,
                    no_of_rooms: String(params.no_of_rooms),
                    no_of_guests: String(params.no_of_guests),
                });
                const res = await fetch(`/api/hotels/${hotel.hotel_id}/search?${queryParams}`, { signal: controller.signal });
                if (!res.ok) {
                    const body = await res.json();
                    throw new Error(body.error || "Failed to fetch available rooms");
                }
                const data: AvailableRoom[] = await res.json();
                setAvailableRooms(data);
            } catch (err) {
                if (err instanceof DOMException && err.name === "AbortError") {
                    console.log("Fetch aborted");
                    return;
                }
                console.error("Error fetching available rooms:", err);
                setError(err instanceof Error ? err.message : "An unexpected error occurred");
                setAvailableRooms(null);
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        load();
        return () => {
            controller.abort();
        }
    }, [checkIn, checkOut, rooms, guests, hotel]);

    function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const params: SearchParams = {
            check_in_date: checkInDate,
            check_out_date: checkOutDate,
            no_of_rooms: Number(noOfRooms),
            no_of_guests: Number(noOfGuests),
        };

        const validationError = validateSearchParams(params, hotel);
        setMessage(validationError);
        if (validationError) return;

        setSearchParams({
            check_in_date: checkInDate,
            check_out_date: checkOutDate,
            no_of_rooms: noOfRooms,
            no_of_guests: noOfGuests,
            ...(sort ? { sort } : {}),
        });
    }

    const sortedRooms =  availableRooms && [...availableRooms].sort((a, b) => sort === "desc" ? b.total_price - a.total_price : a.total_price - b.total_price);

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
            {loading && <p>Loading available rooms...</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {!loading && availableRooms && availableRooms.length === 0 && <p>No available rooms found for the selected dates.</p>}
            {!loading && availableRooms && availableRooms.length > 0 && (
                <>
                <select
                    value={sort ?? "asc"}
                    onChange={(e) => {
                        const next = new URLSearchParams(searchParams);
                        next.set("sort", e.target.value);
                        setSearchParams(next);
                    }}
                >
                    <option value="asc">Price: low to high</option>
                    <option value="desc">Price: high to low</option>
                </select>
                <ul>
                    {sortedRooms?.map(room => (
                        <li key={room.room_type_id}>
                            <h3>{room.name}</h3>
                            <p>{room.description}</p>
                            <p>Total Price: ₹{(room.total_price / 100).toLocaleString("en-IN")}</p>
                        </li>
                    ))}
                </ul>
                </>
            )}
        </div>
    );
}