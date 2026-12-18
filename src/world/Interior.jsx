import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AnimatePresence, motion } from 'framer-motion'
import * as THREE from 'three'
import { ArrowLeft, ArrowRight, BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { P, INK, CREAM } from './Scene'
import { GROUND } from './islands'
import { stationsFor } from './stations'

/*
  "Step inside": the roof comes off and you look into the island's building.
  Every object in the room is a card: pick one to read about that part of the project.
*/

const WOOD = '#d8b583', WOOD2 = '#c9a271', WALL = '#f4ecdc'

/* ───────── room objects (each ~1.4 units wide) ───────── */
function Board({ accent }) {
  return (
    <group>
      <P g="cyl8" p={[-0.55, 0.75, 0.1]} s={[0.06, 1.5, 0.06]} r={[0.12, 0, 0]} c="#8a6440" ink={false} />
      <P g="cyl8" p={[0.55, 0.75, 0.1]} s={[0.06, 1.5, 0.06]} r={[0.12, 0, 0]} c="#8a6440" ink={false} />
      <P p={[0, 1.05, 0]} s={[1.4, 0.95, 0.06]} c="#ffffff" />
      {[0.25, 0.05, -0.15].map((y, i) => <P key={y} p={[-0.15 + i * 0.1, 1.05 + y, 0.04]} s={[0.8 - i * 0.2, 0.05, 0.01]} c={i === 0 ? accent : '#5b6785'} ink={false} />)}
      <P p={[0.45, 0.85, 0.04]} s={[0.25, 0.25, 0.01]} c="#ffe28a" ink={false} />
    </group>
  )
}
function Desk({ accent }) {
  return (
    <group>
      <P p={[0, 0.72, 0]} s={[1.5, 0.08, 0.75]} c={WOOD2} />
      {[[-0.68, -0.3], [0.68, -0.3], [-0.68, 0.3], [0.68, 0.3]].map(([x, z]) => <P key={`${x}${z}`} p={[x, 0.36, z]} s={[0.07, 0.72, 0.07]} c="#8a6440" ink={false} />)}
      <P p={[0, 1.12, -0.15]} s={[0.8, 0.5, 0.05]} c="#2a3557" />
      <P p={[0, 1.12, -0.12]} s={[0.72, 0.42, 0.02]} c={accent} glow={accent} ink={false} />
      <P p={[0, 0.82, -0.15]} s={[0.08, 0.14, 0.08]} c="#2a3557" ink={false} />
      <P p={[0, 0.78, 0.15]} s={[0.55, 0.03, 0.18]} c="#eeeae0" ink={false} />
      <P g="cyl" p={[0.55, 0.84, 0.15]} s={[0.12, 0.16, 0.12]} c="#e8553a" />
      <P p={[0, 0.45, 0.65]} s={[0.55, 0.08, 0.5]} c="#2f6b8f" />
      <P p={[0, 0.8, 0.9]} s={[0.55, 0.65, 0.08]} c="#2f6b8f" />
    </group>
  )
}
function Shelf({ accent }) {
  const books = ['#e8553a', '#2f86b8', '#2f9c84', accent, '#e2a23a', '#7b68d6', '#1b2440']
  return (
    <group>
      <P p={[0, 0.95, 0]} s={[1.4, 1.9, 0.45]} c={WOOD2} />
      {[0.35, 0.95, 1.55].map((y, row) => (
        <group key={y}>
          <P p={[0, y - 0.22, 0.05]} s={[1.3, 0.05, 0.4]} c={WOOD} ink={false} />
          {books.slice(row, row + 5).map((bc, i) => <P key={i} p={[-0.5 + i * 0.22, y, 0.08]} s={[0.15, 0.4 - (i % 2) * 0.08, 0.3]} c={bc} ink={1.04} />)}
        </group>
      ))}
    </group>
  )
}
function Frames({ accent }) {
  return (
    <group position={[0, 1.55, 0]}>
      {[[-0.55, 0.15, 0.85, 0.6], [0.5, 0.25, 0.7, 0.85], [0.05, -0.55, 0.6, 0.45]].map(([x, y, w, h], i) => (
        <group key={i} position={[x, y, 0]}>
          <P p={[0, 0, 0]} s={[w, h, 0.06]} c={INK} ink={false} />
          <P p={[0, 0, 0.035]} s={[w - 0.1, h - 0.1, 0.02]} c={['#bfe3f2', accent, '#f2cad6'][i]} ink={false} />
          <P g="sphere" p={[0.1 * (i - 1), -0.05, 0.05]} s={[w * 0.35, w * 0.35, 0.02]} c={['#ffd54a', '#ffffff', '#8fc27d'][i]} ink={false} />
        </group>
      ))}
    </group>
  )
}
function Trophy() {
  return (
    <group>
      <P p={[0, 0.45, 0]} s={[0.8, 0.9, 0.8]} c="#e9e2d0" />
      <P g="cyl" p={[0, 1.0, 0]} s={[0.25, 0.2, 0.25]} c="#c9a24a" />
      <P g="taper" p={[0, 1.35, 0]} s={[0.6, 0.5, 0.6]} r={[Math.PI, 0, 0]} c="#e2b23a" glow="#6b4c08" />
      <P g="torus" p={[-0.33, 1.4, 0]} s={[0.32, 0.32, 0.5]} r={[0, Math.PI / 2, 0]} c="#e2b23a" ink={false} />
      <P g="torus" p={[0.33, 1.4, 0]} s={[0.32, 0.32, 0.5]} r={[0, Math.PI / 2, 0]} c="#e2b23a" ink={false} />
      <P g="octa" p={[0, 1.85, 0]} s={[0.18, 0.24, 0.18]} c="#fff3b0" glow="#ffd54a" ink={false} />
    </group>
  )
}
function Chest() {
  return (
    <group>
      <P p={[0, 0.3, 0]} s={[1.0, 0.6, 0.65]} c="#b0743f" />
      <P g="cyl" p={[0, 0.62, -0.05]} s={[1.0, 0.65, 0.5]} r={[0, 0, Math.PI / 2]} c="#c4854a" />
      {[-0.35, 0.35].map((x) => <P key={x} p={[x, 0.45, 0]} s={[0.08, 0.95, 0.7]} c="#e2b23a" ink={false} />)}
      <P p={[0, 0.5, 0.34]} s={[0.16, 0.2, 0.04]} c="#e2b23a" glow="#6b4c08" ink={false} />
      <P g="sphere" p={[0.62, 0.15, 0.25]} s={[0.15, 0.15, 0.15]} c="#ffd54a" glow="#8a6a0a" ink={false} />
    </group>
  )
}
function Armchair({ accent }) {
  return (
    <group>
      <P p={[0, 0.3, 0]} s={[1.1, 0.4, 0.9]} c={accent} />
      <P p={[0, 0.8, -0.38]} s={[1.1, 0.75, 0.18]} c={accent} />
      <P p={[-0.5, 0.55, 0.02]} s={[0.16, 0.45, 0.88]} c={accent} />
      <P p={[0.5, 0.55, 0.02]} s={[0.16, 0.45, 0.88]} c={accent} />
      <P p={[0.02, 0.56, 0.05]} s={[0.4, 0.22, 0.35]} c="#fff3dc" ink={1.04} />
    </group>
  )
}
function Kiosk({ accent }) {
  return (
    <group>
      <P p={[0, 0.6, 0]} s={[0.8, 1.2, 0.55]} c="#e9e2d0" />
      <P p={[0, 1.35, -0.05]} s={[0.85, 0.65, 0.12]} r={[-0.25, 0, 0]} c="#2a3557" />
      <P p={[0, 1.36, 0.02]} s={[0.72, 0.52, 0.02]} r={[-0.25, 0, 0]} c={accent} glow={accent} ink={false} />
      <P p={[0, 0.75, 0.29]} s={[0.4, 0.06, 0.03]} c={INK} ink={false} />
    </group>
  )
}
function Mailbox() {
  return (
    <group>
      <P g="cyl8" p={[0, 0.5, 0]} s={[0.1, 1.0, 0.1]} c="#8a6440" ink={false} />
      <P p={[0, 1.1, 0]} s={[0.5, 0.42, 0.75]} c="#2f6bff" />
      <P g="cyl" p={[0, 1.31, 0]} s={[0.5, 0.75, 0.42]} r={[Math.PI / 2, 0, 0]} c="#2f6bff" />
      <P p={[0.3, 1.35, 0.15]} s={[0.03, 0.4, 0.15]} c="#e8553a" ink={false} />
      <P p={[0, 1.15, 0.39]} s={[0.3, 0.05, 0.02]} c={INK} ink={false} />
    </group>
  )
}
const OBJ = { board: Board, desk: Desk, shelf: Shelf, frames: Frames, trophy: Trophy, chest: Chest, armchair: Armchair, kiosk: Kiosk, mailbox: Mailbox }
const LABEL_Y = { board: 1.9, desk: 1.65, shelf: 2.25, frames: 2.55, trophy: 2.25, chest: 1.25, armchair: 1.45, kiosk: 2.0, mailbox: 1.85 }

/* floor slots: [x, z, rotY]; frames always hang on the back wall */
const SLOTS = [[-2.7, -2.4, 0.25], [2.9, -2.3, -0.3], [-3.2, 0.6, Math.PI / 2 - 0.2], [3.1, 0.7, -0.6], [-1.3, 2.3, 0.15], [1.7, 2.4, -0.25], [0.3, 0.1, 0]]
const WALL_SLOT = [0.2, -3.62, 0]

function place(stations) {
  let k = 0
  return stations.map((s) => {
    if (s.obj === 'frames') return { ...s, pos: [WALL_SLOT[0], 0, WALL_SLOT[1]], rot: 0 }
    const [x, z, r] = SLOTS[k++ % SLOTS.length]
    return { ...s, pos: [x, 0, z], rot: r }
  })
}

/* Projects each object's sign position to the screen and moves the DOM labels (no React re-render) */
function LabelProjector({ placed, labels }) {
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    placed.forEach((s) => {
      const el = labels.current[s.key]
      if (!el) return
      v.set(s.pos[0], LABEL_Y[s.obj] || 1.8, s.pos[2]).project(camera)
      const x = (v.x * 0.5 + 0.5) * size.width, y = (-v.y * 0.5 + 0.5) * size.height
      el.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
      el.style.opacity = v.z < 1 ? '1' : '0'
    })
  })
  return null
}

function Room({ tint, accent, placed, onPick, reduced }) {
  return (
    <group>
      {/* island ground around the house */}
      <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[11, 11.6, 0.4, 64]} /><meshLambertMaterial color={tint} /></mesh>
      <mesh position={[0, -0.25, 0]} scale={[1.01, 1.05, 1.01]}><cylinderGeometry args={[11, 11.6, 0.4, 64]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      {/* floor with planks */}
      <P p={[0, 0, 0]} s={[9.2, 0.2, 7.8]} c={WOOD} ink={1.01} />
      {Array.from({ length: 11 }, (_, i) => <P key={i} p={[-4.2 + i * 0.84, 0.105, 0]} s={[0.02, 0.01, 7.7]} c={WOOD2} ink={false} />)}
      {/* cutaway walls */}
      <P p={[0, 1.8, -3.95]} s={[9.2, 3.6, 0.18]} c={WALL} ink={1.01} />
      <P p={[-4.65, 1.8, 0]} s={[0.18, 3.6, 7.8]} c={WALL} ink={1.01} />
      <P p={[0, 0.12, -3.84]} s={[9.2, 0.24, 0.05]} c={INK} ink={false} />
      <P p={[-4.55, 0.12, 0]} s={[0.05, 0.24, 7.8]} c={INK} ink={false} />
      {/* windows */}
      <group position={[-2.6, 2.1, -3.84]}>
        <P p={[0, 0, 0]} s={[1.5, 1.1, 0.06]} c={INK} ink={false} />
        <P p={[0, 0, 0.03]} s={[1.38, 0.98, 0.02]} c="#a9d6f2" glow="#5aa8d6" ink={false} />
        <P p={[0, 0, 0.05]} s={[0.05, 1.0, 0.02]} c={INK} ink={false} />
        <P p={[0, 0, 0.05]} s={[1.4, 0.05, 0.02]} c={INK} ink={false} />
      </group>
      <group position={[-4.55, 2.1, 1.2]} rotation={[0, Math.PI / 2, 0]}>
        <P p={[0, 0, 0]} s={[1.5, 1.1, 0.06]} c={INK} ink={false} />
        <P p={[0, 0, 0.03]} s={[1.38, 0.98, 0.02]} c="#a9d6f2" glow="#5aa8d6" ink={false} />
        <P p={[0, 0, 0.05]} s={[0.05, 1.0, 0.02]} c={INK} ink={false} />
      </group>
      {/* rug, plant, lamp */}
      <mesh position={[0.2, 0.12, 0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]}><circleGeometry args={[1.7, 48]} /><meshLambertMaterial color={accent} /></mesh>
      <mesh position={[0.2, 0.125, 0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]}><ringGeometry args={[1.35, 1.45, 48]} /><meshBasicMaterial color="#fff6e0" /></mesh>
      <group position={[4.0, 0.1, -3.3]}>
        <P g="taper" p={[0, 0.25, 0]} s={[0.45, 0.5, 0.45]} c="#c8643f" />
        <P g="blob" p={[0, 0.75, 0]} s={[0.7, 0.7, 0.7]} c="#5f9e5a" />
        <P g="blob" p={[0.15, 1.15, 0]} s={[0.45, 0.45, 0.45]} c="#4f8f4a" />
      </group>
      <group position={[-4.0, 0.1, 3.1]}>
        <P g="cyl8" p={[0, 0.8, 0]} s={[0.05, 1.6, 0.05]} c={INK} ink={false} />
        <P g="taper" p={[0, 1.7, 0]} s={[0.5, 0.4, 0.5]} c="#ffe8a8" glow="#d9a640" />
        <pointLight position={[0, 1.6, 0]} color="#ffd79a" intensity={reduced ? 3 : 4} distance={5} />
      </group>
      {placed.map((s) => {
        const O = OBJ[s.obj] || Desk
        return (
          <group key={s.key} position={s.pos} rotation={[0, s.rot, 0]}>
            <group onClick={(e) => { e.stopPropagation(); onPick(s.key) }} onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
              <O accent={accent} />
            </group>
          </group>
        )
      })}
    </group>
  )
}

function Rig({ mobile, reduced }) {
  const { camera } = useThree()
  const t0 = useRef(null)
  const look = useMemo(() => new THREE.Vector3(0, 0.6, -0.2), [])
  useFrame((state) => {
    if (t0.current === null) t0.current = state.clock.elapsedTime
    const t = reduced ? 1 : Math.min(1, (state.clock.elapsedTime - t0.current) / 1.4)
    const e = 1 - Math.pow(1 - t, 3)
    const end = mobile ? new THREE.Vector3(8.5, 15, 15.5) : new THREE.Vector3(7.2, 9.4, 11.2)
    const start = new THREE.Vector3(0.5, 22, 4)
    camera.position.lerpVectors(start, end, e)
    if (!reduced && t === 1) {
      camera.position.x += state.pointer.x * 0.6
      camera.position.y += state.pointer.y * 0.3
    }
    camera.lookAt(look)
  })
  return null
}

export default function Interior({ island, c, mobile, reduced, onOut, onFull, onNext, next }) {
  const stations = useMemo(() => stationsFor(island.id, c).filter((s) => s.body), [island.id, c])
  const placed = useMemo(() => place(stations), [stations])
  const labels = useRef({})
  const [active, setActive] = useState(null)
  const idx = stations.findIndex((s) => s.key === active)
  const cur = idx >= 0 ? stations[idx] : null
  const tint = GROUND[island.ground] || '#8fc27d'

  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') { if (active) setActive(null); else onOut() }
      if (e.key === 'ArrowRight' && stations.length) setActive(stations[(idx + 1 + stations.length) % stations.length].key)
      if (e.key === 'ArrowLeft' && stations.length) setActive(stations[(idx - 1 + stations.length) % stations.length].key)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [active, idx, stations, onOut])

  return (
    <div className="inside" role="dialog" aria-modal="true" aria-label={`Inside ${island.sign}`}>
      <div className="inside-canvas">
      <Canvas dpr={mobile ? [1, 1.5] : [1, 1.75]} camera={{ position: [0.5, 22, 4], fov: mobile ? 46 : 36 }} gl={{ antialias: true }}
        onCreated={({ scene, gl }) => { scene.background = new THREE.Color('#3f86cf'); gl.toneMapping = THREE.NoToneMapping }}
        onPointerMissed={() => setActive(null)}>
        <hemisphereLight args={['#ffffff', '#b9c6d8', 1.3]} />
        <directionalLight position={[6, 14, 8]} intensity={1.3} color="#fff4e2" />
        <Rig mobile={mobile} reduced={reduced} />
        <Room tint={tint} accent={island.roof || '#e8553a'} placed={placed} onPick={setActive} reduced={reduced} />
        <LabelProjector placed={placed} labels={labels} />
      </Canvas>
      </div>
      <div className="room-labels">
        {placed.map((s) => (
          <button key={s.key} ref={(el) => { labels.current[s.key] = el }} className={`sign room ${active === s.key ? 'on' : ''}`} onClick={() => setActive(s.key)}>{s.label}</button>
        ))}
      </div>

      <div className="inside-top">
        <div className="inside-title"><span className="glyph" style={{ '--g': tint }} /><div><small>Inside</small><b>{island.title}</b></div></div>
      </div>
      {!cur && <div className="inside-hint">Pick anything in the room to open its card</div>}

      <AnimatePresence mode="wait">
        {cur && (
          <motion.section key={cur.key} className={`room-card tok-light ${cur.wide ? 'wide' : ''}`} initial={{ opacity: 0, y: 20, rotate: -1.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }} aria-live="polite">
            <div className="rc-top">
              <span className="num">{String(idx + 1).padStart(2, '0')} / {String(stations.length).padStart(2, '0')}</span>
              <div className="row" style={{ gap: 6 }}>
                <button className="rc-btn" onClick={() => setActive(stations[(idx - 1 + stations.length) % stations.length].key)} aria-label="Previous card"><ChevronLeft size={16} /></button>
                <button className="rc-btn" onClick={() => setActive(stations[(idx + 1) % stations.length].key)} aria-label="Next card"><ChevronRight size={16} /></button>
                <button className="rc-btn" onClick={() => setActive(null)} aria-label="Close card"><X size={16} /></button>
              </div>
            </div>
            <h2>{cur.title}</h2>
            <div className="rc-body">{cur.body}</div>
          </motion.section>
        )}
      </AnimatePresence>

      <nav className="dockbar inside-dock" aria-label="Room controls">
        <button className="cbtn" onClick={onOut}><ArrowLeft size={15} /> Step outside</button>
        <button className="cbtn dark" onClick={onFull}><BookOpen size={15} /> <span className="hide-xs">Full story</span></button>
        {next && <button className="cbtn accent" onClick={onNext}><span className="hide-xs">Next:</span> {next.sign} <ArrowRight size={15} /></button>}
      </nav>
    </div>
  )
}
