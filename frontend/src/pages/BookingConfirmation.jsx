import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import ErrorState from '../components/ErrorState.jsx'
import { getBookingById } from '../services/bookingService.js'
import './BookingConfirmation.css'

export default function BookingConfirmation() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    getBookingById(bookingId)
      .then((data) => { if (active) setBooking(data) })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [bookingId])

  if (loading) return <div className="container"><LoadingSpinner label="Loading your booking..." /></div>
  if (error) return <div className="container"><ErrorState message={error} /></div>
  if (!booking) return null

  return (
    <div className="confirmation-page" style={{ backgroundImage: 'url(/backgrounds/confirmation-background.svg)' }}>
      <div className="container confirmation-inner">
        <div className="panel confirmation-card">
          <div className="confirmation-check">
            <img src="/icons/check-circle.svg" alt="" width="54" height="54" />
          </div>
          <h2 style={{ color: 'var(--cb-text)', marginBottom: 6 }}>Booking Confirmed!</h2>
          <p className="muted" style={{ marginBottom: 28 }}>Your ticket booking has been successfully completed.</p>

          <dl className="confirmation-details">
            <div><dt>Booking ID</dt><dd>#{booking.bookingId}</dd></div>
            <div><dt>Customer Name</dt><dd>{booking.customerName}</dd></div>
            <div><dt>Movie Name</dt><dd>{booking.movieName}</dd></div>
            <div><dt>Show Date</dt><dd>{booking.showDate}</dd></div>
            <div><dt>Show Time</dt><dd>{booking.showTime}</dd></div>
            <div><dt>Seats</dt><dd>{booking.seatsBooked}</dd></div>
            <div><dt>Total Amount</dt><dd className="gold-text">&#8377;{Number(booking.totalAmount).toFixed(2)}</dd></div>
          </dl>

          <div className="confirmation-actions">
            <button className="btn btn-primary" onClick={() => window.print()}>
              Print Ticket
            </button>
            <button className="btn btn-outline" onClick={() => navigate('/admin')}>
              View All Bookings
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
