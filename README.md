# Hotel Booking Engine

## Stack

- Frontend: React + TypeScript (Vite)
- Backend: Node.js + TypeScript + Express
- Database: PostgreSQL

Needs Node.js 22+ and PostgreSQL 15+ running locally.

## Setup

Run once from the project root:

```
npm run setup
```

This installs dependencies, creates the `hotel_booking` database and `backend/.env`, runs the migrations and loads the seed data. If your Postgres needs a user or password, edit `DATABASE_URL` in `backend/.env` and run it again.

## Run

```
npm run dev
```

Frontend: http://localhost:5173. Backend: http://localhost:3000.
