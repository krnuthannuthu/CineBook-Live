
import React, { useState } from 'react'
import { movies } from '../data/movies.js'
import './BookingFormModal.css'

function toDisplayTime(value) {
  if (!value) return ''

  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value)

  if (!match) return value

  const hour = Number(match[1])
  const suffix = hour >= 12 ? 'PM' : 'AM'

  return `${String(hour % 12 || 12).padStart(2, '0')}:${match[2]} ${suffix}`
}

function toApiTime(value) {
  const match = /^(0?[1-9]|1[0-2]):([0-5]\d)\s?(AM|PM)$/i.exec(value || '')

  if (!match) return value

  let hour = Number(match[1]) % 12

  if (match[3].toUpperCase() === 'PM') {
    hour += 12
  }

  return `${String(hour).padStart(2, '0')}:${match[2]}`
}

function getLocalToday() {
  const now = new Date()

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

// Ticket pricing based on seat row
function getSeatPrice(seat) {
  const row = seat.charAt(0).toUpperCase()

  if (row === 'A' || row === 'B') return 100
  if (row === 'C' || row === 'D') return 200
  if (row === 'E') return 300

  return 0
}

export default function BookingFormModal({
  booking,
  onClose,
  onSave,
  saving,
}) {
  const seatNumbers = Array.isArray(booking.seatNumbers)
    ? booking.seatNumbers
    : typeof booking.seatNumbers === 'string' && booking.seatNumbers.trim()
      ? booking.seatNumbers.split(',').map((seat) => seat.trim())
      : []

  const isSeatBasedBooking = Boolean(
    booking.showtimeId && seatNumbers.length > 0
  )

  const [form, setForm] = useState({
    customerName: booking.customerName || '',
    movieName: booking.movieName || '',
    showDate: booking.showDate || '',
    showTime: toDisplayTime(booking.showTime),
  })

  const [errors, setErrors] = useState({})

  const estimatedTotal = isSeatBasedBooking
    ? seatNumbers.reduce((total, seat) => total + getSeatPrice(seat), 0)
    : Number(booking.totalAmount || 0)

  const validate = () => {
    const newErrors = {}

    if (!form.customerName.trim()) {
      newErrors.customerName = 'Customer name is required'
    }

    if (!isSeatBasedBooking) {
      if (!form.movieName.trim()) {
        newErrors.movieName = 'Movie is required'
      }

      if (!form.showDate) {
        newErrors.showDate = 'Show date is required'
      }

      if (!form.showTime.trim()) {
        newErrors.showTime = 'Show time is required'
      }
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const submit = (event) => {
    event.preventDefault()

    if (!validate()) return

    onSave({
      customerName: form.customerName.trim(),
      movieName: booking.movieName,
      showDate: booking.showDate,
      showTime: booking.showTime,
      seatsBooked: Number(booking.seatsBooked),
      showtimeId: booking.showtimeId || null,
      seatNumbers,
      ...(!isSeatBasedBooking && {
        movieName: form.movieName,
        showDate: form.showDate,
        showTime: toApiTime(form.showTime),
      }),
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel panel"
        onClick={(event) => event.stopPropagation()}
      >
        <h3 style={{ color: 'var(--cb-text)', marginBottom: 18 }}>
          Edit Booking #{booking.bookingId}
        </h3>

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Customer Name</label>

            <input
              className={`form-input ${errors.customerName ? 'has-error' : ''}`}
              value={form.customerName}
              onChange={(event) =>
                setForm({ ...form, customerName: event.target.value })
              }
            />

            {errors.customerName && (
              <span className="form-error">{errors.customerName}</span>
            )}
          </div>

          {isSeatBasedBooking ? (
            <>
              <div className="form-group">
                <label className="form-label">Movie</label>
                <input
                  className="form-input"
                  value={booking.movieName}
                  disabled
                />
              </div>

              <div className="flex gap-16">
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Show Date</label>
                  <input
                    className="form-input"
                    value={booking.showDate}
                    disabled
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Show Time</label>
                  <input
                    className="form-input"
                    value={toDisplayTime(booking.showTime)}
                    disabled
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label">Movie</label>

                <select
                  className={`form-select ${errors.movieName ? 'has-error' : ''}`}
                  value={form.movieName}
                  onChange={(event) =>
                    setForm({ ...form, movieName: event.target.value })
                  }
                >
                  <option value="">Select a movie</option>

                  {movies.map((movie) => (
                    <option key={movie.slug} value={movie.name}>
                      {movie.name}
                    </option>
                  ))}

                  {!movies.find((movie) => movie.name === form.movieName) &&
                    form.movieName && (
                      <option value={form.movieName}>
                        {form.movieName}
                      </option>
                    )}
                </select>

                {errors.movieName && (
                  <span className="form-error">{errors.movieName}</span>
                )}
              </div>

              <div className="flex gap-16">
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Show Date</label>

                  <input
                    type="date"
                    className={`form-input ${errors.showDate ? 'has-error' : ''}`}
                    value={form.showDate}
                    min={getLocalToday()}
                    onChange={(event) =>
                      setForm({ ...form, showDate: event.target.value })
                    }
                  />

                  {errors.showDate && (
                    <span className="form-error">{errors.showDate}</span>
                  )}
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Show Time</label>

                  <input
                    className={`form-input ${errors.showTime ? 'has-error' : ''}`}
                    value={form.showTime}
                    onChange={(event) =>
                      setForm({ ...form, showTime: event.target.value })
                    }
                    placeholder="Example: 07:30 PM"
                  />

                  {errors.showTime && (
                    <span className="form-error">{errors.showTime}</span>
                  )}
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">
              {isSeatBasedBooking ? 'Selected Seats' : 'Seats Booked'}
            </label>

            <div className="form-input" style={{ minHeight: 42 }}>
              {seatNumbers.length > 0
                ? seatNumbers.join(', ')
                : `${booking.seatsBooked} seat(s)`}
            </div>

            <span className="muted" style={{ fontSize: '0.8rem' }}>
              Seat selection and seat count cannot be changed from this edit form.
            </span>
          </div>

          <p className="muted" style={{ fontSize: '0.85rem', marginBottom: 20 }}>
            Total Amount:{' '}
            <strong className="gold-text">
              &#8377;{estimatedTotal.toFixed(2)}
            </strong>
          </p>

          <div className="flex gap-16" style={{ justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
