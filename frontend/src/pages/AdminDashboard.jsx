import React, { useEffect, useMemo, useState, useCallback } from 'react'
import StatCard from '../components/StatCard.jsx'
import BookingTable from '../components/BookingTable.jsx'
import BookingFormModal from '../components/BookingFormModal.jsx'
import BookingDetailModal from '../components/BookingDetailModal.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import ErrorState from '../components/ErrorState.jsx'
import { getAllBookings, updateBooking, cancelBooking } from '../services/bookingService.js'
import './AdminDashboard.css'

export default function AdminDashboard({ pushToast }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getAllBookings()
      setBookings(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Dashboard statistics are always derived from the bookings actually
  // returned by the backend - never hard-coded or substituted with frontend
  // sample data. With an empty database these all correctly show as 0.
  const stats = useMemo(() => {
    const totalBookings = bookings.length
    const totalRevenue = bookings.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0)
    const totalSeats = bookings.reduce((sum, b) => sum + Number(b.seatsBooked || 0), 0)
    return { totalBookings, totalRevenue, totalSeats }
  }, [bookings])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return bookings
    return bookings.filter(
      (b) => b.customerName.toLowerCase().includes(q) || b.movieName.toLowerCase().includes(q)
    )
  }, [bookings, search])

  const handleSave = async (form) => {
    setSaving(true)
    try {
      await updateBooking(editing.bookingId, form)
      pushToast('Booking updated successfully', 'success')
      setEditing(null)
      load()
    } catch (err) {
      pushToast(err.message || 'Could not update booking', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel booking #${booking.bookingId} for ${booking.customerName}?`)) return
    try {
      await cancelBooking(booking.bookingId)
      pushToast('Booking cancelled', 'success')
      load()
    } catch (err) {
      pushToast(err.message || 'Could not cancel booking', 'error')
    }
  }

  return (
    <div className="container admin-page">
      <h2 className="section-title">Admin Dashboard</h2>

      <div className="admin-stats">
        <StatCard icon="/icons/ticket.svg" label="Total Bookings" value={stats.totalBookings} />
        <StatCard icon="/icons/dashboard.svg" label="Total Revenue" value={`\u20B9${stats.totalRevenue.toFixed(2)}`} />
        <StatCard icon="/icons/seat.svg" label="Total Seats Booked" value={stats.totalSeats} />
      </div>

      <div className="panel admin-table-panel">
        <div className="flex-between admin-table-header">
          <h3 style={{ color: 'var(--cb-text)' }}>Booking Management</h3>
          <div className="search-bar admin-search">
            <img src="/icons/search.svg" alt="" width="16" height="16" />
            <input
              placeholder="Search by movie or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading && <LoadingSpinner label="Loading bookings..." />}
        {!loading && error && <ErrorState message={error} onRetry={load} />}
        {!loading && !error && (
          <BookingTable
            bookings={filtered}
            onEdit={(b) => setEditing(b)}
            onCancel={handleCancel}
            onView={(b) => setViewing(b)}
          />
        )}
      </div>

      {editing && (
        <BookingFormModal
          booking={editing}
          saving={saving}
          onClose={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
      {viewing && (
        <BookingDetailModal booking={viewing} onClose={() => setViewing(null)} />
      )}
    </div>
  )
}
