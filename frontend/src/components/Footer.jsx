import React from 'react'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <img src="/logo/cinebook-logo.svg" alt="CineBook" height="34" />
          <p className="muted footer-tag">Book &bull; Enjoy &bull; Repeat</p>
        </div>
        <p className="muted footer-copy">
          &copy; {new Date().getFullYear()} CineBook. Built for academic demonstration purposes.
          All movies, posters and bookings shown are fictional / sample data.
        </p>
      </div>
    </footer>
  )
}
