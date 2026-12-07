
import React, { useEffect, useMemo, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import BookingTable from '../components/BookingTable.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import ErrorState from '../components/ErrorState.jsx'
import {
  getReportByDate,
  getReportByMovie,
  getReportByCustomer
} from '../services/bookingService.js'
import { api } from '../services/api.js'
import './Reports.css'

const TABS = [
  { id: 'date', label: 'Date Report' },
  { id: 'movie', label: 'Movie Report' },
  { id: 'customer', label: 'Customer Report' },
]

export default function Reports({ pushToast }) {
  const [tab, setTab] = useState('date')
  const [dateValue, setDateValue] = useState('')
  const [movieValue, setMovieValue] = useState('')
  const [customerValue, setCustomerValue] = useState('')
  const [availableMovies, setAvailableMovies] = useState([])
  const [movieLoading, setMovieLoading] = useState(false)
  const [movieError, setMovieError] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [hasSearched, setHasSearched] = useState(false)

  // Load active movies directly from the existing backend API.
  useEffect(() => {
    let cancelled = false

    const loadMovies = async () => {
      setMovieLoading(true)
      setMovieError('')

      try {
        const data = await api.get('/v1/movies')

        if (!cancelled) {
          setAvailableMovies(
            Array.isArray(data)
              ? data.filter(movie => movie.active !== false)
              : []
          )
        }
      } catch (err) {
        if (!cancelled) {
          setMovieError(err.message || 'Unable to load movies')
        }
      } finally {
        if (!cancelled) {
          setMovieLoading(false)
        }
      }
    }

    loadMovies()

    return () => {
      cancelled = true
    }
  }, [])

  const summary = useMemo(() => {
    if (!results) return null

    const totalBookings = results.length
    const totalRevenue = results.reduce(
      (s, b) => s + Number(b.totalAmount || 0), 0
    )
    const totalSeats = results.reduce(
      (s, b) => s + Number(b.seatsBooked || 0), 0
    )

    return { totalBookings, totalRevenue, totalSeats }
  }, [results])

  const chartData = useMemo(() => {
    if (!results) return []

    return results.map((b) => ({
      name:
        tab === 'date'
          ? b.customerName
          : tab === 'movie'
            ? b.showDate
            : b.movieName,
      amount: Number(b.totalAmount || 0),
    }))
  }, [results, tab])

  const runReport = async (ev) => {
    ev.preventDefault()
    setError(null)
    setHasSearched(true)
    setLoading(true)

    try {
      let data

      if (tab === 'date') {
        if (!dateValue) {
          pushToast('Please select a date', 'error')
          setLoading(false)
          return
        }

        data = await getReportByDate(dateValue)

      } else if (tab === 'movie') {
        if (!movieValue.trim()) {
          pushToast('Please select a movie', 'error')
          setLoading(false)
          return
        }

        // Match the selected name against the actual backend movie list.
        const selectedMovie = availableMovies.find(
          movie =>
            movie.name.toLowerCase() === movieValue.trim().toLowerCase()
        )

        if (!selectedMovie) {
          pushToast('Please select a movie from the available list', 'error')
          setLoading(false)
          return
        }

        data = await getReportByMovie(selectedMovie.name)

      } else {
        if (!customerValue.trim()) {
          pushToast('Please enter a customer name', 'error')
          setLoading(false)
          return
        }

        data = await getReportByCustomer(customerValue.trim())
      }

      setResults(data || [])

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const switchTab = (id) => {
    setTab(id)
    setResults(null)
    setHasSearched(false)
    setError(null)
  }

  return (
    <div className="container reports-page">
      <h2 className="section-title">Reports</h2>

      <div className="reports-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`reports-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => switchTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form className="panel reports-filter" onSubmit={runReport}>

        {tab === 'date' && (
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Select Date</label>
            <input
              type="date"
              className="form-input"
              value={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
            />
          </div>
        )}

        {tab === 'movie' && (
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Select Movie</label>

            <input
              type="text"
              className="form-input"
              list="cinebook-movie-list"
              placeholder={
                movieLoading
                  ? 'Loading movies...'
                  : 'Search or select a movie...'
              }
              value={movieValue}
              onChange={(e) => setMovieValue(e.target.value)}
              disabled={movieLoading || !!movieError}
              autoComplete="off"
            />

            <datalist id="cinebook-movie-list">
              {availableMovies.map((movie) => (
                <option
                  key={movie.movieId}
                  value={movie.name}
                />
              ))}
            </datalist>

            {movieLoading && (
              <small className="muted">
                Loading available movies...
              </small>
            )}

            {movieError && (
              <small style={{ color: '#c0392b' }}>
                {movieError}. Please check your backend connection.
              </small>
            )}
          </div>
        )}

        {tab === 'customer' && (
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Customer Name</label>
            <input
              className="form-input"
              placeholder="e.g. Nuthan Kumar"
              value={customerValue}
              onChange={(e) => setCustomerValue(e.target.value)}
            />
          </div>
        )}

        <button
          className="btn btn-primary"
          type="submit"
          disabled={
            loading ||
            (tab === 'movie' &&
              (movieLoading || !!movieError || availableMovies.length === 0))
          }
        >
          {loading ? 'Generating...' : 'Generate Report'}
        </button>
      </form>

      {loading && <LoadingSpinner label="Generating report..." />}

      {!loading && error && <ErrorState message={error} />}

      {!loading && !error && hasSearched && results && (
        <>
          {results.length === 0 ? (
            <div className="panel" style={{ padding: 24, textAlign: 'center' }}>
              <h3>No bookings found</h3>
              <p className="muted">
                No bookings were found for the selected criteria.
              </p>
            </div>
          ) : (
            <>
              <div className="admin-stats reports-summary">
                <div className="panel reports-stat">
                  <p className="muted">Total Bookings</p>
                  <h3 className="gold-text">
                    {summary.totalBookings}
                  </h3>
                </div>

                <div className="panel reports-stat">
                  <p className="muted">Total Revenue</p>
                  <h3 className="gold-text">
                    &#8377;{summary.totalRevenue.toFixed(2)}
                  </h3>
                </div>

                <div className="panel reports-stat">
                  <p className="muted">Total Seats</p>
                  <h3 className="gold-text">
                    {summary.totalSeats}
                  </h3>
                </div>
              </div>

              <div className="panel reports-chart">
                <h4 style={{
                  color: 'var(--cb-text)',
                  marginBottom: 16
                }}>
                  Revenue Overview
                </h4>

                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E8D8B9"
                    />
                    <XAxis
                      dataKey="name"
                      stroke="#5D5549"
                      fontSize={12}
                    />
                    <YAxis
                      stroke="#5D5549"
                      fontSize={12}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#FFF9EF',
                        border: '1px solid #E8D8B9',
                        borderRadius: 8,
                        color: '#171B19'
                      }}
                    />
                    <Bar
                      dataKey="amount"
                      fill="#075653"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="panel reports-table-panel">
                <h4 style={{
                  color: 'var(--cb-text)',
                  marginBottom: 16
                }}>
                  Matching Bookings
                </h4>

                <BookingTable bookings={results} />
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
