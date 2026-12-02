import React from 'react'

export default function LoadingSpinner({ label }) {
  return (
    <div className="loading-wrap" role="status" aria-live="polite">
      <div style={{ textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto 12px' }} />
        {label && <p className="muted">{label}</p>}
      </div>
    </div>
  )
}
