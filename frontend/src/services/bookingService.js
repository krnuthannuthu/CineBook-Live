import { api } from './api.js'

// Every function here maps 1:1 to a mandatory endpoint from the spec.
// No endpoint path, verb, or payload shape has been changed.

const BASE = '/v1/theatre-bookings'

export function createBooking(bookingDto) {
  // POST /api/v1/theatre-bookings -> 201
  return api.post(BASE, bookingDto)
}

export function getAllBookings() {
  // GET /api/v1/theatre-bookings -> 200
  return api.get(BASE)
}

export function getBookingById(id) {
  // GET /api/v1/theatre-bookings/{id} -> 200
  return api.get(`${BASE}/${id}`)
}

export function updateBooking(id, bookingDto) {
  // PUT /api/v1/theatre-bookings/{id} -> 200
  return api.put(`${BASE}/${id}`, bookingDto)
}

export function cancelBooking(id) {
  // DELETE /api/v1/theatre-bookings/{id} -> 204
  return api.del(`${BASE}/${id}`)
}

export function getReportByDate(showDate) {
  // GET /api/v1/theatre-bookings/reports/date?showDate=YYYY-MM-DD -> 200
  return api.get(`${BASE}/reports/date?showDate=${encodeURIComponent(showDate)}`)
}

export function getReportByMovie(movieName) {
  // GET /api/v1/theatre-bookings/reports/movie?movieName=... -> 200
  return api.get(`${BASE}/reports/movie?movieName=${encodeURIComponent(movieName)}`)
}

export function getReportByCustomer(customerName) {
  // GET /api/v1/theatre-bookings/reports/customer?customerName=... -> 200
  return api.get(`${BASE}/reports/customer?customerName=${encodeURIComponent(customerName)}`)
}
