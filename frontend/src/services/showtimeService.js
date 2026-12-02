import { api } from './api.js'

// Thin wrappers around the new database-driven showtime endpoints. These are
// additive - bookingService.js (the original mandatory CRUD endpoints) is
// untouched.

const MOVIES_BASE = '/v1/movies'
const SHOWTIMES_BASE = '/v1/showtimes'
const BOOKING_WINDOW = '/v1/booking-window'

// GET /api/v1/movies -> [{ movieId, slug, name, active }]
export function getBackendMovies() {
  return api.get(MOVIES_BASE)
}

// GET /api/v1/booking-window -> { today, maxDate, allowedDates }
export function getBookingWindowFromServer() {
  return api.get(BOOKING_WINDOW)
}

// GET /api/v1/showtimes?movieSlug=...&date=YYYY-MM-DD -> [{ showtimeId, movieId, movieSlug, movieName, showDate, showTime }]
export function getShowtimesFor(movieSlug, date) {
  return api.get(`${SHOWTIMES_BASE}?movieSlug=${encodeURIComponent(movieSlug)}&date=${encodeURIComponent(date)}`)
}

// GET /api/v1/showtimes/{id}/seats -> { showtimeId, rows, seatsPerRow, bookedSeats }
export function getSeatMapFor(showtimeId) {
  return api.get(`${SHOWTIMES_BASE}/${showtimeId}/seats`)
}

// Backend returns "HH:mm:ss" or "HH:mm" for LocalTime - normalize + format to a
// friendly 12-hour label for the dropdown, e.g. "19:15:00" -> "7:15 PM".
export function formatShowTimeLabel(showTime) {
  if (!showTime) return ''
  const [hStr, mStr] = showTime.split(':')
  let hour = Number(hStr)
  const minute = mStr
  const suffix = hour >= 12 ? 'PM' : 'AM'
  hour = hour % 12
  if (hour === 0) hour = 12
  return `${hour}:${minute} ${suffix}`
}
