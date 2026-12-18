import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { BOAT_START, GROUND, buildDecor } from './islands'

/*
  A daylight sea chart. Everything is built from code: no model files, no photos.
  - Sea: custom shader with topographic contour lines, shallows, foam rings and sparkles.
  - Islands: terraced ground with ink outlines, one small building per island, trees and a dock.
  - Boat: sail with arrow keys / WASD, Space to boost, or click the sea or an island.
*/

const INK = '#1b2440'
const SKY_TOP = new THREE.Color('#79b2e6')
const HORIZON = new THREE.Color('#d5eaf8')
const CREAM = '#fbf6ea'

/* ───────── shared geometry & materials ───────── */
const roofGeo = (() => {
  const s = new THREE.Shape()
  s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 0.5); s.lineTo(-0.5, 0)
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false })
  g.translate(0, -0.25, -0.5)
  return g
})()
const G = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
  cyl8: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
  taper: new THREE.CylinderGeometry(0.4, 0.5, 1, 20),
  cone: new THREE.ConeGeometry(0.5, 1, 18),
  sphere: new THREE.SphereGeometry(0.5, 18, 14),
  blob: new THREE.IcosahedronGeometry(0.5, 1),
  dome: new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
  octa: new THREE.OctahedronGeometry(0.5, 0),
  torus: new THREE.TorusGeometry(0.5, 0.06, 8, 40),
  roof: roofGeo,
}
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })
const matCache = new Map()
function lambert(color, emissive) {
  const k = color + (emissive || '')
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshLambertMaterial({ color, flatShading: true, ...(emissive ? { emissive, emissiveIntensity: 0.9 } : {}) }))
  return matCache.get(k)
}

/* One illustrated part: a shape plus its ink outline */
function P({ g = 'box', c = CREAM, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], ink = 1.07, glow }) {
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={G[g]} material={lambert(c, glow)} />
      {ink && <mesh geometry={G[g]} material={inkMat} scale={ink} />}
    </group>
  )
}

/* ───────── buildings (all ~1.4 units wide before island scaling) ───────── */
function Windows({ n = 2, y = 0.45, z = 0.43, w = 1 }) {
  return Array.from({ length: n }, (_, i) => (
    <P key={i} p={[(i - (n - 1) / 2) * (w / n) * 1.1, y, z]} s={[0.17, 0.17, 0.04]} c="#2f3d5c" ink={false} />
  ))
}
function Spinner({ children, speed = 1, reduced }) {
  const g = useRef()
  useFrame((_, dt) => { if (g.current && !reduced) g.current.rotation.y += dt * speed })
  return <group ref={g}>{children}</group>
}

const BUILDINGS = {
  house: ({ roof }) => (
    <group>
      <P p={[0, 0.38, 0]} s={[1.15, 0.76, 0.9]} />
      <P g="roof" p={[0, 1.02, 0]} s={[1.38, 1.1, 1.05]} c={roof} />
      <P p={[0.34, 1.2, -0.18]} s={[0.16, 0.42, 0.16]} c="#b65a49" />
      <P p={[0, 0.2, 0.46]} s={[0.24, 0.4, 0.04]} c="#7a4b36" ink={false} />
      <Windows n={2} w={0.9} y={0.48} z={0.46} />
    </group>
  ),
  vault: ({ roof, reduced }) => (
    <group>
      <P g="cyl" p={[0, 0.2, 0]} s={[1.9, 0.4, 1.9]} c="#e9e2d0" />
      {[0, 1, 2, 3, 4, 5].map((i) => <P key={i} g="cyl8" p={[Math.cos(i * 1.047) * 0.68, 0.9, Math.sin(i * 1.047) * 0.68]} s={[0.14, 1.0, 0.14]} />)}
      <P g="cyl" p={[0, 0.9, 0]} s={[1.15, 1.0, 1.15]} />
      <P g="cyl" p={[0, 1.46, 0]} s={[1.6, 0.14, 1.6]} c={roof} />
      <P g="dome" p={[0, 1.52, 0]} s={[1.15, 1.15, 1.15]} c={roof} />
      <Spinner speed={0.8} reduced={reduced}>
        <P g="octa" p={[0, 2.55, 0]} s={[0.46, 0.62, 0.46]} c="#5ee6ff" glow="#2bb8d9" />
        <mesh position={[0, 2.55, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={G.torus} scale={[1.3, 1.3, 0.6]} material={lambert('#5ee6ff', '#2bb8d9')} />
      </Spinner>
    </group>
  ),
  lab: ({ roof }) => (
    <group>
      <P p={[-0.15, 0.35, 0]} s={[1.3, 0.7, 0.95]} />
      <P g="dome" p={[0.25, 0.7, 0]} s={[0.85, 0.85, 0.85]} c="#f4f7fb" />
      <P p={[-0.15, 0.74, 0]} s={[1.36, 0.08, 1.0]} c={roof} />
      <P g="cyl8" p={[-0.55, 1.0, -0.1]} s={[0.06, 0.55, 0.06]} c={INK} ink={false} />
      <P g="dome" p={[-0.55, 1.3, -0.1]} s={[0.55, 0.55, 0.55]} r={[-0.9, 0, 0.3]} c="#f4f7fb" />
      <Windows n={3} w={1.1} y={0.4} z={0.49} />
    </group>
  ),
  observatory: ({ roof }) => (
    <group>
      <P g="cyl" p={[0, 0.45, 0]} s={[1.15, 0.9, 1.15]} />
      <P g="dome" p={[0, 0.9, 0]} s={[1.15, 1.15, 1.15]} c={roof} />
      <P p={[0, 1.15, 0.33]} s={[0.16, 0.5, 0.22]} r={[0.5, 0, 0]} c="#2f3d5c" ink={false} />
      <P g="cyl8" p={[0.25, 1.5, 0.35]} s={[0.12, 0.7, 0.12]} r={[0.7, 0, 0]} c="#e9e2d0" />
    </group>
  ),
  library: ({ roof }) => (
    <group>
      <P p={[0, 0.1, 0.1]} s={[1.75, 0.2, 1.2]} c="#e9e2d0" />
      <P p={[0, 0.55, -0.05]} s={[1.5, 0.7, 0.85]} />
      {[-0.55, -0.18, 0.18, 0.55].map((x) => <P key={x} g="cyl8" p={[x, 0.55, 0.45]} s={[0.12, 0.7, 0.12]} />)}
      <P g="roof" p={[0, 1.08, 0.05]} s={[1.75, 0.7, 1.15]} c={roof} />
    </group>
  ),
  gym: ({ roof }) => (
    <group>
      <P p={[0, 0.4, 0]} s={[1.45, 0.8, 1.0]} />
      <P p={[0, 0.82, 0]} s={[1.55, 0.08, 1.1]} c={roof} />
      <P g="cyl8" p={[0, 1.05, 0]} s={[0.07, 1.1, 0.07]} r={[0, 0, Math.PI / 2]} c={INK} ink={false} />
      <P g="cyl" p={[-0.5, 1.05, 0]} s={[0.36, 0.12, 0.36]} r={[0, 0, Math.PI / 2]} c={INK} />
      <P g="cyl" p={[0.5, 1.05, 0]} s={[0.36, 0.12, 0.36]} r={[0, 0, Math.PI / 2]} c={INK} />
      <Windows n={3} w={1.2} y={0.42} z={0.51} />
    </group>
  ),
  workshop: ({ roof }) => (
    <group>
      <P p={[0, 0.38, 0]} s={[1.4, 0.76, 0.95]} />
      <P g="roof" p={[-0.35, 0.92, 0]} s={[0.7, 0.7, 1.0]} c={roof} />
      <P g="roof" p={[0.35, 0.92, 0]} s={[0.7, 0.7, 1.0]} c={roof} />
      <P g="cyl8" p={[0.5, 1.25, -0.3]} s={[0.18, 0.7, 0.18]} c="#6b7385" />
      <P g="torus" p={[-0.2, 0.5, 0.5]} s={[0.55, 0.55, 0.8]} c={roof} ink={false} />
    </group>
  ),
  office: ({ roof }) => (
    <group>
      <P p={[0, 0.95, 0]} s={[0.95, 1.9, 0.95]} />
      {[0.5, 0.95, 1.4].map((y) => <P key={y} p={[0, y, 0.49]} s={[0.75, 0.14, 0.03]} c="#2f3d5c" ink={false} />)}
      <P p={[0, 1.95, 0]} s={[1.05, 0.12, 1.05]} c={roof} />
      <P g="cyl8" p={[0.25, 2.3, 0.1]} s={[0.04, 0.6, 0.04]} c={INK} ink={false} />
    </group>
  ),
  lighthouse: ({ roof, reduced }) => (
    <group>
      {[0, 1, 2, 3].map((i) => <P key={i} g="taper" p={[0, 0.3 + i * 0.5, 0]} s={[0.8 - i * 0.1, 0.5, 0.8 - i * 0.1]} c={i % 2 ? '#d9483b' : CREAM} />)}
      <P g="cyl" p={[0, 2.12, 0]} s={[0.7, 0.08, 0.7]} c={INK} ink={false} />
      <P g="cyl" p={[0, 2.35, 0]} s={[0.44, 0.4, 0.44]} c="#fff3b0" glow="#ffd54a" />
      <P g="cone" p={[0, 2.78, 0]} s={[0.6, 0.45, 0.6]} c={roof} />
      <Spinner speed={1.3} reduced={reduced}>
        <mesh position={[1.4, 2.35, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.45, 2.6, 16, 1, true]} />
          <meshBasicMaterial color="#fff3b0" transparent opacity={0.28} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </Spinner>
    </group>
  ),
  monument: ({ roof }) => (
    <group>
      <P p={[0, 0.2, 0]} s={[1.1, 0.4, 1.1]} c="#e9e2d0" />
      <P p={[0, 0.55, 0]} s={[0.7, 0.3, 0.7]} c="#e9e2d0" />
      <P g="cyl" p={[0, 0.85, 0]} s={[0.2, 0.3, 0.2]} c={roof} />
      <P g="taper" p={[0, 1.25, 0]} s={[0.75, 0.6, 0.75]} r={[Math.PI, 0, 0]} c={roof} glow="#7a5a10" />
      <P g="torus" p={[-0.38, 1.3, 0]} s={[0.4, 0.4, 0.6]} r={[0, Math.PI / 2, 0]} c={roof} ink={false} />
      <P g="torus" p={[0.38, 1.3, 0]} s={[0.4, 0.4, 0.6]} r={[0, Math.PI / 2, 0]} c={roof} ink={false} />
    </group>
  ),
  cabins: ({ roof }) => (
    <group>
      {[[-0.55, 0, 0.1, roof], [0.5, 0, -0.2, '#2f86b8'], [0.05, 0, 0.6, '#2f9c84']].map(([x, , z, rc], i) => (
        <group key={i} position={[x, 0, z]} scale={0.55}>
          <P p={[0, 0.38, 0]} s={[1.1, 0.76, 0.9]} />
          <P g="roof" p={[0, 1.02, 0]} s={[1.32, 1.1, 1.05]} c={rc} />
        </group>
      ))}
    </group>
  ),
  post: ({ roof }) => (
    <group>
      <P p={[0, 0.38, 0]} s={[1.0, 0.76, 0.85]} />
      <P g="roof" p={[0, 1.0, 0]} s={[1.2, 1.0, 1.0]} c={roof} />
      <P p={[0, 0.66, 0.44]} s={[0.6, 0.14, 0.04]} c={roof} ink={false} />
      <P g="cyl8" p={[0.75, 0.3, 0.45]} s={[0.05, 0.6, 0.05]} c={INK} ink={false} />
      <P p={[0.75, 0.66, 0.45]} s={[0.26, 0.2, 0.34]} c="#2f6bff" />
      <P g="cyl8" p={[-0.7, 0.75, 0.3]} s={[0.04, 1.5, 0.04]} c={INK} ink={false} />
      <P p={[-0.53, 1.35, 0.3]} s={[0.32, 0.2, 0.02]} c={roof} ink={false} />
    </group>
  ),
}
const BUILDING_HEIGHT = { vault: 3.1, lighthouse: 3.0, office: 2.5, observatory: 1.9, lab: 1.7, cabins: 0.9, monument: 1.6 }

/* ───────── islands ───────── */
function seeded(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 } }
function hash(str) { let h = 7; for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) % 2147483647; return h || 1 }

function tierGeo(r, h, a1, a2) {
  const g = new THREE.CylinderGeometry(r, r * 1.06, h, 56, 1)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i)
    const ang = Math.atan2(z, x)
    const k = 1 + Math.sin(ang * 3 + a1) * 0.07 + Math.sin(ang * 5 + a2) * 0.04
    p.setXYZ(i, x * k, p.getY(i), z * k)
  }
  g.computeVertexNormals()
  return g
}

function Island({ s, onPick, active, reduced, showLabel, entering }) {
  const built = useMemo(() => {
    const rnd = seeded(hash(s.id))
    const a1 = rnd() * 6.28, a2 = rnd() * 6.28
    const tiers = [{ r: s.r, h: 0.5, y: 0.05, c: '#f1e3c2' }]
    const steps = [0.8, 0.56, 0.36].slice(0, s.tiers)
    steps.forEach((k, i) => tiers.push({ r: s.r * k, h: 0.42, y: 0.5 + i * 0.4, c: i === 0 ? GROUND[s.ground] : shade(GROUND[s.ground], 1 - i * 0.07) }))
    const geos = tiers.map((t) => tierGeo(t.r, t.h, a1, a2))
    const top = tiers[tiers.length - 1]
    const topY = top.y + top.h / 2
    const t1 = tiers[1]
    const ring = s.tiers > 1 ? [tiers[2].r * 1.08 + 0.15, t1.r * 0.92] : [Math.min(0.95, t1.r * 0.45), t1.r * 0.85]
    const trees = []
    const n = 3 + Math.floor(rnd() * 3)
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI * 0.95 + (i / n) * Math.PI * 1.1 + rnd() * 0.3 // mostly behind / beside the building
      const rr = ring[0] + rnd() * Math.max(0.05, ring[1] - ring[0])
      trees.push({ x: Math.cos(ang) * rr, z: Math.sin(ang) * rr, pine: rnd() > 0.5, sc: 0.75 + rnd() * 0.45 })
    }
    return { tiers, geos, topY, t1Top: t1.y + t1.h / 2, trees }
  }, [s])
  const B = s.building === 'none' ? null : BUILDINGS[s.building] || BUILDINGS.house
  const sc = s.decor ? s.r * 0.55 : THREE.MathUtils.clamp(s.r / 2.3, 0.85, 1.3)
  const labelY = built.topY + (BUILDING_HEIGHT[s.building] || 1.4) * sc + 0.7

  return (
    <group position={[s.x, 0, s.z]}>
      <group onClick={s.decor ? undefined : (e) => { e.stopPropagation(); onPick(s.id) }}>
        {built.tiers.map((t, i) => (
          <group key={i} position={[0, t.y, 0]}>
            <mesh geometry={built.geos[i]} material={lambert(t.c)} />
            <mesh geometry={built.geos[i]} material={inkMat} scale={[1.025, 1.08, 1.025]} />
          </group>
        ))}
        {/* dock facing the camera side */}
        {!s.decor && <group position={[s.r * 0.25, 0.22, s.r * 0.98]}>
          {[0, 1, 2, 3].map((i) => <P key={i} p={[0, 0, i * 0.24]} s={[0.5, 0.05, 0.2]} c="#c79a63" ink={1.12} />)}
          <P g="cyl8" p={[0.27, -0.05, 0.8]} s={[0.07, 0.45, 0.07]} c="#8a6440" ink={false} />
          <P g="cyl8" p={[-0.27, -0.05, 0.8]} s={[0.07, 0.45, 0.07]} c="#8a6440" ink={false} />
        </group>}
        {built.trees.map((t, i) => (
          <group key={i} position={[t.x, built.t1Top, t.z]} scale={t.sc}>
            <P g="cyl8" p={[0, 0.12, 0]} s={[0.07, 0.25, 0.07]} c="#8a6440" ink={false} />
            {t.pine
              ? <P g="cone" p={[0, 0.5, 0]} s={[0.42, 0.65, 0.42]} c="#3f7d4f" />
              : <P g="blob" p={[0, 0.45, 0]} s={[0.48, 0.48, 0.48]} c="#5f9e5a" />}
          </group>
        ))}
        <group position={[0, built.topY, 0]} scale={sc}>
          {B && <B roof={s.roof} reduced={reduced} />}
          {entering && <pointLight position={[0, 0.4, 0.9]} color="#ffcf8a" intensity={6} distance={4} />}
        </group>
      </group>
      {showLabel && !s.decor && (
        <Html position={[0, labelY, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'auto' }}>
          <button className={`sign ${active ? 'on' : ''} ${s.id === 'securapay' ? 'big' : ''}`} onClick={() => onPick(s.id)}>{s.sign}</button>
        </Html>
      )}
    </group>
  )
}
function shade(hex, k) { const c = new THREE.Color(hex); c.multiplyScalar(k); return `#${c.getHexString()}` }

/* ───────── sea ───────── */
const seaVert = /* glsl */ `
uniform float uTime;
varying vec3 vW;
void main() {
  vec3 p = position;
  p.y += (sin(p.x * 0.3 + uTime * 0.8) + sin(p.z * 0.37 + uTime * 0.6)) * 0.05;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`
const seaFrag = /* glsl */ `
uniform float uTime;
uniform vec4 uIsl[48];
uniform int uCount;
uniform vec3 uFog;
uniform float uNear;
uniform float uFar;
varying vec3 vW;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
void main() {
  float dist = length(vW - cameraPosition);
  float d = 1000.0;
  for (int i = 0; i < 48; i++) { if (i >= uCount) break; d = min(d, length(vW.xz - uIsl[i].xy) - uIsl[i].z); }

  float n = fbm(vW.xz * 0.075 + vec2(uTime * 0.006, uTime * 0.004));
  vec3 col = mix(vec3(0.16, 0.40, 0.70), vec3(0.25, 0.55, 0.83), smoothstep(0.25, 0.75, n));

  // topographic contour lines
  float cl = n * 10.0;
  float w = fwidth(cl);
  float fr = fract(cl);
  float line = 1.0 - smoothstep(0.0, w * 1.4, min(fr, 1.0 - fr));
  col = mix(col, vec3(0.88, 0.95, 1.0), line * 0.42 * (1.0 - smoothstep(14.0, 55.0, dist)));

  // shallows and lagoons around islands
  col = mix(col, vec3(0.33, 0.73, 0.83), (1.0 - smoothstep(0.0, 2.6, d)) * 0.8);
  col = mix(col, vec3(0.62, 0.89, 0.89), (1.0 - smoothstep(0.0, 1.0, d)) * 0.85);
  // foam rings that breathe
  float f1 = 1.0 - smoothstep(0.0, 0.09, abs(d - 0.18 - 0.05 * sin(uTime * 1.4 + vW.x * 1.3)));
  float f2 = 1.0 - smoothstep(0.0, 0.06, abs(d - 0.9 - 0.12 * sin(uTime * 0.9 + vW.z * 0.8)));
  float f3 = 1.0 - smoothstep(0.0, 0.05, abs(d - 1.7 - 0.15 * sin(uTime * 0.7 + vW.x * 0.6)));
  col = mix(col, vec3(1.0), clamp(f1 * 0.95 + f2 * 0.55 + f3 * 0.3, 0.0, 1.0));

  // twinkling sparkles
  vec2 cell = floor(vW.xz * 0.9);
  float h = hash(cell);
  float c = length(fract(vW.xz * 0.9) - 0.5);
  float tw = step(0.975, h) * (0.5 + 0.5 * sin(uTime * 2.5 + h * 60.0));
  col += vec3(1.0) * tw * (1.0 - smoothstep(0.02, 0.07, c)) * (1.0 - smoothstep(10.0, 30.0, dist));

  col = mix(col, uFog, smoothstep(uNear, uFar, dist));
  gl_FragColor = vec4(col, 1.0);
}`

function Sea({ islands, reduced, mobile, onSail }) {
  const mat = useRef()
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uIsl: { value: Array.from({ length: 48 }, (_, i) => islands[i] ? new THREE.Vector4(islands[i].x, islands[i].z, islands[i].r * 1.02, 0) : new THREE.Vector4(999, 999, 0, 0)) },
    uCount: { value: Math.min(islands.length, 48) },
    uFog: { value: HORIZON },
    uNear: { value: 45 },
    uFar: { value: 120 },
  }), [islands])
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(280, 280, mobile ? 90 : 160, mobile ? 90 : 160); g.rotateX(-Math.PI / 2); return g }, [mobile])
  useFrame((st) => { if (mat.current && !reduced) mat.current.uniforms.uTime.value = st.clock.elapsedTime })
  return (
    <mesh geometry={geo} onClick={(e) => { e.stopPropagation(); onSail([e.point.x, e.point.z]) }}>
      <shaderMaterial ref={mat} vertexShader={seaVert} fragmentShader={seaFrag} uniforms={uniforms} />
    </mesh>
  )
}

function Sky() {
  const uniforms = useMemo(() => ({ uTop: { value: SKY_TOP }, uHorizon: { value: HORIZON } }), [])
  return (
    <mesh scale={190}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial side={THREE.BackSide} depthWrite={false} uniforms={uniforms}
        vertexShader={'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }'}
        fragmentShader={'uniform vec3 uTop; uniform vec3 uHorizon; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(uHorizon, uTop, smoothstep(0.0, 0.45, vP.y)), 1.0); }'} />
    </mesh>
  )
}

const cloudMat = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#e8f1fa', emissiveIntensity: 0.55, flatShading: false, fog: false })
const cloudInk = new THREE.MeshBasicMaterial({ color: '#9db6cf', side: THREE.BackSide, fog: false })
function Clouds({ reduced }) {
  const g = useRef()
  const clouds = useMemo(() => {
    const rnd = seeded(42)
    return Array.from({ length: 9 }, (_, i) => {
      const ang = -Math.PI * 0.95 + (i / 9) * Math.PI * 0.9 + rnd() * 0.15
      const R = 95 + rnd() * 30
      return { x: Math.cos(ang) * R, z: Math.sin(ang) * R, y: 9 + rnd() * 12, s: 5 + rnd() * 5, puffs: Array.from({ length: 4 }, (_, k) => [(k - 1.5) * 0.9 + rnd() * 0.3, rnd() * 0.4, rnd() * 0.4, 0.9 + rnd() * 0.7]) }
    })
  }, [])
  useFrame((_, dt) => { if (g.current && !reduced) g.current.rotation.y += dt * 0.004 })
  return (
    <group ref={g}>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]} scale={[c.s, c.s * 0.55, c.s]} rotation={[0, -Math.atan2(c.z, c.x) - Math.PI / 2, 0]}>
          {c.puffs.map(([x, y, z, r], k) => (
            <group key={k} position={[x, y, z]} scale={r}>
              <mesh geometry={G.sphere} material={cloudMat} />
              <mesh geometry={G.sphere} material={cloudInk} scale={1.04} />
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

/* ───────── boat ───────── */
const sailGeo = (() => {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 1.1); s.lineTo(0.7, 0.05); s.lineTo(0, 0)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }); g.translate(-0.2, -0.5, -0.02); return g
})()
function Boat({ boatRef }) {
  return (
    <group ref={boatRef}>
      <group rotation={[0, Math.PI / 2, 0]}>
        <P p={[0, 0.14, 0]} s={[1.15, 0.26, 0.5]} c="#ffffff" />
        <P p={[0, 0.2, 0]} s={[1.17, 0.06, 0.52]} c="#e8553a" ink={false} />
        <P g="cone" p={[0.7, 0.14, 0]} s={[0.36, 0.42, 0.36]} r={[0, 0, -Math.PI / 2]} c="#ffffff" />
        <P p={[-0.25, 0.4, 0]} s={[0.35, 0.22, 0.34]} c="#f1e3c2" />
        <P g="cyl8" p={[0.05, 0.85, 0]} s={[0.05, 1.25, 0.05]} c={INK} ink={false} />
      </group>
      <group position={[0, 0.85, 0.05]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh geometry={sailGeo} material={lambert('#fffdf6')} />
        <mesh geometry={sailGeo} material={inkMat} scale={1.06} />
      </group>
      <P p={[0, 1.55, 0.1]} s={[0.03, 0.14, 0.26]} c="#e8553a" ink={false} />
    </group>
  )
}

function Wake({ trail }) {
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(60 * 3), 3)); return g }, [])
  useFrame(() => {
    const p = geo.attributes.position
    trail.current.forEach(([x, z], i) => p.setXYZ(i, x, 0.1, z))
    p.needsUpdate = true
    geo.setDrawRange(0, trail.current.length)
  })
  return <points geometry={geo}><pointsMaterial color="#ffffff" size={0.16} sizeAttenuation transparent opacity={0.85} depthWrite={false} /></points>
}

/* ───────── voyage: boat physics + camera ───────── */
function Voyage({ islands, mode, focusId, sail, keys, onNear, reduced, mobile, intro, entering }) {
  const boat = useRef()
  const st = useRef({ x: BOAT_START[0], z: BOAT_START[1], h: Math.PI, v: 0, tx: null, tz: null })
  const trail = useRef([])
  const near = useRef(null)
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3(0, 0, 4))
  const first = useRef(true)

  useEffect(() => {
    if (!sail) return
    st.current.tx = sail.x; st.current.tz = sail.z
    if (reduced) { st.current.x = sail.x; st.current.z = sail.z; st.current.tx = null }
  }, [sail, reduced])

  useFrame((state, raw) => {
    const dt = Math.min(raw, 0.05)
    const s = st.current, k = keys.current
    let turn = 0, thrust = 0
    if (k.left || k.right || k.up || k.down) {
      s.tx = null
      turn = (k.left ? 1 : 0) - (k.right ? 1 : 0)
      thrust = k.up ? 1 : k.down ? -0.45 : 0
    } else if (s.tx !== null) {
      const dx = s.tx - s.x, dz = s.tz - s.z, dist = Math.hypot(dx, dz)
      let diff = Math.atan2(dx, dz) - s.h
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      turn = THREE.MathUtils.clamp(diff * 2.6, -1, 1)
      thrust = dist > 0.4 ? Math.min(1, dist / 3) * (Math.abs(diff) > 1.5 ? 0.35 : 1) : 0
      if (dist < 0.4) s.tx = null
    }
    const max = 6.5 * (k.boost ? 1.8 : 1)
    s.h += turn * dt * 2.3
    s.v += (thrust * max - s.v) * Math.min(1, dt * 1.7)
    s.x += Math.sin(s.h) * s.v * dt
    s.z += Math.cos(s.h) * s.v * dt
    for (const i of islands) {
      const dx = s.x - i.x, dz = s.z - i.z, d = Math.hypot(dx, dz), min = i.r * 1.08 + 0.45
      if (d < min && d > 1e-4) { s.x = i.x + (dx / d) * min; s.z = i.z + (dz / d) * min; s.v *= 0.6 }
    }
    const R = Math.hypot(s.x, s.z); if (R > 38) { s.x *= 38 / R; s.z *= 38 / R }

    let best = null, bd = 1e9
    for (const i of islands) { if (i.decor) continue; const d = Math.hypot(s.x - i.x, s.z - i.z) - i.r; if (d < 2.0 && d < bd) { bd = d; best = i.id } }
    if (best !== near.current) { near.current = best; onNear(best) }

    const t = state.clock.elapsedTime
    if (boat.current) {
      boat.current.position.set(s.x, reduced ? 0 : Math.sin(t * 1.7) * 0.05, s.z)
      boat.current.rotation.set(reduced ? 0 : Math.sin(t * 1.3) * 0.04, s.h, reduced ? 0 : -turn * 0.12 + Math.cos(t * 1.1) * 0.05)
    }
    if (Math.abs(s.v) > 0.5 && !reduced) {
      trail.current.unshift([s.x - Math.sin(s.h) * 0.7 + (Math.random() - 0.5) * 0.25, s.z - Math.cos(s.h) * 0.7 + (Math.random() - 0.5) * 0.25])
      if (trail.current.length > 60) trail.current.pop()
    } else if (trail.current.length) trail.current.pop()

    // camera
    let cx, cy, cz, lx, lz, ly = 0, speed = mode === 'chart' ? 2.2 : 1.8
    const fi = focusId && islands.find((i) => i.id === focusId)
    const ei = entering && islands.find((i) => i.id === entering)
    if (ei) {
      // "step inside": fly up to the building's front door
      const sc = THREE.MathUtils.clamp(ei.r / 2.3, 0.85, 1.3)
      const top = 0.71 + (ei.tiers - 1) * 0.4
      cx = ei.x; cy = top + 0.5 * sc; cz = ei.z + 1.1 * sc
      lx = ei.x; ly = top + 0.42 * sc; lz = ei.z - 1
      speed = 3.4
    } else if (intro) {
      // opening view: low over the water, sky behind the title
      cx = mobile ? 0 : -3; cy = mobile ? 13 : 7.5; cz = mobile ? 36 : 33; lx = mobile ? 0 : -3; lz = mobile ? -4 : -9
    } else if (mode === 'chart') {
      cx = 0; cy = mobile ? 118 : 80; cz = 6; lx = 0; lz = -1
    } else if (fi) {
      const span = fi.r
      // zoom in close on the island
      cx = fi.x + (mobile ? 0 : span * 0.55); cy = 3 + span * 1.15; cz = fi.z + 5.5 + span * 1.8
      lx = fi.x + (mobile ? 0 : span * 0.55); ly = 0.7; lz = fi.z + (mobile ? 1.6 : 0.1)
    } else {
      cx = s.x; cy = mobile ? 11 : 8; cz = s.z + (mobile ? 19 : 17); lx = s.x; lz = s.z - 5
    }
    const ck = reduced || first.current ? 1 : 1 - Math.exp(-dt * speed)
    first.current = false
    camera.position.x += (cx - camera.position.x) * ck
    camera.position.y += (cy - camera.position.y) * ck
    camera.position.z += (cz - camera.position.z) * ck
    look.current.x += (lx - look.current.x) * ck
    look.current.z += (lz - look.current.z) * ck
    look.current.y += ((intro ? (mobile ? 0 : 1.2) : ly) - look.current.y) * ck
    camera.lookAt(look.current)
  })
  return <><Boat boatRef={boat} /><Wake trail={trail} /></>
}

export default function Scene({ islands: mainIslands, mode, focusId, sail, keys, onNear, onPick, onSail, reduced, mobile, paused, onReady, intro, entering }) {
  const islands = useMemo(() => [...mainIslands, ...buildDecor(mainIslands)], [mainIslands])
  return (
    <Canvas
      dpr={mobile ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0, 8, 31], fov: mobile ? 55 : 42, near: 0.1, far: 400 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      frameloop={paused ? 'never' : 'always'}
      onCreated={({ scene, gl }) => { scene.fog = new THREE.Fog(HORIZON, 60, 150); gl.toneMapping = THREE.NoToneMapping; onReady?.() }}
      aria-label="Sea chart of Jiya's projects. Use the island list for a text version."
    >
      <hemisphereLight args={['#ffffff', '#a9bcd6', 1.25]} />
      <directionalLight position={[-12, 22, 14]} intensity={1.5} color="#fff4e2" />
      <Sky />
      <Clouds reduced={reduced} />
      <Sea islands={islands} reduced={reduced} mobile={mobile} onSail={onSail} />
      {islands.map((s) => <Island key={s.id} s={s} onPick={onPick} active={focusId === s.id} reduced={reduced} showLabel={!entering} entering={entering === s.id} />)}
      <Voyage islands={islands} mode={mode} focusId={focusId} sail={sail} keys={keys} onNear={onNear} reduced={reduced} mobile={mobile} intro={intro} entering={entering} />
    </Canvas>
  )
}

export { P, G, lambert, inkMat, INK, CREAM }
