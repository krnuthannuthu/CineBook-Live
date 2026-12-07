import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="container text-center" style={{ padding: '100px 24px' }}>
      <h1 style={{ fontSize: '5rem', color: 'var(--cb-gold)', marginBottom: 10 }}>404</h1>
      <h2 style={{ color: 'var(--cb-text)', marginBottom: 14 }}>This screen rolled off the reel</h2>
      <p className="muted" style={{ marginBottom: 28 }}>The page you're looking for doesn't exist or has been moved.</p>
      <button className="btn btn-primary" onClick={() => navigate('/')}>Back to Home</button>
    </div>
  )
}
