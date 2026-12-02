import React, { useState, useCallback } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import ToastContainer from './components/ToastContainer.jsx'
import Home from './pages/Home.jsx'
import MovieBooking from './pages/MovieBooking.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import Reports from './pages/Reports.jsx'
import BookingConfirmation from './pages/BookingConfirmation.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  const [toasts, setToasts] = useState([])

  const pushToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home pushToast={pushToast} />} />
          <Route path="/booking" element={<MovieBooking pushToast={pushToast} />} />
          <Route path="/booking/:movieSlug" element={<MovieBooking pushToast={pushToast} />} />
          <Route path="/admin" element={<AdminDashboard pushToast={pushToast} />} />
          <Route path="/reports" element={<Reports pushToast={pushToast} />} />
          <Route path="/confirmation/:bookingId" element={<BookingConfirmation pushToast={pushToast} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <ToastContainer toasts={toasts} />
    </div>
  )
}
