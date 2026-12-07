
import React from 'react'
import './SeatSelector.css'

const ROWS = ['A', 'B', 'C', 'D', 'E']
const SEATS_PER_ROW = 10

const ROW_PRICES = {
  A: 100,
  B: 100,
  C: 200,
  D: 200,
  E: 300,
}

export default function SeatSelector({
  selected = [],
  onChange,
  maxSeats = 10,
  bookedSeats = [],
  selectedPrice,
}) {
  const toggleSeat = (seatId) => {
    const row = seatId.charAt(0)

    if (ROW_PRICES[row] !== Number(selectedPrice)) return
    if (bookedSeats.includes(seatId)) return

    if (selected.includes(seatId)) {
      onChange(selected.filter((seat) => seat !== seatId))
      return
    }

    if (selected.length >= maxSeats) return

    onChange([...selected, seatId])
  }

  return (
    <div className="seat-selector">
      <div className="seat-screen">SCREEN</div>

      <div className="seat-grid">
        {ROWS.map((row) => {
          const rowPrice = ROW_PRICES[row]
          const rowEnabled = rowPrice === Number(selectedPrice)

          return (
            <div className="seat-row" key={row}>
              <span className="seat-row-label">{row}</span>

              {Array.from({ length: SEATS_PER_ROW }).map((_, index) => {
                const seatId = `${row}${index + 1}`
                const isSelected = selected.includes(seatId)
                const isBooked = bookedSeats.includes(seatId)

                return (
                  <button
                    type="button"
                    key={seatId}
                    className={`seat ${isSelected ? 'selected' : ''} ${
                      isBooked ? 'booked' : ''
                    }`}
                    onClick={() => toggleSeat(seatId)}
                    disabled={!rowEnabled || isBooked}
                    title={
                      isBooked
                        ? `${seatId} - Already booked`
                        : !rowEnabled
                        ? `${seatId} - Not in selected category`
                        : `${seatId} - ₹${rowPrice}`
                    }
                  >
                    {index + 1}
                  </button>
                )
              })}

              <span className="seat-row-price">₹{rowPrice}</span>
            </div>
          )
        })}
      </div>

      <div className="seat-legend">
        <span>
          <i className="seat-swatch" /> Available
        </span>

        <span>
          <i className="seat-swatch selected" /> Selected
        </span>

        {bookedSeats.length > 0 && (
          <span>
            <i className="seat-swatch booked" /> Booked
          </span>
        )}
      </div>
    </div>
  )
}
