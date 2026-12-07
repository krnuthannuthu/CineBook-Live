import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MovieCard from '../components/MovieCard.jsx'
import { movies } from '../data/movies.js'
import './Home.css'

export default function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return movies
    return movies.filter(
      (m) => m.name.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q)
    )
  }, [query])

  return (
    <div>
      <section className="hero" style={{ backgroundImage: 'url(/banners/Golden-Cinema-Auditorium-Background.png)' }}>
        <div className="container hero-content">
          <span className="badge badge-demo" style={{ marginBottom: 14 }}>Now Booking &middot; Demo Catalog</span>
          <h1 className="hero-title">
            Your Favourite Movies.<br />
            <span className="gold-text">Just a Click Away!</span>
          </h1>
          <p className="hero-sub muted">
            Book tickets, choose your seats, and enjoy the movie experience.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/booking')}>
            Book Tickets &rarr;
          </button>
        </div>
      </section>

      <div className="container">
        <div className="search-bar">
          <img src="/icons/search.svg" alt="" width="18" height="18" />
          <input
            type="text"
            placeholder="Search movies by name or genre..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <h2 className="section-title">Now Showing</h2>
        <div className="movie-grid">
          {filtered.map((m) => (
            <MovieCard key={m.slug} movie={m} />
          ))}
          {filtered.length === 0 && (
            <p className="muted">No movies match "{query}".</p>
          )}
        </div>

        <h2 className="section-title">Quick Links</h2>
        <div className="quick-links">
          <button className="panel quick-link" onClick={() => navigate('/admin')}>
            <img src="/icons/dashboard.svg" alt="" width="26" height="26" />
            <div>
              <h4>Admin Dashboard</h4>
              <p className="muted">Manage all bookings</p>
            </div>
          </button>
          <button className="panel quick-link" onClick={() => navigate('/reports')}>
            <img src="/icons/report.svg" alt="" width="26" height="26" />
            <div>
              <h4>Reports</h4>
              <p className="muted">Date, movie & customer insights</p>
            </div>
          </button>
          <button className="panel quick-link" onClick={() => navigate('/booking')}>
            <img src="/icons/ticket.svg" alt="" width="26" height="26" />
            <div>
              <h4>Book Tickets</h4>
              <p className="muted">Reserve your seats now</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
