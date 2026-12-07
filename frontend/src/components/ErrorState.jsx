import React from 'react'

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="panel" style={{ padding: 32, textAlign: 'center', margin: '24px 0' }}>
      <h3 style={{ color: 'var(--cb-danger)', marginBottom: 10 }}>Something went wrong</h3>
      <p className="muted" style={{ marginBottom: 18 }}>
        {message || 'Could not reach the CineBook backend. Make sure the Spring Boot API is running on port 8080.'}
      </p>
      {onRetry && (
        <button className="btn btn-outline btn-sm" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
