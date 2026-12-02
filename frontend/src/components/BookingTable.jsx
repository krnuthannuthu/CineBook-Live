import React from 'react'
import './BookingTable.css'

export default function BookingTable({ bookings, onEdit, onCancel, onView }) {
  if (!bookings.length) {
    return (
      <div className="booking-table-empty muted">
        No bookings found. Create one from the Booking page, or adjust your search.
      </div>
    )
  }

  return (
    <div className="booking-table-wrap">
      <table className="booking-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Booking ID</th>
            <th>Customer</th>
            <th>Movie</th>
            <th>Show Date</th>
            <th>Show Time</th>
            <th>Seats</th>
            <th>Total Amount</th>
            {(onEdit || onCancel || onView) && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {bookings.map((b, idx) => (
            <tr key={b.bookingId}>
              <td>{idx + 1}</td>
              <td>#{b.bookingId}</td>
              <td>{b.customerName}</td>
              <td>{b.movieName}</td>
              <td>{b.showDate}</td>
              <td>{b.showTime}</td>
              <td>{b.seatsBooked}</td>
              <td>&#8377;{Number(b.totalAmount).toFixed(2)}</td>
              {(onEdit || onCancel || onView) && (
                <td className="booking-table-actions">
                  {onView && (
                    <button className="btn btn-outline btn-sm" onClick={() => onView(b)}>View</button>
                  )}
                  {onEdit && (
                    <button className="btn btn-outline btn-sm" onClick={() => onEdit(b)}>Edit</button>
                  )}
                  {onCancel && (
                    <button className="btn btn-danger btn-sm" onClick={() => onCancel(b)}>Cancel</button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
