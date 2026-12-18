import { useEffect, useRef, useState } from 'react'
import { FileText, ScanText, Scissors, Binary, Database, Search, MessageSquare, Play, Smartphone, Volume2, ShieldCheck, Dumbbell, Users, UserCog } from 'lucide-react'
import { asset } from '../data/ContentContext'
import { useReducedMotion } from '../hooks/useMedia'

/* ───────── SIH / SCREENX: as-of checkpoint explorer ───────── */
const HOURS = [0, 24, 48, 72, 96, 120, 144, 168]
const HEALTHY = [10, 10.1, 10.1, 10.2, 10.2, 10.3, 10.3, 10.4]
const DRIFT = [10, 12.2, 16.4, 21.3, 26.8, 32.9, 38.9, 45]
const W = 560, H = 300, PL = 46, PR = 20, PT = 22, PB = 40
const sx = (h) => PL + (h / 168) * (W - PL - PR)
const sy = (v) => PT + (1 - v / 55) * (H - PT - PB)
const path = (arr, upto) => arr.map((v, i) => [HOURS[i], v]).filter(([h]) => h <= upto).map(([h, v], i) => `${i ? 'L' : 'M'}${sx(h)},${sy(v)}`).join(' ')

function screenState(t) {
  if (t === 0) return { s: 'PASS', k: 'ok', why: 'Baseline reading, inside the lot band.' }
  if (t === 24) return { s: 'ALERT', k: 'warn', why: 'Drift detector: leakage rising faster than lot peers.' }
  if (t <= 48) return { s: 'ALERT', k: 'warn', why: 'Theil-Sen slope well above the lot baseline.' }
  return { s: 'HOLD', k: 'bad', why: 'Excessive drift — held for QA review, though still under the 50 µA spec limit.' }
}

export function SihViz({ accent }) {
  const [t, setT] = useState(24)
  const st = screenState(t)
  const forecast = t >= 24
  const color = { ok: 'var(--ok)', warn: 'var(--warn)', bad: 'var(--bad)' }[st.k]
  return (
    <div className="visual-frame" style={{ '--pa': accent }}>
      <div className="viz">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <span className="small muted">Drain leakage I<sub>DSS</sub> (µA) during 168 h burn-in</span>
          <span className="pill" style={{ color, background: 'rgba(255,255,255,.05)' }}><span className="dot" />{st.s} at {t} h</span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Example: a drifting part reads ${DRIFT[HOURS.indexOf(t)]} microamps at ${t} hours; screening state ${st.s}`}>
          <rect x={PL} y={sy(11.8)} width={W - PL - PR} height={sy(8.6) - sy(11.8)} fill="rgba(61,220,151,.1)" />
          <text x={W - PR - 4} y={sy(11.8) - 6} textAnchor="end" fontSize="11" fill="#7d828c">lot peer band</text>
          <line x1={PL} x2={W - PR} y1={sy(50)} y2={sy(50)} stroke="var(--bad)" strokeDasharray="5 5" />
          <text x={PL + 6} y={sy(50) - 7} fontSize="11" fill="#ff8a98">static spec limit · 50 µA</text>
          {[0, 10, 20, 30, 40, 50].map((v) => <text key={v} x={PL - 10} y={sy(v) + 4} textAnchor="end" fontSize="11" fill="#6f737c">{v}</text>)}
          {HOURS.map((h) => (
            <g key={h}>
              <line x1={sx(h)} x2={sx(h)} y1={PT} y2={H - PB} stroke="rgba(255,255,255,.05)" />
              <text x={sx(h)} y={H - PB + 18} textAnchor="middle" fontSize="11" fill={h === t ? 'currentColor' : '#6f737c'}>{h}h</text>
            </g>
          ))}
          <line x1={sx(t)} x2={sx(t)} y1={PT} y2={H - PB} stroke={accent} strokeOpacity=".5" />
          <path d={path(HEALTHY, t)} fill="none" stroke="#3ddc97" strokeWidth="2" />
          {forecast && t < 168 && (
            <>
              <path d={`M${sx(24)},${sy(40.5)} L${sx(168)},${sy(38)} L${sx(168)},${sy(50.5)} L${sx(24)},${sy(48)} Z`} fill={accent} fillOpacity=".08" />
              <path d={`M${sx(t)},${sy(DRIFT[HOURS.indexOf(t)])} L${sx(168)},${sy(44.2)}`} fill="none" stroke={accent} strokeDasharray="3 5" strokeWidth="1.6" />
              <text x={sx(168) - 4} y={sy(44.2) - 10} textAnchor="end" fontSize="11" fill={accent}>168 h forecast</text>
            </>
          )}
          <path d={path(DRIFT, t)} fill="none" stroke={accent} strokeWidth="2.6" />
          {HOURS.filter((h) => h <= t).map((h) => <circle key={h} cx={sx(h)} cy={sy(DRIFT[HOURS.indexOf(h)])} r="3.5" fill={accent} />)}
        </svg>
        <p className="small muted" style={{ margin: '10px 0 0', minHeight: 44 }}>{st.why}</p>
      </div>
      <div className="viz-controls">
        <label className="small muted" htmlFor="asof" style={{ whiteSpace: 'nowrap' }}>As-of checkpoint</label>
        <input id="asof" className="range" type="range" min="0" max="7" step="1" value={HOURS.indexOf(t)} onChange={(e) => setT(HOURS[+e.target.value])} style={{ flex: 1 }} aria-valuetext={`${t} hours`} />
      </div>
      <div className="visual-cap"><span>Illustrative example of the README's 10 → 45 µA scenario. Only data up to the checkpoint is visible.</span></div>
    </div>
  )
}

/* ───────── HapticGuide: obstacle → motor ───────── */
const OBST = { left: { x: 120, label: 'left' }, center: { x: 210, label: 'ahead' }, right: { x: 300, label: 'right' } }
export function HapticViz({ accent }) {
  const [pos, setPos] = useState('center')
  const [obj, setObj] = useState('Chair')
  const reduced = useReducedMotion()
  const o = OBST[pos]
  return (
    <div className="visual-frame" style={{ '--pa': accent }}>
      <div className="viz">
        <svg viewBox="0 0 420 300" width="100%" role="img" aria-label={`${obj} detected ${o.label}; the ${pos} vibration motor pulses`}>
          <defs>
            <radialGradient id="cone" cx="50%" cy="100%" r="100%"><stop offset="0" stopColor={accent} stopOpacity=".28" /><stop offset="1" stopColor={accent} stopOpacity="0" /></radialGradient>
          </defs>
          <path d="M210 250 L60 40 L360 40 Z" fill="url(#cone)" />
          {[80, 140, 200].map((r) => <path key={r} d={`M${210 - r * 0.72} ${250 - r} Q210 ${250 - r * 1.15} ${210 + r * 0.72} ${250 - r}`} fill="none" stroke="rgba(255,255,255,.07)" />)}
          <g transform={`translate(${o.x},95)`}>
            <rect x="-36" y="-26" width="72" height="52" rx="8" fill="none" stroke={accent} strokeWidth="2" />
            <text y="5" textAnchor="middle" fontSize="13" fill="currentColor">{obj}</text>
            <text y="-34" textAnchor="middle" fontSize="11" fill={accent}>YOLOv8 · {obj.toLowerCase()}</text>
          </g>
          <rect x="190" y="236" width="40" height="56" rx="8" fill="#1c1f26" stroke="rgba(255,255,255,.2)" />
          {['left', 'center', 'right'].map((k, i) => {
            const on = k === pos
            const cx = 110 + i * 100
            return (
              <g key={k}>
                {on && !reduced && <circle cx={cx} cy={180} r="14" fill="none" stroke={accent}><animate attributeName="r" from="14" to="34" dur="1s" repeatCount="indefinite" /><animate attributeName="opacity" from=".9" to="0" dur="1s" repeatCount="indefinite" /></circle>}
                <circle cx={cx} cy={180} r="14" fill={on ? accent : '#1c1f26'} stroke="rgba(255,255,255,.2)" />
                <text x={cx} y={212} textAnchor="middle" fontSize="11" fill={on ? 'currentColor' : '#6f737c'}>{k} motor</text>
              </g>
            )
          })}
        </svg>
        <div className="row small" style={{ gap: 14, marginTop: 6, color: 'var(--mute)' }}>
          <span className="row" style={{ gap: 6 }}><Smartphone size={15} /> Phone → BLE → Arduino</span>
          <span className="row" style={{ gap: 6 }}><Volume2 size={15} /> “{obj} {o.label}”</span>
        </div>
      </div>
      <div className="viz-controls">
        <div className="seg" role="group" aria-label="Obstacle position">
          {Object.keys(OBST).map((k) => <button key={k} aria-pressed={pos === k} onClick={() => setPos(k)}>{OBST[k].label}</button>)}
        </div>
        <div className="seg" role="group" aria-label="Obstacle type">
          {['Chair', 'Person', 'Pole'].map((k) => <button key={k} aria-pressed={obj === k} onClick={() => setObj(k)}>{k}</button>)}
        </div>
      </div>
      <div className="visual-cap"><span>Interactive illustration of the guidance loop</span></div>
    </div>
  )
}

/* ───────── Material Oracle: agent loop over a real screenshot ───────── */
const LOOP = {
  Requirements: 'Turns the engineering brief into explicit constraints.',
  Discovery: 'Proposes candidate materials for those constraints.',
  Physics: 'Evaluates candidates against physical properties.',
  Evidence: 'Labels every property: database, literature, computed, estimated or unknown.',
  Skeptic: 'Tries to prove each candidate wrong — and can reject it, sending the search back to refine.',
  Consensus: 'Surviving candidates, with provenance and failure genealogy.',
}
export function OracleViz({ accent, image, steps }) {
  const stages = steps?.length ? steps : Object.keys(LOOP)
  const [i, setI] = useState(4)
  const [running, setRunning] = useState(false)
  const timer = useRef()
  useEffect(() => () => clearInterval(timer.current), [])
  const run = () => {
    clearInterval(timer.current)
    setRunning(true)
    const seq = [0, 1, 2, 3, 4, 1, 2, 3, 4, 5]
    let k = 0
    setI(seq[0])
    timer.current = setInterval(() => {
      k++
      if (k >= seq.length) { clearInterval(timer.current); setRunning(false); return }
      setI(seq[k])
    }, 650)
  }
  const src = asset(image)
  return (
    <div className="visual-frame" style={{ '--pa': accent }}>
      {src && <img src={src} alt="Material Oracle dashboard" loading="lazy" style={{ width: '100%', aspectRatio: '1.54', objectFit: 'cover', objectPosition: 'top', borderBottom: '1px solid var(--line)' }} />}
      <div className="viz">
        <div className="flow-strip" style={{ marginTop: 0 }}>
          {stages.map((s, k) => (
            <span key={s} style={{ background: k === i ? accent : undefined, color: k === i ? '#17130a' : undefined, transition: 'all .3s' }}>{s}</span>
          ))}
        </div>
        <p className="small muted" style={{ margin: '12px 0 0', minHeight: 44 }}>
          <b style={{ color: 'var(--ink)' }}>{stages[i]}.</b> {LOOP[stages[i]] || ''}
          {running && i === 4 && <span style={{ color: accent }}> Rejected → refining.</span>}
        </p>
      </div>
      <div className="viz-controls">
        <button className="btn btn-sm" onClick={run} disabled={running}><Play size={15} /> {running ? 'Running loop…' : 'Run the research loop'}</button>
      </div>
      <div className="visual-cap"><span>Dashboard screenshot from the repository</span></div>
    </div>
  )
}

/* ───────── RAG pipeline ───────── */
const RAG_ICONS = [FileText, ScanText, Scissors, Binary, Database, Search, MessageSquare]
export function RagViz({ accent, pipeline }) {
  const [sel, setSel] = useState(0)
  const [lit, setLit] = useState(-1)
  const timer = useRef()
  useEffect(() => () => clearInterval(timer.current), [])
  const run = () => {
    clearInterval(timer.current)
    let k = 0
    setLit(0); setSel(0)
    timer.current = setInterval(() => {
      k++
      if (k >= pipeline.length) { clearInterval(timer.current); setTimeout(() => setLit(-1), 900); return }
      setLit(k); setSel(k)
    }, 700)
  }
  const n = pipeline[sel]
  return (
    <div className="visual-frame" style={{ '--pa': accent }}>
      <div className="viz">
        <div className="rag-flow">
          {pipeline.map((s, k) => {
            const I = RAG_ICONS[k] || Database
            return (
              <button key={s.id} className={`rag-node ${sel === k ? 'on' : ''} ${lit === k ? 'lit' : ''}`} onClick={() => setSel(k)} onMouseEnter={() => setSel(k)} aria-pressed={sel === k}>
                <I size={20} />{s.label}
              </button>
            )
          })}
        </div>
        <div className="rag-detail" aria-live="polite"><b>{sel + 1}. {n.label}</b>{n.detail}</div>
      </div>
      <div className="viz-controls">
        <button className="btn btn-sm" onClick={run}><Play size={15} /> Send a question through the pipeline</button>
      </div>
      <div className="visual-cap"><span>PDF → Extraction → Chunking → Embeddings → Vector DB → Retrieval → LLM</span></div>
    </div>
  )
}

/* ───────── GymPulse roles ───────── */
const ROLE_ICONS = { Admin: UserCog, Trainer: Dumbbell, Member: Users }
export function GymViz({ accent, roles }) {
  const [r, setR] = useState(roles[0]?.role)
  const cur = roles.find((x) => x.role === r) || roles[0]
  const Icon = ROLE_ICONS[cur.role] || ShieldCheck
  return (
    <div className="visual-frame" style={{ '--pa': accent }}>
      <div className="viz">
        <div className="seg" role="group" aria-label="Role">
          {roles.map((x) => <button key={x.role} aria-pressed={x.role === r} onClick={() => setR(x.role)}>{x.role}</button>)}
        </div>
        <div className="row" style={{ marginTop: 22, gap: 14 }}>
          <span style={{ width: 52, height: 52, borderRadius: 14, display: 'grid', placeItems: 'center', background: `color-mix(in srgb, ${accent} 16%, transparent)`, color: accent }}><Icon size={24} /></span>
          <div><div className="h-sub">{cur.role} dashboard</div><div className="small muted">Role-based access with EJS views</div></div>
        </div>
        <ul className="role-list">
          {cur.items.map((it) => <li key={it}><span style={{ width: 6, height: 6, borderRadius: 2, background: accent, flex: 'none' }} />{it}</li>)}
        </ul>
      </div>
      <div className="visual-cap"><span>Three roles, one MongoDB-backed app</span></div>
    </div>
  )
}
