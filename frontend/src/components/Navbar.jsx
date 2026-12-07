import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import './Navbar.css'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const links = [
    { to: '/', label: 'Home' },
    { to: '/booking', label: 'Bookings' },
    { to: '/admin', label: 'Admin' },
    { to: '/reports', label: 'Reports' },
  ]

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button className="navbar-brand" onClick={() => navigate('/')} aria-label="CineBook home">
          <img src="/logo/cinebook-logo.svg" alt="CineBook" height="40" />
        </button>

        <nav className={`navbar-links ${open ? 'open' : ''}`}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar-actions">
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/booking')}>
            Book Tickets
          </button>
          <button className="navbar-toggle" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
            <img src="/icons/menu.svg" alt="" width="22" height="22" />
          </button>
        </div>
      </div>
    </header>
  )
}
