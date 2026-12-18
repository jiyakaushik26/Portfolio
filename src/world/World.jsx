import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Compass, List, Map, Navigation, Ship, X, ArrowRight, Trophy, FileText, Keyboard, DoorOpen, BookOpen } from 'lucide-react'
import { GitHubIcon, LinkedInIcon, LinkBtn } from '../components/ui'
import { asset } from '../data/ContentContext'
import { hasWebGL, useMedia, useReducedMotion } from '../hooks/useMedia'
import { ANCHOR_TO_ISLAND, BOAT_START, GROUND, TOUR, buildIslands } from './islands'
import IslandPage from './IslandPage'

const Scene = lazy(() => import('./Scene'))
const Interior = lazy(() => import('./Interior'))
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'boost' }

function Glyph({ ground, size = 46 }) {
  return <span className="glyph" style={{ '--g': ground, width: size, height: size }} aria-hidden="true" />
}

function ArrivalCard({ s, index, next, onStep, onFull, onNext, onClose }) {
  return (
    <motion.section className="arrive" key={s.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }} aria-live="polite" aria-label={`${s.sign} island`}>
      <button className="x" onClick={onClose} aria-label="Close card"><X size={16} /></button>
      <div className="arrive-top"><span className="num">{String(index + 1).padStart(2, '0')}</span><span>You've reached · {s.sign}</span></div>
      <h2>{s.title}</h2>
      <p className="arrive-line">{s.line}</p>
      {s.stat?.[0] && <div className="arrive-stat"><b>{s.stat[0]}</b>{s.stat[1] && <span>{s.stat[1]}</span>}</div>}
      <div className="row" style={{ gap: 8, marginTop: 16 }}>
        <button className="cbtn dark" onClick={onStep}><DoorOpen size={16} /> Step inside</button>
        <button className="cbtn" onClick={onFull}><BookOpen size={15} /> Full story</button>
        <LinkBtn href={s.repo} icon={<GitHubIcon size={15} />} variant="cbtn" size="">Code</LinkBtn>
        <LinkBtn href={s.demo} variant="cbtn" size="">{s.demoLabel || 'Live demo'}</LinkBtn>
      </div>
      {next && <button className="arrive-next" onClick={onNext}>Next: {next.sign} <ArrowRight size={14} /></button>}
    </motion.section>
  )
}

function IslandList({ islands, onOpen, onClose, forced }) {
  const groups = ['Projects', 'Journey', 'Say hello']
  return (
    <motion.div className="list" role="dialog" aria-modal="true" aria-label="All islands" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="list-in wrap">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 26 }}>
          <div>
            <div className="kicker">The whole chart, as a list</div>
            <h2 className="h-section">Every island</h2>
          </div>
          {!forced && <button className="cbtn" onClick={onClose}><Ship size={16} /> Back to sailing</button>}
        </div>
        {groups.map((g) => (
          <div key={g} className="list-group">
            <h3>{g}</h3>
            <div className="list-grid">
              {islands.filter((i) => i.group === g).map((i) => (
                <button key={i.id} className="list-item" onClick={() => onOpen(i.id)}>
                  <Glyph ground={i.groundColor} />
                  <span><b>{i.title}</b><span>{i.line}</span></span>
                  <ArrowRight size={16} />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export default function World({ c, onReady }) {
  const mobile = useMedia('(max-width: 760px), (max-aspect-ratio: 3/4)')
  const reduced = useReducedMotion()
  const webgl = useMemo(() => typeof window !== 'undefined' && hasWebGL(), [])
  const islands = useMemo(() => buildIslands(c).map((i) => ({ ...i, groundColor: GROUND[i.ground] })), [c])
  const order = useMemo(() => TOUR.map((id) => islands.find((i) => i.id === id)).filter(Boolean).concat(islands.filter((i) => !TOUR.includes(i.id))), [islands])
  const byId = (id) => islands.find((i) => i.id === id)
  const nextOf = (id) => { const k = order.findIndex((i) => i.id === id); return k >= 0 ? order[(k + 1) % order.length] : order[0] }
  const prevOf = (id) => { const k = order.findIndex((i) => i.id === id); return k > 0 ? order[k - 1] : null }

  const [mode, setMode] = useState('sail')
  const [focusId, setFocusId] = useState(null)
  const [nearId, setNearId] = useState(null)
  const [dismissed, setDismissed] = useState(null)
  const [pageId, setPageId] = useState(null)
  const [pageAnchor, setPageAnchor] = useState(null)
  const [listOpen, setListOpen] = useState(!webgl)
  const [sail, setSail] = useState(null)
  const [started, setStarted] = useState(false)
  const [helm, setHelm] = useState(false)
  const [entering, setEntering] = useState(null)
  const [insideId, setInsideId] = useState(null)
  const [iris, setIris] = useState(false)
  const keys = useRef({})

  useEffect(() => { if (!webgl) onReady?.() }, [webgl, onReady])

  const pick = useCallback((id) => {
    const i = islands.find((x) => x.id === id)
    if (!i) return
    setStarted(true); setMode('sail'); setFocusId(id); setDismissed(null); setListOpen(!webgl)
    setSail({ x: i.x + i.r * 0.25, z: i.z + i.r * 1.08 + 1.4, n: Math.random() })
  }, [islands, webgl])

  const openPage = useCallback((id, anchor = null) => {
    if (!islands.some((i) => i.id === id)) return
    setPageId(id); setPageAnchor(anchor); setListOpen(false)
    if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`)
  }, [islands])
  // View more: fly into the building's door, then the page opens out from the centre
  // Step inside: fly into the building's door, then the room opens up around you
  const enter = useCallback((id) => {
    if (!webgl) { openPage(id); return }
    setFocusId(id)
    if (reduced) { setInsideId(id); return }
    setEntering(id)
    setTimeout(() => { setInsideId(id); setEntering(null) }, 800)
  }, [reduced, webgl, openPage])
  const full = useCallback((id) => { setIris(true); setInsideId(null); openPage(id) }, [openPage])

  const closePage = useCallback(() => {
    if (pageId) setFocusId(pageId)
    setPageId(null); setIris(false)
    history.replaceState(null, '', location.pathname + location.search)
  }, [pageId])

  // Deep links: /#securapay opens that island's page directly
  useEffect(() => {
    const route = () => {
      const h = decodeURIComponent(location.hash.slice(1))
      if (!h || h === 'edit-content') return
      const id = islands.some((i) => i.id === h) ? h : ANCHOR_TO_ISLAND[h]
      if (id) { setStarted(true); openPage(id, h !== id ? h : null) }
    }
    route()
    window.addEventListener('hashchange', route)
    return () => window.removeEventListener('hashchange', route)
  }, [islands, openPage])

  // In-page links (#icpc, #cp, #contact …) jump inside the open page or to another island
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a) return
      const h = a.getAttribute('href').slice(1)
      if (!h || h === 'edit-content') return
      e.preventDefault()
      const inPage = document.querySelector(`.page #${CSS.escape(h)}`)
      if (inPage) { inPage.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); return }
      const id = islands.some((i) => i.id === h) ? h : ANCHOR_TO_ISLAND[h]
      if (id) openPage(id, h !== id ? h : null)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [islands, openPage, reduced])

  // Keyboard sailing
  useEffect(() => {
    const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') || location.hash === '#edit-content'
    const down = (e) => {
      if (insideId) return // the room handles its own keys
      if (e.key === 'Escape') {
        if (pageId) closePage(); else if (listOpen && webgl) setListOpen(false); else if (focusId || nearId) { setFocusId(null); setDismissed(nearId) } else if (mode === 'chart') setMode('sail')
        return
      }
      const k = KEYMAP[e.code]
      if (!k || pageId || listOpen || typing() || !webgl) return
      e.preventDefault()
      keys.current[k] = true
      if (k !== 'boost') { setStarted(true); setHelm(false); if (focusId) setFocusId(null); if (mode === 'chart') setMode('sail') }
    }
    const up = (e) => { const k = KEYMAP[e.code]; if (k) keys.current[k] = false }
    const blur = () => { keys.current = {} }
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', blur)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur) }
  }, [pageId, listOpen, focusId, nearId, mode, closePage, webgl, insideId])

  // Scroll (wheel) or swipe on the sea = tour forward / back, one island per gesture
  const cardRef = useRef(null)
  const step = useCallback((dir) => {
    const cur = cardRef.current ? order.findIndex((i) => i.id === cardRef.current) : -1
    if (dir < 0 && cur <= 0) { setFocusId(null); setStarted(false); setMode('sail'); setSail({ x: BOAT_START[0], z: BOAT_START[1], n: Math.random() }); return }
    const k = cur < 0 ? 0 : Math.min(order.length - 1, Math.max(0, cur + dir))
    pick(order[k].id)
  }, [order, pick])
  useEffect(() => {
    if (!webgl) return
    let acc = 0, last = 0, t0 = null
    const blocked = (el) => !!(el && el.closest && el.closest('.page, .list, .arrive, .editor, .hud-top, .dockbar, .inside'))
    const fire = (dir) => { const now = Date.now(); if (now - last < 900) return; last = now; setHelm(false); step(dir) }
    const wheel = (e) => {
      if (blocked(e.target) || pageId || listOpen || insideId) return
      acc += e.deltaY
      if (Math.abs(acc) > 40) { fire(Math.sign(acc)); acc = 0 }
    }
    const ts = (e) => { if (!blocked(e.target)) t0 = [e.touches[0].clientX, e.touches[0].clientY] }
    const te = (e) => {
      if (!t0 || pageId || listOpen || insideId) return
      const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]
      t0 = null
      if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.3) fire(dy < 0 ? 1 : -1)
    }
    window.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('touchstart', ts, { passive: true })
    window.addEventListener('touchend', te, { passive: true })
    return () => { window.removeEventListener('wheel', wheel); window.removeEventListener('touchstart', ts); window.removeEventListener('touchend', te) }
  }, [webgl, step, pageId, listOpen, insideId])

  const onNear = useCallback((id) => { setNearId(id); if (!id) setDismissed(null) }, [])
  const onSail = useCallback(([x, z]) => { setStarted(true); setFocusId(null); setMode('sail'); setSail({ x, z, n: Math.random() }) }, [])
  const home = () => { setFocusId(null); setPageId(null); setListOpen(false); setMode('sail'); setStarted(false); setSail({ x: BOAT_START[0], z: BOAT_START[1], n: Math.random() }) }

  const cardId = focusId || (nearId !== dismissed ? nearId : null)
  const card = cardId && byId(cardId)
  cardRef.current = card ? card.id : null
  const page = pageId && byId(pageId)
  const p = c.profile
  const photo = asset(p.photo)
  const showIntro = !started && !page && !card && mode === 'sail'

  return (
    <div className={`world2 ${mobile ? 'is-mobile' : ''}`}>
      <div className="world-canvas" aria-hidden={!!page}>
        {webgl && (
          <Suspense fallback={null}>
            <Scene islands={islands} mode={mode} focusId={focusId} sail={sail} keys={keys} onNear={onNear} onPick={pick} onSail={onSail}
              reduced={reduced} mobile={mobile} paused={!!page || !!insideId} onReady={onReady} intro={!started && !card} entering={entering} />
          </Suspense>
        )}
      </div>

      {/* top bar */}
      <header className="hud-top">
        <button className="wordmark" onClick={home} aria-label="Back to the start">jiyakaushik<span>.</span>dev</button>
        <div className="row" style={{ gap: 8 }}>
          {c.links.resume && <a className="cbtn sm hide-sm" href={c.links.resume} target="_blank" rel="noopener noreferrer"><FileText size={15} /> Resume</a>}
          <button className="cbtn sm" onClick={() => openPage('contact')}>Contact</button>
          {c.links.github && <a className="cbtn sm icon" href={c.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GitHubIcon size={16} /></a>}
          {c.links.linkedin && <a className="cbtn sm icon" href={c.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedInIcon size={16} /></a>}
        </div>
      </header>

      {/* intro: photo beside the name */}
      <AnimatePresence>
        {showIntro && (
          <motion.section className="intro" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}>
            <div className="intro-id">
              {photo && <img src={photo} alt={p.name} width="640" height="640" />}
              <div>
                <span className="hi">Hi, I'm</span>
                <h1>{p.name}</h1>
              </div>
            </div>
            <p className="intro-head">{p.headline}</p>
            <p className="intro-sub">Computer Science student, competitive programmer and builder. Every island on this chart is a project or a part of my story. Sail to one, or start the tour.</p>
            <button className="icpc-pill" onClick={() => pick('icpc')}><Trophy size={14} /> Qualified · {c.icpc.title}, {c.icpc.site}</button>
            <div className="row" style={{ gap: 10, marginTop: 18 }}>
              {webgl && <button className="cbtn accent" onClick={() => pick(order[0].id)}><Navigation size={16} /> Start the tour</button>}
              <button className="cbtn" onClick={() => setListOpen(true)}><List size={16} /> See every island</button>
            </div>
            {webgl && <div className="scroll-cue"><span className="mouse" aria-hidden="true" /> {mobile ? 'Swipe up' : 'Scroll'} to sail from island to island</div>}
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {card && !page && !listOpen && !insideId && (
          <ArrivalCard s={card} index={order.findIndex((i) => i.id === card.id)} next={nextOf(card.id)}
            onStep={() => enter(card.id)} onFull={() => full(card.id)} onNext={() => pick(nextOf(card.id).id)}
            onClose={() => { setFocusId(null); setDismissed(nearId) }} />
        )}
      </AnimatePresence>

      {helm && !page && (
        <div className="helm-tip" role="status">
          {mobile ? 'Tap anywhere on the sea to sail there, or tap an island sign.' : <><Keyboard size={16} /> Arrow keys or WASD to steer · hold Space to go faster · click the sea to sail there</>}
          <button onClick={() => setHelm(false)} aria-label="Dismiss"><X size={14} /></button>
        </div>
      )}

      {/* bottom controls */}
      {webgl && !page && !insideId && (
        <nav className="dockbar" aria-label="Sailing controls">
          <button className="cbtn accent" onClick={() => pick(card ? nextOf(card.id).id : order[0].id)}><Navigation size={15} /> {card ? 'Next' : 'Tour'}</button>
          <button className="cbtn" onClick={() => setListOpen(true)}><List size={15} /> <span className="hide-xs">Islands</span></button>
          <button className="cbtn" onClick={() => { setMode(mode === 'chart' ? 'sail' : 'chart'); setFocusId(null); setStarted(true) }} aria-pressed={mode === 'chart'}>
            {mode === 'chart' ? <><Ship size={15} /> <span className="hide-xs">Sail</span></> : <><Map size={15} /> <span className="hide-xs">Chart</span></>}
          </button>
          <button className="cbtn" onClick={() => { setHelm(true); setMode('sail'); setFocusId(null); setStarted(true) }}><Compass size={15} /> <span className="hide-xs">Take the helm</span></button>
        </nav>
      )}

      <AnimatePresence>
        {listOpen && <IslandList islands={order} forced={!webgl} onClose={() => setListOpen(false)} onOpen={(id) => openPage(id)} />}
      </AnimatePresence>

      {insideId && !page && (
        <Suspense fallback={null}>
          <Interior island={byId(insideId)} c={c} mobile={mobile} reduced={reduced} next={nextOf(insideId)}
            onOut={() => { setFocusId(insideId); setInsideId(null) }}
            onFull={() => full(insideId)}
            onNext={() => { const n = nextOf(insideId); setInsideId(null); pick(n.id) }} />
        </Suspense>
      )}

      {page && (
        <IslandPage island={page} c={c} iris={iris} index={order.findIndex((i) => i.id === page.id)}
          onInside={webgl ? () => { const id = page.id; setPageId(null); setIris(false); history.replaceState(null, '', location.pathname); enter(id) } : null} next={nextOf(page.id)} prev={prevOf(page.id)} scrollTo={pageAnchor}
          onClose={closePage} onGo={(id) => openPage(id)} />
      )}
    </div>
  )
}
