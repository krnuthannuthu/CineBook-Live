
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import ErrorState from '../components/ErrorState.jsx'
import { getBookingById } from '../services/bookingService.js'
import './BookingConfirmation.css'

const ROW_PRICES = {
  A: 150,
  B: 150,
  C: 250,
  D: 250,
  E: 350,
}

export default function BookingConfirmation() {
  const { bookingId } = useParams()
  const navigate = useNavigate()

  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true

    setLoading(true)
    setError(null)

    getBookingById(bookingId)
      .then((data) => {
        if (active) setBooking(data)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [bookingId])

  if (loading) {
    return (
      <div className="container">
        <LoadingSpinner label="Loading your booking..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="container">
        <ErrorState message={error} />
      </div>
    )
  }

  if (!booking) return null

  const seatNumbers = Array.isArray(booking.seatNumbers)
    ? booking.seatNumbers
    : typeof booking.seatNumbers === 'string' && booking.seatNumbers.trim()
      ? booking.seatNumbers.split(',').map((seat) => seat.trim())
      : []

  const priceBreakdown = seatNumbers.reduce((result, seat) => {
    const row = seat.charAt(0)
    const price = ROW_PRICES[row] || 0

    result[row] = (result[row] || 0) + price
    return result
  }, {})

  return (
    <div
      className="confirmation-page"
      style={{
        backgroundImage: 'url(/backgrounds/confirmation-background.svg)',
      }}
    >
      <div className="container confirmation-inner">
        <div className="panel confirmation-card">
          <div className="confirmation-check">
            <img
              src="/icons/check-circle.svg"
              alt=""
              width="54"
              height="54"
            />
          </div>

          <h2 style={{ color: 'var(--cb-text)', marginBottom: 6 }}>
            Booking Confirmed!
          </h2>

          <p className="muted" style={{ marginBottom: 28 }}>
            Your ticket booking has been successfully completed.
          </p>

          <dl className="confirmation-details">
            <div>
              <dt>Booking ID</dt>
              <dd>#{booking.bookingId}</dd>
            </div>

            <div>
              <dt>Customer Name</dt>
              <dd>{booking.customerName}</dd>
            </div>

            <div>
              <dt>Movie Name</dt>
              <dd>{booking.movieName}</dd>
            </div>

            <div>
              <dt>Show Date</dt>
              <dd>{booking.showDate}</dd>
            </div>

            <div>
              <dt>Show Time</dt>
              <dd>{booking.showTime}</dd>
            </div>

            <div>
              <dt>Number of Seats</dt>
              <dd>{booking.seatsBooked}</dd>
            </div>

            <div>
              <dt>Selected Seats</dt>
              <dd>
                {seatNumbers.length > 0
                  ? seatNumbers.join(', ')
                  : 'Seat details not available'}
              </dd>
            </div>
          </dl>

          {seatNumbers.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <h4 style={{ color: 'var(--cb-text)', marginBottom: 12 }}>
                Seat Price Breakdown
              </h4>

              {Object.entries(priceBreakdown).map(([row, amount]) => (
                <div
                  key={row}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <span className="muted">
                    Row {row} (₹{ROW_PRICES[row]} per seat)
                  </span>

                  <strong>₹{amount}</strong>
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderTop: '1px solid var(--cb-border)',
              marginTop: 16,
              paddingTop: 14,
              fontSize: '1.05rem',
            }}
          >
            <strong>Total Amount</strong>

            <strong className="gold-text">
              ₹{Number(booking.totalAmount || 0).toFixed(2)}
            </strong>
          </div>

          <div className="confirmation-actions">
            <button
              className="btn btn-primary"
              onClick={() => window.print()}
            >
              Print Ticket
            </button>

            <button
              className="btn btn-outline"
              onClick={() => navigate('/admin')}
            >
              View All Bookings
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
