import { useState, useEffect } from 'react'
import { Route, Routes, Navigate, useParams, Link } from 'react-router-dom'
import './App.css'
import type { Hotel } from "./types"

import HotelList from './pages/HotelList'
import HotelSearch from './pages/HotelSearch'

function HotelRoute({ hotels }: { hotels: Hotel[] }) {
  const { hotelId } = useParams()
  const hotel = hotels.find(h => h.hotel_id === Number(hotelId))

  if (!hotel) {
    return (
      <>
        <h1>Hotel Not Found</h1>
        <Link to="/hotels">Back to Hotels</Link>
      </>
    )
  }
  return <HotelSearch hotel={hotel} />
}


function App() {

  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const response = await fetch('/api/hotels')
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data: Hotel[] = await response.json()
        setHotels(data)
      } catch (err) {
        console.error('Error fetching hotels:', err)
        setError('Failed to fetch hotels. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchHotels()
  }, [])

  
  if (loading) {
    return <div>Loading...</div>
  }

  if (error) {
    return <div>{error}</div>
  }

  if (hotels.length === 0) {
    return <div>No hotels available.</div>
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/hotels" replace />} />
      <Route path="/hotels" element={<HotelList hotels={hotels} />} />
      <Route path="/hotels/:hotelId" element={<HotelRoute hotels={hotels} />} />
    </Routes>
  )
}

export default App
