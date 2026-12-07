import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import SeatSelector from '../components/SeatSelector.jsx'
import { movies, getMovieBySlug } from '../data/movies.js'
import { createBooking } from '../services/bookingService.js'
import {
  getShowtimesFor,
  getSeatMapFor,
  formatShowTimeLabel,
} from '../services/showtimeService.js'
import { getBookingWindow } from '../utils/dateWindow.js'
import './MovieBooking.css'

const TOTAL_SEATS = 50

const ROW_PRICES = {
  A: 100,
  B: 100,
  C: 200,
  D: 200,
  E: 300,
}

const PRICE_OPTIONS = [100, 200, 300]

export default function MovieBooking({ pushToast }) {
  const { movieSlug } = useParams()
  const navigate = useNavigate()
  const initialMovie = movieSlug ? getMovieBySlug(movieSlug) : movies[0]
  const bookingWindow = getBookingWindow()

  const [selectedMovie, setSelectedMovie] = useState(initialMovie || movies[0])
  const [customerName, setCustomerName] = useState('')
  const [showDate, setShowDate] = useState(bookingWindow.today)

  const [showtimes, setShowtimes] = useState([])
  const [showtimesLoading, setShowtimesLoading] = useState(false)
  const [showtimesMessage, setShowtimesMessage] = useState('')
  const [selectedShowtimeId, setSelectedShowtimeId] = useState('')

  const [bookedSeats, setBookedSeats] = useState([])
  const [seatsLoading, setSeatsLoading] = useState(false)

  const [selectedPrice, setSelectedPrice] = useState('')
  const [selectedSeats, setSelectedSeats] = useState([])

  const [step, setStep] = useState(1)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  // Allow letters and spaces only in customer name
  const handleCustomerNameChange = (event) => {
    const cleanedName = event.target.value.replace(/[^a-zA-Z\s]/g, '')
    setCustomerName(cleanedName)

    setErrors((previous) => ({
      ...previous,
      customerName: '',
    }))
  }

  useEffect(() => {
    if (movieSlug) {
      const movie = getMovieBySlug(movieSlug)
      if (movie) setSelectedMovie(movie)
    }
  }, [movieSlug])

  useEffect(() => {
    setSelectedShowtimeId('')
    setSelectedPrice('')
    setSelectedSeats([])
    setBookedSeats([])
    setStep(1)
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
          setShowtimesMessage(
            'No shows available for this movie on the selected date.'
          )
        }
      })
      .catch((err) => {
        if (cancelled) return

        setShowtimes([])
        setShowtimesMessage(
          'No shows available for this movie on the selected date.'
        )
        pushToast(
          err.message || 'Could not load showtimes. Is the backend running?',
          'error'
        )
      })
      .finally(() => {
        if (!cancelled) setShowtimesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [selectedMovie?.slug, showDate])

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
        if (!cancelled) {
          setBookedSeats((seatMap && seatMap.bookedSeats) || [])
        }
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

  const selectedShowtime = showtimes.find(
    (showtime) =>
      String(showtime.showtimeId) === String(selectedShowtimeId)
  )

  const availableSeatCount = TOTAL_SEATS - bookedSeats.length
  const seatsBooked = selectedSeats.length

  const totalAmount = selectedSeats.reduce((total, seat) => {
    return total + (ROW_PRICES[seat.charAt(0)] || 0)
  }, 0)

  const handlePriceChange = (event) => {
    setSelectedPrice(event.target.value)
    setSelectedSeats([])
    setErrors((previous) => ({
      ...previous,
      price: '',
      seats: '',
    }))
  }

  const handleContinue = async () => {
    const validationErrors = {}

    if (!customerName.trim()) {
      validationErrors.customerName = 'Please enter your name'
    } else if (!/^[a-zA-Z]+(?:\s+[a-zA-Z]+)*$/.test(customerName.trim())) {
      validationErrors.customerName =
        'Name must contain letters and spaces only'
    }

    if (!selectedMovie) {
      validationErrors.movie = 'Please select a movie'
    }

    if (!showDate) {
      validationErrors.showDate = 'Please select a show date'
    }

    if (!selectedShowtimeId) {
      validationErrors.showTime = 'Please select a show time'
    }

    if (!selectedPrice) {
      validationErrors.price = 'Please select a ticket price'
    }

    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) return

    setStep(2)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!selectedSeats.length) {
      setErrors((previous) => ({
        ...previous,
        seats: 'Please select at least one seat',
      }))
      return
    }

    if (selectedSeats.length > availableSeatCount) {
      setErrors((previous) => ({
        ...previous,
        seats: `Only ${availableSeatCount} seats are available`,
      }))
      return
    }

    const invalidSeat = selectedSeats.some(
      (seat) => ROW_PRICES[seat.charAt(0)] !== Number(selectedPrice)
    )

    if (invalidSeat) {
      setErrors((previous) => ({
        ...previous,
        seats: 'Please select seats from your chosen ticket category',
      }))
      return
    }

    setSubmitting(true)

    try {
      const bookingDto = {
        customerName: customerName.trim(),
        movieName: selectedMovie.name,
        showDate,
        showTime: selectedShowtime ? selectedShowtime.showTime : '',
        seatsBooked,
        showtimeId: Number(selectedShowtimeId),
        seatNumbers: selectedSeats,
      }

      const created = await createBooking(bookingDto)

      pushToast('Booking confirmed!', 'success')
      navigate(`/confirmation/${created.bookingId}`)
    } catch (err) {
      pushToast(
        err.message || 'Could not create booking. Is the backend running?',
        'error'
      )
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
                <h3
                  style={{
                    color: 'var(--cb-text)',
                    marginBottom: 6,
                  }}
                >
                  {selectedMovie.name}
                </h3>

                <p
                  className="muted"
                  style={{ fontSize: '0.85rem', marginBottom: 10 }}
                >
                  {selectedMovie.synopsis}
                </p>

                <p className="gold-text" style={{ fontWeight: 700 }}>
                  &#9733; {selectedMovie.rating}/10
                </p>
              </div>
            </div>
          )}
        </div>

        <form
          className="panel booking-form-card"
          onSubmit={handleSubmit}
        >
          {step === 1 ? (
            <>
              <h3 style={{ marginBottom: 18 }}>Step 1: Booking Details</h3>

              <div className="form-group">
                <label className="form-label">Customer Name</label>

                <input
                  type="text"
                  className={`form-input ${
                    errors.customerName ? 'has-error' : ''
                  }`}
                  placeholder="Enter your name"
                  value={customerName}
                  autoComplete="name"
                  onChange={handleCustomerNameChange}
                />

                {errors.customerName && (
                  <span className="form-error">
                    {errors.customerName}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Movie Name</label>

                <select
                  className={`form-select ${
                    errors.movie ? 'has-error' : ''
                  }`}
                  value={selectedMovie?.slug || ''}
                  onChange={(event) =>
                    setSelectedMovie(getMovieBySlug(event.target.value))
                  }
                >
                  <option value="">Select a movie</option>

                  {movies.map((movie) => (
                    <option key={movie.slug} value={movie.slug}>
                      {movie.name}
                    </option>
                  ))}
                </select>

                {errors.movie && (
                  <span className="form-error">{errors.movie}</span>
                )}
              </div>

              <div className="flex gap-16">
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Show Date</label>

                  <input
                    type="date"
                    className={`form-input ${
                      errors.showDate ? 'has-error' : ''
                    }`}
                    value={showDate}
                    min={bookingWindow.today}
                    max={bookingWindow.maxDate}
                    onChange={(event) => setShowDate(event.target.value)}
                  />

                  {errors.showDate && (
                    <span className="form-error">{errors.showDate}</span>
                  )}
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Show Time</label>

                  <select
                    className={`form-select ${
                      errors.showTime ? 'has-error' : ''
                    }`}
                    value={selectedShowtimeId}
                    onChange={(event) =>
                      setSelectedShowtimeId(event.target.value)
                    }
                    disabled={showtimesLoading || showtimes.length === 0}
                  >
                    <option value="">
                      {showtimesLoading
                        ? 'Loading showtimes...'
                        : 'Select time'}
                    </option>

                    {showtimes.map((showtime) => (
                      <option
                        key={showtime.showtimeId}
                        value={showtime.showtimeId}
                      >
                        {formatShowTimeLabel(showtime.showTime)}
                      </option>
                    ))}
                  </select>

                  {errors.showTime && (
                    <span className="form-error">{errors.showTime}</span>
                  )}

                  {!showtimesLoading && showtimesMessage && (
                    <span
                      className="muted"
                      style={{
                        fontSize: '0.8rem',
                        display: 'block',
                        marginTop: 6,
                      }}
                    >
                      {showtimesMessage}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Select Ticket Price
                </label>

                <select
                  className={`form-select ${
                    errors.price ? 'has-error' : ''
                  }`}
                  value={selectedPrice}
                  onChange={handlePriceChange}
                >
                  <option value="">Choose ticket price</option>

                  {PRICE_OPTIONS.map((price) => (
                    <option key={price} value={price}>
                      {price === 100
                        ? '₹100 - Rows A and B'
                        : price === 200
                        ? '₹200 - Rows C and D'
                        : '₹300 - Row E'}
                    </option>
                  ))}
                </select>

                {errors.price && (
                  <span className="form-error">{errors.price}</span>
                )}
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={handleContinue}
                disabled={showtimesLoading}
              >
                Continue to Seat Selection →
              </button>
            </>
          ) : (
            <>
              <h3 style={{ marginBottom: 8 }}>Step 2: Select Your Seats</h3>

              <p className="muted" style={{ marginBottom: 16 }}>
                Ticket category: ₹{selectedPrice} per seat
              </p>

              {seatsLoading ? (
                <p className="muted">Loading seat availability...</p>
              ) : (
                <SeatSelector
                  selected={selectedSeats}
                  onChange={(seats) => {
                    setSelectedSeats(seats)
                    setErrors((previous) => ({
                      ...previous,
                      seats: '',
                    }))
                  }}
                  bookedSeats={bookedSeats}
                  selectedPrice={Number(selectedPrice)}
                />
              )}

              {selectedShowtimeId && !seatsLoading && (
                <span
                  className="muted"
                  style={{
                    fontSize: '0.8rem',
                    display: 'block',
                    marginTop: 8,
                  }}
                >
                  {availableSeatCount} of {TOTAL_SEATS} seats available
                </span>
              )}

              {errors.seats && (
                <span className="form-error">{errors.seats}</span>
              )}

              <div className="booking-summary" style={{ marginTop: 18 }}>
                <div className="flex-between">
                  <span className="muted">Ticket Price</span>
                  <span>₹{selectedPrice} per seat</span>
                </div>

                <div className="flex-between">
                  <span className="muted">Selected Seats</span>
                  <span>
                    {selectedSeats.length
                      ? selectedSeats.join(', ')
                      : 'None'}
                  </span>
                </div>

                <div className="flex-between">
                  <span className="muted">Number of Seats</span>
                  <span>{seatsBooked}</span>
                </div>

                <div className="flex-between booking-summary-total">
                  <span>Total Amount</span>
                  <span className="gold-text">
                    ₹{totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex gap-16">
                <button
                  type="button"
                  className="btn"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setStep(1)
                    setErrors({})
                  }}
                >
                  ← Back
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                  disabled={submitting || seatsLoading}
                >
                  {submitting ? 'Confirming...' : 'Confirm Booking →'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  )
}