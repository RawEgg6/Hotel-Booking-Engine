// Seed input only. The app itself reads hotels, settings and prices from the database.
// All prices are in paise (₹1 = 100 paise). weekendDays uses JS day numbers: 0 = Sunday ... 6 = Saturday.

export interface SeedRoomType {
    name: string;
    description: string;
    maxGuests: number;
    weekdayRate: number;
    weekendRate: number;
    roomsOffered: number;
}

export interface SeedHotel {
    name: string;
    logoUrl: string;
    maxStayNights: number;
    maxRoomsPerBooking: number;
    weekendDays: number[];
    roomTypes: SeedRoomType[];
}

export const seedHotels: SeedHotel[] = [
    {
        name: "The Grand Budapest Hotel",
        logoUrl: "/logos/grand-budapest.svg",
        maxStayNights: 14,
        maxRoomsPerBooking: 4,
        weekendDays: [5, 6],
        roomTypes: [
            {
                name: "Standard Room",
                description: "Cosy room with a garden view",
                maxGuests: 2,
                weekdayRate: 450000,
                weekendRate: 540000,
                roomsOffered: 8,
            },
            {
                name: "Deluxe Room",
                description: "Spacious room with a balcony",
                maxGuests: 3,
                weekdayRate: 750000,
                weekendRate: 900000,
                roomsOffered: 5,
            },
            {
                name: "Presidential Suite",
                description: "Top-floor suite with a private lounge",
                maxGuests: 4,
                weekdayRate: 1800000,
                weekendRate: 2160000,
                roomsOffered: 2,
            },
        ],
    },
    {
        name: "The Overlook Hotel",
        logoUrl: "/logos/overlook.svg",
        maxStayNights: 7,
        maxRoomsPerBooking: 2,
        weekendDays: [6, 0],
        roomTypes: [
            {
                name: "Standard Room",
                description: "Quiet room near the lobby",
                maxGuests: 2,
                weekdayRate: 300000,
                weekendRate: 345000,
                roomsOffered: 10,
            },
            {
                name: "Mountain View Room",
                description: "Room facing the snowy peaks",
                maxGuests: 3,
                weekdayRate: 520000,
                weekendRate: 598000,
                roomsOffered: 6,
            },
            {
                name: "Colorado Lounge Suite",
                description: "Large suite with a fireplace",
                maxGuests: 5,
                weekdayRate: 1250000,
                weekendRate: 1437500,
                roomsOffered: 2,
            },
        ],
    },
];
