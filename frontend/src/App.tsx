import { useState, useEffect } from 'react'
import './App.css'

export interface Hotel {
    hotel_id: number;
    name: string;
    logo_url: string;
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
    <div className="App">
      <h1>Hotels</h1>
      <ul>
        {hotels.map(hotel => (
          <li key={hotel.hotel_id}>
            <img src={hotel.logo_url} alt={`${hotel.name} logo`} width="50" />
            {hotel.name}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
