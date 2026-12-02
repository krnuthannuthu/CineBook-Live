import React from 'react'
import { useNavigate } from 'react-router-dom'
import './MovieCard.css'

export default function MovieCard({ movie }) {
  const navigate = useNavigate()
  return (
    <div className="movie-card" onClick={() => navigate(`/booking/${movie.slug}`)}>
      <div className="movie-card-poster">
        <img src={movie.poster} alt={`${movie.name} poster`} loading="lazy" />
        <span className="movie-card-rating">
          <img src="/icons/star.svg" alt="" width="14" height="14" />
          {movie.rating}
        </span>
      </div>
      <div className="movie-card-body">
        <h4 className="movie-card-title">{movie.name}</h4>
        <p className="muted movie-card-meta">{movie.genre} &middot; {movie.duration}</p>
        <button className="btn btn-primary btn-sm movie-card-btn">Book Tickets</button>
      </div>
    </div>
  )
}
