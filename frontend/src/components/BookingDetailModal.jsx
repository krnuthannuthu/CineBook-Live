
import React from 'react'

const ROW_PRICES = {
  A: 150,
  B: 150,
  C: 250,
  D: 250,
  E: 350,
}

export default function BookingDetailModal({ booking, onClose }) {
  const seatNumbers = Array.isArray(booking.seatNumbers)
    ? booking.seatNumbers
    : typeof booking.seatNumbers === 'string' && booking.seatNumbers.trim()
      ? booking.seatNumbers.split(',').map((seat) => seat.trim())
      : []

  const hasSelectedSeats = seatNumbers.length > 0

  const priceBreakdown = seatNumbers.reduce((result, seat) => {
    const row = seat.charAt(0)
    const price = ROW_PRICES[row] || 0

    result[row] = (result[row] || 0) + price
    return result
  }, {})

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel panel"
        onClick={(event) => event.stopPropagation()}
        style={{ maxWidth: 420 }}
      >
        <h3 style={{ color: 'var(--cb-text)', marginBottom: 18 }}>
          Booking #{booking.bookingId}
        </h3>

        <dl className="booking-detail-list">
          <div>
            <dt>Customer</dt>
            <dd>{booking.customerName}</dd>
          </div>

          <div>
            <dt>Movie</dt>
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
            <dt>Total Seats</dt>
            <dd>{booking.seatsBooked}</dd>
          </div>

          <div>
            <dt>Selected Seats</dt>
            <dd>
              {hasSelectedSeats
                ? seatNumbers.join(', ')
                : 'Seat details not available'}
            </dd>
          </div>
        </dl>

        {hasSelectedSeats && (
          <div style={{ marginTop: 16 }}>
            <h4 style={{ color: 'var(--cb-text)', marginBottom: 10 }}>
              Seat Price Breakdown
            </h4>

            {Object.entries(priceBreakdown).map(([row, amount]) => (
              <div
                key={row}
                className="flex-between"
                style={{ marginBottom: 7 }}
              >
                <span className="muted">
                  Row {row} (₹{ROW_PRICES[row]} per seat)
                </span>

                <strong className="gold-text">
                  ₹{amount}
                </strong>
              </div>
            ))}
          </div>
        )}

        <div
          className="flex-between"
          style={{
            borderTop: '1px solid var(--cb-border)',
            marginTop: 16,
            paddingTop: 14,
          }}
        >
          <strong>Total Amount</strong>

          <strong className="gold-text">
            ₹{Number(booking.totalAmount || 0).toFixed(2)}
          </strong>
        </div>

        <button
          className="btn btn-outline"
          style={{ width: '100%', marginTop: 18 }}
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  )
}
