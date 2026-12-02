import React, { useState } from 'react'
import { movies, DEMO_UNIT_PRICE } from '../data/movies.js'
import './BookingFormModal.css'

const TIME_SLOTS = [
  '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
  '05:00 PM', '06:00 PM', '07:00 PM', '07:30 PM', '08:00 PM',
  '09:00 PM', '10:00 PM',
]

function toDisplayTime(value) {
  if (!value) return ''
  const twelveHour = /^(0?[1-9]|1[0-2]):([0-5]\\d)\\s?(AM|PM)$/i
  if (twelveHour.test(value)) {
    const match = value.match(twelveHour)
    return `${String(Number(match[1])).padStart(2, '0')}:${match[2]} ${match[3].toUpperCase()}`
  }
  const twentyFourHour = /^([01]\\d|2[0-3]):([0-5]\\d)$/.exec(value)
  if (!twentyFourHour) return value
  const hour = Number(twentyFourHour[1])
  const suffix = hour >= 12 ? 'PM' : 'AM'
  return `${String(hour % 12 || 12).padStart(2, '0')}:${twentyFourHour[2]} ${suffix}`
}

function toApiTime(value) {
  const match = /^(0?[1-9]|1[0-2]):([0-5]\\d)\\s?(AM|PM)$/i.exec(value || '')
  if (!match) return value
  let hour = Number(match[1]) % 12
  if (match[3].toUpperCase() === 'PM') hour += 12
  return `${String(hour).padStart(2, '0')}:${match[2]}`
}

function getLocalToday() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

// Used by the Admin Dashboard to edit an existing booking (PUT /{id}).
// TotalAmount shown here is a live client-side estimate for convenience only;
// the backend recalculates the authoritative TotalAmount from SeatsBooked x
// its own configured UnitPrice when the PUT request is processed.
export default function BookingFormModal({ booking, onClose, onSave, saving }) {
  const [form, setForm] = useState({
    customerName: booking.customerName,
    movieName: booking.movieName,
    showDate: booking.showDate,
    showTime: toDisplayTime(booking.showTime),
    seatsBooked: booking.seatsBooked,
  })
  const [errors, setErrors] = useState({})

  const estimatedTotal = (Number(form.seatsBooked) || 0) * DEMO_UNIT_PRICE

  const validate = () => {
    const e = {}
    if (!form.customerName.trim()) e.customerName = 'Customer name is required'
    if (!form.movieName.trim()) e.movieName = 'Movie is required'
    if (!form.showDate) e.showDate = 'Show date is required'
    if (!form.showTime.trim()) e.showTime = 'Show time is required'
    if (!form.seatsBooked || Number(form.seatsBooked) <= 0) e.seatsBooked = 'Seats must be greater than zero'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = (ev) => {
    ev.preventDefault()
    if (!validate()) return
    onSave({ ...form, showTime: toApiTime(form.showTime), seatsBooked: Number(form.seatsBooked) })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel panel" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ color: 'var(--cb-text)', marginBottom: 18 }}>Edit Booking #{booking.bookingId}</h3>
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Customer Name</label>
            <input
              className={`form-input ${errors.customerName ? 'has-error' : ''}`}
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            />
            {errors.customerName && <span className="form-error">{errors.customerName}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Movie</label>
            <select
              className={`form-select ${errors.movieName ? 'has-error' : ''}`}
              value={form.movieName}
              onChange={(e) => setForm({ ...form, movieName: e.target.value })}
            >
              <option value="">Select a movie</option>
              {movies.map((m) => (
                <option key={m.slug} value={m.name}>{m.name}</option>
              ))}
              {!movies.find((m) => m.name === form.movieName) && form.movieName && (
                <option value={form.movieName}>{form.movieName}</option>
              )}
            </select>
            {errors.movieName && <span className="form-error">{errors.movieName}</span>}
          </div>

          <div className="flex gap-16">
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Show Date</label>
              <input
                type="date"
                className={`form-input ${errors.showDate ? 'has-error' : ''}`}
                value={form.showDate}
                min={getLocalToday()}
                onChange={(e) => setForm({ ...form, showDate: e.target.value })}
              />
              {errors.showDate && <span className="form-error">{errors.showDate}</span>}
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Show Time</label>
              <select
                className={`form-select ${errors.showTime ? 'has-error' : ''}`}
                value={form.showTime}
                onChange={(e) => setForm({ ...form, showTime: e.target.value })}
              >
                <option value="">Select time</option>
                {Array.from(new Set([...TIME_SLOTS, form.showTime].filter(Boolean))).map((time) => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
              {errors.showTime && <span className="form-error">{errors.showTime}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Seats Booked</label>
            <input
              type="number"
              min="1"
              className={`form-input ${errors.seatsBooked ? 'has-error' : ''}`}
              value={form.seatsBooked}
              onChange={(e) => setForm({ ...form, seatsBooked: e.target.value })}
            />
            {errors.seatsBooked && <span className="form-error">{errors.seatsBooked}</span>}
          </div>

          <p className="muted" style={{ fontSize: '0.85rem', marginBottom: 20 }}>
            Estimated total: <strong className="gold-text">&#8377;{estimatedTotal.toFixed(2)}</strong> (server recalculates the final amount)
          </p>

          <div className="flex gap-16" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
