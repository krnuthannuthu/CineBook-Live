import React from 'react'
import './SeatSelector.css'

// Interactive seat-selection UI (extra feature from brief section 6).
// Purely a visual aid: the number of seats it produces feeds the same
// "seatsBooked" field that the manual input does, so the mandatory booking
// payload shape is unaffected whether a user picks seats here or types a number.
//
// `bookedSeats` (optional) marks seats already taken for the currently
// selected showtime - fetched from the backend per-showtime seat map, so the
// same grid correctly shows different availability for different showtimes.
const ROWS = ['A', 'B', 'C', 'D', 'E']
const SEATS_PER_ROW = 10

export default function SeatSelector({ selected, onChange, maxSeats = 10, bookedSeats = [] }) {
  const toggleSeat = (seatId) => {
    if (bookedSeats.includes(seatId)) return
    if (selected.includes(seatId)) {
      onChange(selected.filter((s) => s !== seatId))
    } else {
      if (selected.length >= maxSeats) return
      onChange([...selected, seatId])
    }
  }

  return (
    <div className="seat-selector">
      <div className="seat-screen">SCREEN</div>
      <div className="seat-grid">
        {ROWS.map((row) => (
          <div className="seat-row" key={row}>
            <span className="seat-row-label">{row}</span>
            {Array.from({ length: SEATS_PER_ROW }).map((_, i) => {
              const seatId = `${row}${i + 1}`
              const isSelected = selected.includes(seatId)
              const isBooked = bookedSeats.includes(seatId)
              return (
                <button
                  type="button"
                  key={seatId}
                  className={`seat ${isSelected ? 'selected' : ''} ${isBooked ? 'booked' : ''}`}
                  onClick={() => toggleSeat(seatId)}
                  disabled={isBooked}
                  title={isBooked ? `${seatId} (already booked)` : seatId}
                >
                  {i + 1}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <div className="seat-legend">
        <span><i className="seat-swatch" /> Available</span>
        <span><i className="seat-swatch selected" /> Selected</span>
        {bookedSeats.length > 0 && <span><i className="seat-swatch booked" /> Booked</span>}
      </div>
    </div>
  )
}
