import { useEffect, useState } from 'react'

/* Compass card shown while the sea chart is drawn */
export default function Loader({ ready }) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    const min = setTimeout(() => ready && setDone(true), 600)
    const max = setTimeout(() => setDone(true), 3500) // never block content
    return () => { clearTimeout(min); clearTimeout(max) }
  }, [ready])
  return (
    <div className={`loader2 ${done ? 'done' : ''}`} aria-hidden={done} role="status">
      <div className="lcard">
        <svg viewBox="0 0 100 100" width="104" height="104" aria-hidden="true">
          <circle cx="50" cy="50" r="34" fill="#fffdf6" stroke="#1b2440" strokeWidth="2.5" />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2
            const r1 = i % 6 === 0 ? 27 : 30
            return <line key={i} x1={50 + Math.cos(a) * r1} y1={50 + Math.sin(a) * r1} x2={50 + Math.cos(a) * 33} y2={50 + Math.sin(a) * 33} stroke="#1b2440" strokeWidth="1.2" />
          })}
          <g className="needle"><path d="M50 24 L55 50 L50 52 L45 50 Z" fill="#e8553a" stroke="#1b2440" strokeWidth="1.5" /><path d="M50 76 L55 50 L45 50 Z" fill="#fffdf6" stroke="#1b2440" strokeWidth="1.5" /></g>
          <circle cx="50" cy="50" r="3" fill="#1b2440" />
          <text x="50" y="11" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1b2440">N</text>
        </svg>
        <div className="lt">Charting the islands</div>
      </div>
    </div>
  )
}
