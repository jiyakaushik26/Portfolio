import { useEffect, useRef, useState } from 'react'
import { QrCode, ShieldCheck, Mic, Undo2, EyeOff, Activity, Sparkles, PieChart, Users, FlaskConical, ChevronLeft, ChevronRight, CheckCircle2, PauseCircle, XCircle, Clock } from 'lucide-react'
import { GitHubIcon, LinkBtn, Reveal, STATUS } from '../components/ui'
import { asset } from '../data/ContentContext'
import { useReducedMotion } from '../hooks/useMedia'

const FEAT_ICONS = { shield: ShieldCheck, 'reverse-lock': Undo2, qr: QrCode, voice: Mic, explain: Sparkles, 'risk-engine': Activity, disappearing: EyeOff, insights: PieChart, family: Users }
const STEP_ICONS = [QrCode, ShieldCheck, Mic, Undo2]
const STATE_LABEL = { pass: 'Pass', warn: 'Caution', fail: 'Flagged', hold: 'Held 10 s', skip: 'Skipped' }

export function FlowDemo({ flow }) {
  const reduced = useReducedMotion()
  const [sid, setSid] = useState(flow.scenarios[0].id)
  const [step, setStep] = useState(-1) // -1 idle, 0..3 checking, 4 done
  const timer = useRef()
  const sc = flow.scenarios.find((s) => s.id === sid)

  const run = (id) => {
    clearInterval(timer.current)
    setSid(id)
    if (reduced) { setStep(4); return }
    setStep(0)
    let k = 0
    timer.current = setInterval(() => {
      k++
      setStep(k)
      if (k >= 4) clearInterval(timer.current)
    }, 750)
  }
  useEffect(() => () => clearInterval(timer.current), [])
  // Play the first scenario once, when the demo scrolls into view
  const box = useRef()
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(flow.scenarios[0].id); io.disconnect() } }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Blocked payments stop after the last failed check
  const lastFail = sc.checks.lastIndexOf('fail')
  const done = step >= 4 || (lastFail >= 0 && step > lastFail)
  const outKey = done ? sc.outcome : 'idle'
  const OutIcon = { sent: CheckCircle2, held: PauseCircle, blocked: XCircle, idle: Clock }[outKey]

  return (
    <div>
      <div className="scen" role="group" aria-label="Choose a payment scenario">
        {flow.scenarios.map((s) => <button key={s.id} aria-pressed={sid === s.id} onClick={() => run(s.id)}>{s.label}</button>)}
      </div>
      <div className="flow" ref={box}>
        <div className="flow-phone">
          <div className="small" style={{ color: '#8a9bc4' }}>Paying</div>
          <div className="flow-payee">
            <span className="flow-avatar">{sc.payee.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
            <div><div style={{ fontWeight: 600 }}>{sc.payee}</div><div className="small mono" style={{ color: '#8a9bc4' }}>{sc.upi}</div></div>
          </div>
          <div className="flow-amount">{sc.amount}</div>
          <div className={`flow-out ${outKey}`} aria-live="polite">
            <OutIcon size={20} style={{ flex: 'none' }} />
            {done ? sc.message : step < 0 ? 'Pick a scenario to run the safety checks.' : 'Running safety checks…'}
          </div>
        </div>
        <div className="flow-steps">
          {flow.steps.map((label, k) => {
            const I = STEP_ICONS[k]
            const state = sc.checks[k]
            const reached = done || step > k
            const cls = !done && step === k ? 'active' : reached ? '' : 'pending'
            const shown = reached ? (lastFail >= 0 && k > lastFail ? 'skip' : state) : null
            return (
              <div key={label} className={`flow-step ${cls}`}>
                <span className="i"><I size={19} /></span>
                <span>{label}</span>
                {shown ? <span className={`state ${shown}`}>{STATE_LABEL[shown]}</span> : <span className="state skip">{!done && step === k ? 'Checking…' : 'Waiting'}</span>}
              </div>
            )
          })}
          <p className="small dim" style={{ margin: '4px 2px 0' }}>{flow.note}</p>
        </div>
      </div>
    </div>
  )
}

function Screens({ screens, note }) {
  const ref = useRef()
  const go = (d) => ref.current?.scrollBy({ left: d * 240, behavior: 'smooth' })
  const shots = screens.map((s) => ({ ...s, src: asset(s.file) })).filter((s) => s.src)
  if (!shots.length) return null
  return (
    <div>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 18 }}>
        <div>
          <h3 className="h-card">Prototype screens</h3>
          <p className="small" style={{ color: '#9fb0d6', margin: '8px 0 0' }}>{note}</p>
        </div>
        <div className="carousel-nav">
          <button onClick={() => go(-1)} aria-label="Previous screens"><ChevronLeft size={18} /></button>
          <button onClick={() => go(1)} aria-label="Next screens"><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="screens" ref={ref} tabIndex={0} aria-label="SecuraPay prototype screenshots"
        onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}>
        {shots.map((s) => (
          <figure key={s.file} className={s.file.startsWith('sp2-') && s.file !== 'sp2-mobile.webp' ? 'wide' : ''}><img src={s.src} alt={`SecuraPay prototype: ${s.caption}`} loading="lazy" /><figcaption>{s.caption}</figcaption></figure>
        ))}
      </div>
    </div>
  )
}

export default function SecuraPay({ sp }) {
  const counts = Object.keys(STATUS).map((k) => [k, sp.features.filter((f) => f.status === k).length]).filter(([, n]) => n > 0)
  return (
    <section className="section sp" id="securapay" aria-labelledby="sp-title">
      <div className="wrap">
        <Reveal className="sp-hero">
          <div>
            <div className="kicker" style={{ color: '#9fb0d6' }}>{sp.badge} · case study</div>
            <h2 className="sp-title" id="sp-title">Secura<span>Pay</span></h2>
          </div>
          <div>
            <p className="lede" style={{ color: '#e8eeff', marginTop: 0 }}>{sp.tagline}</p>
            <div className="row" style={{ marginTop: 18 }}>
              <span className="pill cool"><span className="dot" />{sp.statusLabel}</span>
              <span className="small" style={{ color: '#9fb0d6' }}>{sp.category}</span>
            </div>
            <p className="small" style={{ color: '#9fb0d6', marginTop: 14 }}>{sp.statusNote}</p>
            <div className="row" style={{ marginTop: 20 }}>
              <LinkBtn href={sp.repo} icon={<GitHubIcon size={17} />} variant="btn-primary">View source code</LinkBtn>
              <LinkBtn href={sp.demo}>Live app</LinkBtn>
              {(sp.extraLinks || []).map((x) => <LinkBtn key={x.url} href={x.url} size="btn-sm">{x.label}</LinkBtn>)}
            </div>
          </div>
        </Reveal>

        <div className="sp-block sp-pvs">
          {[['Problem', sp.problem], ['Vision', sp.vision], ['Solution', sp.solution]].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.08} className="card">
              <span className="num">{['The problem', 'The vision', 'The approach'][i]}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="sp-block">
          <h3 className="h-card" style={{ marginBottom: 8 }}>Follow a payment through SecuraPay</h3>
          <p className="small" style={{ color: '#9fb0d6', margin: '0 0 22px', maxWidth: '62ch' }}>Each payment passes through layered checks before money moves. Pick a scenario to watch it happen.</p>
          <FlowDemo flow={sp.flow} />
        </Reveal>

        <div className="sp-block">
          <Reveal>
            <h3 className="h-card" style={{ marginBottom: 14 }}>Features, and where each one stands</h3>
            <div className="legend">
              {counts.map(([k, n]) => <span key={k} className={`pill st-${k}`}><span className="dot" />{STATUS[k]} · {n}</span>)}
            </div>
          </Reveal>
          <div className="feat-grid">
            {sp.features.map((f, i) => {
              const I = FEAT_ICONS[f.id] || ShieldCheck
              return (
                <Reveal key={f.id} delay={(i % 3) * 0.06} className="feat">
                  <span className={`pill st-${f.status}`}>{STATUS[f.status]}</span>
                  <span className="ico"><I size={21} /></span>
                  <h3>{f.title}</h3>
                  <p>{f.description}</p>
                </Reveal>
              )
            })}
          </div>
          <p className="small" style={{ color: '#6f7fa6', marginTop: 14 }}>“Implemented” means built and working in SecuraPay 2.0's sandbox: real code and AI, simulated money. Nothing here moves real payments.</p>
          {sp.scoring && (
            <div className="score-bands">
              {sp.scoring.map((b, i) => (
                <div key={b.band} className={`band b${i}`}><b>{b.range}</b><span>{b.band}</span><small>{b.action}</small></div>
              ))}
            </div>
          )}
          {sp.testing && <p className="small" style={{ color: '#9fb0d6', marginTop: 16 }}><FlaskConical size={14} style={{ verticalAlign: -2 }} /> {sp.testing}</p>}
        </div>

        <Reveal className="sp-block"><Screens screens={sp.screens || []} note={sp.screensNote} /></Reveal>

        <div className="sp-block grid-2" style={{ alignItems: 'start' }}>
          <Reveal>
            <h3 className="h-card">Technical architecture</h3>
            <p className="small" style={{ color: '#9fb0d6', marginTop: 8 }}>{sp.architectureNote}</p>
            <div className="stack3d">
              {sp.architecture.map((a) => <div key={a.layer} className="slab"><b>{a.layer}</b><span>{a.detail}</span></div>)}
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <h3 className="h-card">Building it</h3>
            <div className="p-block" style={{ '--pa': 'var(--sp-cyan)' }}><h4 style={{ color: '#e8eeff' }}>My role</h4><p style={{ color: '#b6c3e2' }}>{sp.role}</p></div>
            <div className="p-block" style={{ '--pa': 'var(--sp-cyan)' }}>
              <h4 style={{ color: '#e8eeff' }}>Prototypes</h4>
              <div style={{ display: 'grid', gap: 10 }}>
                {sp.prototypes.map((p) => (
                  <div key={p.title} className="card" style={{ padding: 16 }}>
                    <div style={{ fontWeight: 600 }}>{p.title} <span className="small" style={{ color: '#9fb0d6', fontWeight: 400 }}>· {p.stack}</span></div>
                    <div className="small" style={{ color: '#a9b8db', marginTop: 4 }}>{p.detail}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-block" style={{ '--pa': 'var(--sp-cyan)' }}>
              <h4 style={{ color: '#e8eeff' }}>Technology stack</h4>
              <div className="row" style={{ gap: 7 }}>{sp.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </div>
            <div className="p-block" style={{ '--pa': 'var(--sp-cyan)' }}>
              <h4 style={{ color: '#e8eeff' }}>Development status</h4>
              <ul className="roadmap">
                {sp.roadmap.map((r) => (
                  <li key={r.label} className={r.state}>
                    <span className="dot" />
                    <span>{r.label}</span>
                    <span className="small" style={{ color: r.state === 'done' ? 'var(--ok)' : r.state === 'next' ? 'var(--sp-cyan)' : '#6f7fa6' }}>{{ done: 'Done', next: 'Next', later: 'Later' }[r.state]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
