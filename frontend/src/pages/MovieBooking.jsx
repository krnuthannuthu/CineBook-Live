import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import SeatSelector from '../components/SeatSelector.jsx'
import { movies, getMovieBySlug, DEMO_UNIT_PRICE } from '../data/movies.js'
import { createBooking } from '../services/bookingService.js'
import { getShowtimesFor, getSeatMapFor, formatShowTimeLabel } from '../services/showtimeService.js'
import { getBookingWindow } from '../utils/dateWindow.js'
import './MovieBooking.css'

const TOTAL_SEATS = 50 // 5 rows x 10 seats, matches SeatSelector's grid

export default function MovieBooking({ pushToast }) {
  const { movieSlug } = useParams()
  const navigate = useNavigate()
  const initialMovie = movieSlug ? getMovieBySlug(movieSlug) : movies[0]

  const bookingWindow = getBookingWindow() // { today, maxDate, dates } - Asia/Kolkata, re-evaluated on every render

  const [selectedMovie, setSelectedMovie] = useState(initialMovie || movies[0])
  const [customerName, setCustomerName] = useState('')
  const [showDate, setShowDate] = useState(bookingWindow.today)

  // Real, database-backed showtimes for the selected movie + date (replaces the
  // old hardcoded hourly TIME_SLOTS list).
  const [showtimes, setShowtimes] = useState([])
  const [showtimesLoading, setShowtimesLoading] = useState(false)
  const [showtimesMessage, setShowtimesMessage] = useState('')
  const [selectedShowtimeId, setSelectedShowtimeId] = useState('')

  // Seat availability for the selected showtime specifically - different
  // showtimes (even same movie, same day) have independent seat maps.
  const [bookedSeats, setBookedSeats] = useState([])
  const [seatsLoading, setSeatsLoading] = useState(false)

  const [seatMode, setSeatMode] = useState('seats') // 'seats' (interactive) or 'manual'
  const [selectedSeats, setSelectedSeats] = useState([])
  const [manualSeats, setManualSeats] = useState(1)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (movieSlug) {
      const m = getMovieBySlug(movieSlug)
      if (m) setSelectedMovie(m)
    }
  }, [movieSlug])

  // STEP 2/3: whenever the movie or the date changes, reload the real showtimes
  // for that exact combination and clear whatever showtime/seats were picked
  // before (they no longer apply).
  useEffect(() => {
    setSelectedShowtimeId('')
    setSelectedSeats([])
    setBookedSeats([])
    setShowtimesMessage('')

    if (!selectedMovie || !showDate) {
      setShowtimes([])
      return
    }

    let cancelled = false
    setShowtimesLoading(true)
    getShowtimesFor(selectedMovie.slug, showDate)
      .then((list) => {
        if (cancelled) return
        setShowtimes(list || [])
        if (!list || list.length === 0) {
          setShowtimesMessage('No shows available for this movie on the selected date.')
        }
      })
      .catch((err) => {
        if (cancelled) return
        setShowtimes([])
        setShowtimesMessage('No shows available for this movie on the selected date.')
        pushToast(err.message || 'Could not load showtimes. Is the backend running?', 'error')
      })
      .finally(() => {
        if (!cancelled) setShowtimesLoading(false)
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMovie?.slug, showDate])

  // STEP 6: once a specific showtime is chosen, load seat availability for
  // THAT showtime only - booking seats here never affects any other showtime.
  useEffect(() => {
    setSelectedSeats([])

    if (!selectedShowtimeId) {
      setBookedSeats([])
      return
    }

    let cancelled = false
    setSeatsLoading(true)
    getSeatMapFor(selectedShowtimeId)
      .then((seatMap) => {
        if (!cancelled) setBookedSeats((seatMap && seatMap.bookedSeats) || [])
      })
      .catch((err) => {
        if (!cancelled) {
          setBookedSeats([])
          pushToast(err.message || 'Could not load seat availability.', 'error')
        }
      })
      .finally(() => {
        if (!cancelled) setSeatsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [selectedShowtimeId])

  const availableSeatCount = TOTAL_SEATS - bookedSeats.length
  const seatsBooked = seatMode === 'seats' ? selectedSeats.length : Number(manualSeats) || 0
  const totalAmount = seatsBooked * DEMO_UNIT_PRICE
  const selectedShowtime = showtimes.find((s) => String(s.showtimeId) === String(selectedShowtimeId))

  const validate = () => {
    const e = {}
    if (!customerName.trim()) e.customerName = 'Please enter your name'
    if (!selectedMovie) e.movie = 'Please select a movie'
    if (!showDate) e.showDate = 'Please select a show date'
    if (!selectedShowtimeId) e.showTime = 'Please select a show time'
    if (!seatsBooked || seatsBooked <= 0) e.seats = 'Select at least 1 seat'
    if (selectedShowtimeId && seatsBooked > availableSeatCount) {
      e.seats = `Only ${availableSeatCount} seat(s) left for this showtime`
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      const dto = {
        customerName: customerName.trim(),
        movieName: selectedMovie.name,
        showDate,
        showTime: selectedShowtime ? selectedShowtime.showTime : '',
        seatsBooked,
        showtimeId: selectedShowtimeId ? Number(selectedShowtimeId) : null,
        seatNumbers: seatMode === 'seats' ? selectedSeats : null,
      }
      const created = await createBooking(dto)
      pushToast('Booking confirmed!', 'success')
      navigate(`/confirmation/${created.bookingId}`)
    } catch (err) {
      pushToast(err.message || 'Could not create booking. Is the backend running?', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container booking-page">
      <h2 className="section-title">Book Your Tickets</h2>

      <div className="booking-layout">
        <div className="booking-poster-col">
          {selectedMovie && (
            <div className="panel booking-poster-card">
              <img src={selectedMovie.poster} alt={selectedMovie.name} />
              <div style={{ padding: 16 }}>
                <h3 style={{ color: 'var(--cb-text)', marginBottom: 6 }}>{selectedMovie.name}</h3>
                <p className="muted" style={{ fontSize: '0.85rem', marginBottom: 10 }}>{selectedMovie.synopsis}</p>
                <p className="gold-text" style={{ fontWeight: 700 }}>
                  &#9733; {selectedMovie.rating}/10
                </p>
              </div>
            </div>
          )}
        </div>

        <form className="panel booking-form-card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Customer Name</label>
            <input
              className={`form-input ${errors.customerName ? 'has-error' : ''}`}
              placeholder="Enter your name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
            {errors.customerName && <span className="form-error">{errors.customerName}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Movie Name</label>
            <select
              className={`form-select ${errors.movie ? 'has-error' : ''}`}
              value={selectedMovie?.slug || ''}
              onChange={(e) => setSelectedMovie(getMovieBySlug(e.target.value))}
            >
              <option value="">Select a movie</option>
              {movies.map((m) => (
                <option key={m.slug} value={m.slug}>{m.name}</option>
              ))}
            </select>
            {errors.movie && <span className="form-error">{errors.movie}</span>}
          </div>

          <div className="flex gap-16">
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Show Date</label>
              <input
                type="date"
                className={`form-input ${errors.showDate ? 'has-error' : ''}`}
                value={showDate}
                min={bookingWindow.today}
                max={bookingWindow.maxDate}
                onChange={(e) => setShowDate(e.target.value)}
              />
              {errors.showDate && <span className="form-error">{errors.showDate}</span>}
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Show Time</label>
              <select
                className={`form-select ${errors.showTime ? 'has-error' : ''}`}
                value={selectedShowtimeId}
                onChange={(e) => setSelectedShowtimeId(e.target.value)}
                disabled={showtimesLoading || showtimes.length === 0}
              >
                <option value="">
                  {showtimesLoading ? 'Loading showtimes...' : 'Select time'}
                </option>
                {showtimes.map((st) => (
                  <option key={st.showtimeId} value={st.showtimeId}>
                    {formatShowTimeLabel(st.showTime)}
                  </option>
                ))}
              </select>
              {errors.showTime && <span className="form-error">{errors.showTime}</span>}
              {!showtimesLoading && showtimesMessage && (
                <span className="muted" style={{ fontSize: '0.8rem', display: 'block', marginTop: 6 }}>
                  {showtimesMessage}
                </span>
              )}
            </div>
          </div>

          <div className="form-group">
            <div className="flex-between" style={{ marginBottom: 10 }}>
              <label className="form-label">Number of Seats</label>
              <div className="seat-mode-toggle">
                <button type="button" className={seatMode === 'seats' ? 'active' : ''} onClick={() => setSeatMode('seats')}>Pick Seats</button>
                <button type="button" className={seatMode === 'manual' ? 'active' : ''} onClick={() => setSeatMode('manual')}>Enter Number</button>
              </div>
            </div>
            {seatMode === 'seats' ? (
              <SeatSelector selected={selectedSeats} onChange={setSelectedSeats} bookedSeats={bookedSeats} />
            ) : (
              <input
                type="number"
                min="1"
                className={`form-input ${errors.seats ? 'has-error' : ''}`}
                placeholder="Enter number of seats"
                value={manualSeats}
                onChange={(e) => setManualSeats(e.target.value)}
              />
            )}
            {selectedShowtimeId && !seatsLoading && (
              <span className="muted" style={{ fontSize: '0.8rem', display: 'block', marginTop: 6 }}>
                {availableSeatCount} of {TOTAL_SEATS} seats available for this showtime
              </span>
            )}
            {errors.seats && <span className="form-error">{errors.seats}</span>}
          </div>

          <div className="booking-summary">
            <div className="flex-between">
              <span className="muted">Ticket Price</span>
              <span>&#8377;{DEMO_UNIT_PRICE.toFixed(2)} / seat</span>
            </div>
            <div className="flex-between">
              <span className="muted">Seats</span>
              <span>{seatsBooked}</span>
            </div>
            <div className="flex-between booking-summary-total">
              <span>Total Amount</span>
              <span className="gold-text">&#8377;{totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Confirming...' : 'Confirm Booking \u2192'}
          </button>
        </form>
      </div>
    </div>
  )
}
