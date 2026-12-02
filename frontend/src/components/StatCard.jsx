import React from 'react'
import './StatCard.css'

export default function StatCard({ icon, label, value, accent }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${accent || ''}`}>
        <img src={icon} alt="" width="20" height="20" />
      </div>
      <div>
        <p className="stat-value">{value}</p>
        <p className="muted stat-label">{label}</p>
      </div>
    </div>
  )
}
