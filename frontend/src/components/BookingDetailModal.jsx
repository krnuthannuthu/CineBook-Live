import React from 'react'

export default function BookingDetailModal({ booking, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 380 }}>
        <h3 style={{ color: 'var(--cb-text)', marginBottom: 18 }}>Booking #{booking.bookingId}</h3>
        <dl className="booking-detail-list">
          <div><dt>Customer</dt><dd>{booking.customerName}</dd></div>
          <div><dt>Movie</dt><dd>{booking.movieName}</dd></div>
          <div><dt>Show Date</dt><dd>{booking.showDate}</dd></div>
          <div><dt>Show Time</dt><dd>{booking.showTime}</dd></div>
          <div><dt>Seats</dt><dd>{booking.seatsBooked}</dd></div>
          <div><dt>Total Amount</dt><dd className="gold-text">&#8377;{Number(booking.totalAmount).toFixed(2)}</dd></div>
        </dl>
        <button className="btn btn-outline" style={{ width: '100%', marginTop: 10 }} onClick={onClose}>Close</button>
      </div>
    </div>
  )
}
