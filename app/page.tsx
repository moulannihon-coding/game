'use client'
import Alam from './alam'
import Hud from './hud'
import Fisika from './fisika'
import { Permukaan } from './tekstur'
import Ramai, { benda, pemain } from './ramai'
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react'
import type { Group, Mesh } from 'three'

type Input = { px?: number; pz?: number; k?: number; x: number; z: number; lompat: boolean; naik?: boolean; dongak?: number; zoom?: number; laju?: number; luka?: number; pulang?: boolean; usap?: boolean; pov?: number; dekatMobil?: boolean }
type Gedung = [x: number, z: number, w: number, h: number, d: number, warna: string]

const gedung: Gedung[] = [
  [-8, -8, 4, 3, 4, '#d96c4f'], [8, -8, 5, 5, 3, '#e8c468'], [-9, 5, 3, 2, 5, '#7b8fd4'],
  [9, 7, 4, 4, 4, '#b77fc4'], [0, -15, 8, 3, 3, '#e58f8f'],
]

function Blok({ p, s, c }: { p: [number, number, number]; s: [number, number, number]; c: string }) {
  return (
    <mesh position={p}>
      <boxGeometry args={s} />
      <meshLambertMaterial color={c} />
    </mesh>
  )
}

// tinggi pijakan di bawah titik (x, z)
const koin = [[0, -6], [0, -10], [0, 8], [0, 14], [-6, 0], [-13, 0], [6, 0], [13, 0], [7, 11], [-12, -12], [12, 12], [0, -18]]

function Koin({ x, z }: { x: number; z: number }) {
  const ref = useRef<Mesh>(null)
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.z += dt * 3 })
  return (
    <mesh ref={ref} position={[x, 0.8, z]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.4, 0.4, 0.12, 16]} />
      <meshLambertMaterial color="#ffd21f" emissive="#8a6500" />
    </mesh>
  )
}

function lantai(x: number, z: number) {
  let t = 0
  if (Math.abs(x - 5) < 1.3 && Math.abs(z - 8) < 0.9) t = 9
  for (const [px, pz] of [...pohon, [-3, -3]])
    if (Math.abs(x - px) < 0.6 && Math.abs(z - pz) < 0.6) t = 9
  for (const [gx, gz, w, h, d] of gedung)
    if (Math.abs(x - gx) < w / 2 + 0.3 && Math.abs(z - gz) < d / 2 + 0.3) t = Math.max(t, h)
  return t
}

const pohon = [[-4, -5], [4, -5], [-4, -12], [-14, -4], [-15, 12], [-5, 12], [5, 13], [15, -3], [14, 15], [-16, -15], [14, -16], [-4, 5]]

function Latar() {
  return (
    <>
      <color attach="background" args={['#8fd3ff']} />
      <fog attach="fog" args={['#8fd3ff', 25, 55]} />
      {pohon.map(([x, z]) => (
        <group key={`${x},${z}`} position={[x, 0, z]}>
          <Blok p={[0, 0.7, 0]} s={[0.4, 1.4, 0.4]} c="#8a5a36" />
          <Blok p={[0, 1.9, 0]} s={[1.8, 1, 1.8]} c="#2f8f46" />
          <Blok p={[0, 2.7, 0]} s={[1, 0.7, 1]} c="#3aa655" />
        </group>
      ))}
      {gedung.filter(g => g[2] > 1).map(([x, z, w, h, d]) => (
        <group key={`${x},${z}`} position={[x, 0, z]}>
          <Blok p={[0, 0.15, 0]} s={[w + 0.2, 0.3, d + 0.2]} c="#77706b" />
          <Blok p={[0, h + 0.05, 0]} s={[w + 0.4, 0.1, d + 0.4]} c="#6d4c41" />
          {[0, 1, 2, 3].map(sisi => {
            const lebar = sisi % 2 ? d : w
            const dalam = (sisi % 2 ? w : d) / 2
            return (
              <group key={sisi} rotation={[0, sisi * Math.PI / 2, 0]}>
                {Array.from({ length: Math.floor(h / 1.6) || 1 }, (_, l) => [-1, 1].map(i => (
                  <group key={`${l},${i}`} position={[i * lebar / 3.4, h - 0.8 - l * 1.5, dalam]}>
                    <Blok p={[0, 0, 0.02]} s={[0.75, 0.75, 0.04]} c="#fff" />
                    <Blok p={[0, 0, 0.05]} s={[0.6, 0.6, 0.04]} c="#4fa8d8" />
                    <Blok p={[0, 0, 0.08]} s={[0.06, 0.6, 0.02]} c="#fff" />
                    <Blok p={[0, -0.42, 0.08]} s={[0.85, 0.1, 0.16]} c="#d7ccc8" />
                  </group>
                )))}
              </group>
            )
          })}
          <Blok p={[0, 0.65, d / 2 + 0.04]} s={[0.9, 1.3, 0.08]} c="#5d4037" />
          <Blok p={[0.25, 0.65, d / 2 + 0.1]} s={[0.1, 0.1, 0.04]} c="#ffd54f" />
          <Blok p={[0, 1.45, d / 2 + 0.3]} s={[1.5, 0.12, 0.6]} c="#c62828" />
        </group>
      ))}
      <group position={[-3, 0, -3]}>
        <Blok p={[0, 0.2, 0]} s={[1.4, 0.4, 1.4]} c="#bbb" />
        <Blok p={[0, 1.9, 0]} s={[0.5, 3, 0.5]} c="#eee" />
        <Blok p={[0, 3.6, 0]} s={[0.9, 0.4, 0.9]} c="#e53935" />
      </group>
    </>
  )
}

function Pemain({ input, sudut, diambil, ambil }: {
  input: RefObject<Input>; sudut: RefObject<number>
  diambil: number[]; ambil: (i: number) => void
}) {
  const ref = useRef<Group>(null)
  const mobil = useRef<Group>(null)
  const orang = useRef<Group>(null)
  const tadi = useRef(false)
  const vy = useRef(0)
  const v = useRef({ x: 0, z: 0 })
  const acuan = useRef<number | null>(null) // arah joystick dikunci selama ditahan
  const gigi = useRef(0) // kecepatan mobil, m/s
  const anggota = useRef<(Group | null)[]>([])
  const langkah = useRef(0)
  useFrame(({ camera }, delta) => {
    const p = ref.current
    if (!p) return
    const dt = Math.min(delta, 0.05)
    const { x: ix, z: iz, lompat } = input.current
    const a = sudut.current
    const m = mobil.current
    if (pemain.terima) {
      pemain.terima = false
      v.current.x = pemain.vx; v.current.z = pemain.vz
      if (naik) gigi.current = v.current.x * Math.sin(p.rotation.y) + v.current.z * Math.cos(p.rotation.y)
      if (lantai(pemain.x, pemain.z) <= p.position.y + 0.1) { p.position.x = pemain.x; p.position.z = pemain.z }
    }
    if (!m) return
    const naik = Boolean(input.current.naik)
    if (naik !== tadi.current) {
      tadi.current = naik
      if (naik) { p.position.copy(m.position); p.rotation.y = m.rotation.y }
      else {
        const sx = p.position.x + Math.cos(p.rotation.y) * 1.5
        const sz = p.position.z - Math.sin(p.rotation.y) * 1.5
        if (lantai(sx, sz) === 0) { p.position.x = sx; p.position.z = sz }
      }
    }
    if (orang.current) orang.current.visible = !naik
    if (input.current.pulang) {
      input.current.pulang = false; input.current.naik = false
      p.position.set(0, 0, 0); v.current.x = v.current.z = vy.current = gigi.current = 0
    }
    let x = 0, z = 0
    if (naik) {
      // joystick: atas/bawah = gas dan rem, kiri/kanan = setir
      const gas = -iz, setir = ix
      gigi.current += gas * (gas * gigi.current >= 0 ? 7 : 14) * dt
      gigi.current -= gigi.current * 0.35 * dt + Math.sign(gigi.current) * Math.min(Math.abs(gigi.current), 1.2 * dt)
      gigi.current = Math.max(-5, Math.min(16, gigi.current))
      p.rotation.y -= setir * 2.2 * dt * Math.max(-1, Math.min(1, gigi.current / 6))
      const cengkeram = 1 - Math.exp(-5 * dt)
      v.current.x += (Math.sin(p.rotation.y) * gigi.current - v.current.x) * cengkeram
      v.current.z += (Math.cos(p.rotation.y) * gigi.current - v.current.z) * cengkeram
      if (!input.current.usap && (input.current.pov ?? 0) !== 1) {
        const beda = p.rotation.y + Math.PI - sudut.current
        sudut.current += Math.atan2(Math.sin(beda), Math.cos(beda)) * (1 - Math.exp(-2.5 * dt))
      }
    } else {
      gigi.current = 0
      const cepat = 4.5 * (input.current.k ?? 1)
      const pov = input.current.pov ?? 0
      if (!(ix || iz) || pov !== 0 || input.current.usap) acuan.current = null
      if ((ix || iz) && pov === 0) acuan.current ??= a
      const arah = acuan.current ?? a
      x = (ix * Math.cos(arah) + iz * Math.sin(arah)) * cepat
      z = (iz * Math.cos(arah) - ix * Math.sin(arah)) * cepat
      if ((x || z) && pov === 0 && !input.current.usap) {
        const beda = p.rotation.y + Math.PI - sudut.current
        sudut.current += Math.atan2(Math.sin(beda), Math.cos(beda)) * (1 - Math.exp(-3 * dt))
      }
      const halus = 1 - Math.exp(-dt * (p.position.y > lantai(p.position.x, p.position.z) + 0.05 ? 1.5 : 12))
      v.current.x += (x - v.current.x) * halus
      v.current.z += (z - v.current.z) * halus
      if (x || z) {
        const beda = Math.atan2(x, z) - p.rotation.y
        p.rotation.y += Math.atan2(Math.sin(beda), Math.cos(beda)) * (1 - Math.exp(-14 * dt))
      }
    }
    input.current.px = p.position.x
    input.current.pz = p.position.z

    const benturan = (kecepatan: number) => {
      if (naik && Math.abs(kecepatan) > 7) {
        input.current.luka = (input.current.luka ?? 0) + (Math.abs(kecepatan) - 7) * 4
        navigator.vibrate?.(80)
      }
      gigi.current *= 0.3
    }
    const nx = Math.max(-19, Math.min(19, p.position.x + v.current.x * dt))
    if (lantai(nx, p.position.z) <= p.position.y + 0.1) p.position.x = nx
    else { benturan(v.current.x); v.current.x *= -0.25 }
    const nz = Math.max(-19, Math.min(19, p.position.z + v.current.z * dt))
    if (lantai(p.position.x, nz) <= p.position.y + 0.1) p.position.z = nz
    else { benturan(v.current.z); v.current.z *= -0.25 }

    const dasar = lantai(p.position.x, p.position.z)
    if (!naik && lompat && p.position.y <= dasar + 0.01) vy.current = 4.8
    input.current.lompat = false
    vy.current -= 9.8 * dt
    p.position.y += vy.current * dt
    if (p.position.y < dasar) {
      if (vy.current < -7) input.current.luka = (input.current.luka ?? 0) + (-vy.current - 7) * 8
      p.position.y = dasar; vy.current = 0
    }
    input.current.laju = Math.hypot(v.current.x, v.current.z) * 3.6

    const badan = naik ? 1.1 : 0.35
    const halangan = naik ? benda : [...benda, { x: m.position.x, z: m.position.z, r: 1.1 }]
    for (const o of halangan) {
      const dx = p.position.x - o.x, dz = p.position.z - o.z
      const jarakO = Math.hypot(dx, dz), min = o.r + badan
      if (p.position.y > 1.4 || jarakO >= min || jarakO < 0.001) continue
      const bx = o.x + dx / jarakO * min, bz = o.z + dz / jarakO * min
      if (lantai(bx, bz) <= p.position.y + 0.1) { p.position.x = bx; p.position.z = bz }
      v.current.x *= 0.5; v.current.z *= 0.5
    }
    pemain.x = p.position.x; pemain.z = p.position.z; pemain.y = p.position.y
    pemain.vx = v.current.x; pemain.vz = v.current.z
    pemain.massa = naik ? 1200 : 70; pemain.r = naik ? 1.1 : 0.35
    if (x || z) langkah.current += dt * 10
    const ayun = x || z ? Math.sin(langkah.current) * 0.7 : 0
    anggota.current.forEach((a, i) => { if (a) a.rotation.x = i === 0 || i === 3 ? ayun : -ayun })
    if (naik) { m.position.copy(p.position); m.rotation.y = p.rotation.y }
    input.current.dekatMobil = Math.hypot(p.position.x - m.position.x, p.position.z - m.position.z) < 2.5
    koin.forEach(([kx, kz], i) => {
      if (!diambil.includes(i) && p.position.y < 1.5 && Math.hypot(p.position.x - kx, p.position.z - kz) < 0.9) ambil(i)
    })
    const tegak = window.innerHeight > window.innerWidth
    const zoom = input.current.zoom ?? 1
    const d = input.current.dongak ?? 0
    const pov = input.current.pov ?? 0
    const sx = Math.sin(sudut.current), sz = Math.cos(sudut.current)
    const { x: px, y: py, z: pz } = p.position
    if (orang.current) orang.current.visible = !naik && pov !== 2
    if (pov === 2) {
      // orang pertama / kursi sopir
      const mata = py + (naik ? 1.5 : 1.65)
      camera.position.set(px - sx * 0.35, mata, pz - sz * 0.35)
      camera.lookAt(px - sx * 8, mata - d * 8, pz - sz * 8)
    } else if (pov === 3) {
      camera.position.set(px + sx * 4, py + 20 * zoom, pz + sz * 4)
      camera.lookAt(px, py, pz)
    } else {
      const jarak = (pov === 0 ? (tegak ? 7 : 6) : tegak ? 10 : 8) * zoom
      const tinggi = ((pov === 0 ? 3.5 : tegak ? 7 : 5) + d * 7) * zoom
      camera.position.set(px + sx * jarak, py + Math.max(1.5, tinggi), pz + sz * jarak)
      camera.lookAt(px, py + 1 + Math.max(0, -d) * 14, pz)
    }
  })
  return (
    <>
    <group ref={mobil} position={[1, 0, 3]} rotation={[0, Math.PI, 0]}>
      <Blok p={[0, 0.5, 0]} s={[1.3, 0.5, 2.4]} c="#fbc02d" />
      <Blok p={[0, 0.98, -0.2]} s={[1.15, 0.5, 1.3]} c="#263238" />
      <Blok p={[0, 1.28, -0.2]} s={[1.2, 0.1, 1.35]} c="#fbc02d" />
      {[-0.65, 0.65].map(x => [-0.75, 0.75].map(z => <Blok key={`${x}${z}`} p={[x, 0.28, z]} s={[0.2, 0.55, 0.55]} c="#111" />))}
      {[-0.4, 0.4].map(x => <Blok key={x} p={[x, 0.55, 1.21]} s={[0.25, 0.16, 0.04]} c="#fff59d" />)}
    </group>
    <group ref={ref}>
      <group ref={orang}>
      {[[-0.18, 0.6, '#34495e', 0.28], [0.18, 0.6, '#34495e', 0.28], [-0.46, 1.25, '#f1c27d', 0.18], [0.46, 1.25, '#f1c27d', 0.18]].map(([x, y, c, w], i) => (
        <group key={i} ref={el => { anggota.current[i] = el }} position={[Number(x), Number(y), 0]}>
          <Blok p={[0, -0.3, 0]} s={[Number(w), 0.6, Number(w)]} c={String(c)} />
          {i < 2 && <Blok p={[0, -0.55, 0.05]} s={[0.3, 0.14, 0.4]} c="#eee" />}
        </group>
      ))}
      <Blok p={[0, 0.95, 0]} s={[0.7, 0.7, 0.4]} c="orange" />
      <Blok p={[0, 1.55, 0]} s={[0.5, 0.5, 0.5]} c="#f1c27d" />
      {[-0.11, 0.11].map(e => <Blok key={e} p={[e, 1.6, 0.26]} s={[0.09, 0.11, 0.02]} c="#222" />)}
      <Blok p={[0, 1.43, 0.26]} s={[0.2, 0.05, 0.02]} c="#a1493b" />
      <Blok p={[0, 1.65, -0.26]} s={[0.52, 0.3, 0.04]} c="#3e2723" />
      <Blok p={[0, 0.95, -0.32]} s={[0.5, 0.55, 0.25]} c="#2e7d32" />
      <Blok p={[0, 1.8, 0.33]} s={[0.56, 0.06, 0.2]} c="#c62828" />
      <Blok p={[0, 1.85, -0.03]} s={[0.56, 0.16, 0.56]} c="#c62828" />
      </group>
    </group>
    </>
  )
}

const bulat: CSSProperties = {
  position: 'fixed', bottom: 32, borderRadius: '50%', border: 0,
  touchAction: 'none', userSelect: 'none',
}

const pil: CSSProperties = { background: '#0007', padding: '8px 14px', borderRadius: 20 }
const tombol: [string, string, number, number, number][] = [['⬆️', 'Lompat', 20, 36, 86]]

export default function Game() {
  const input = useRef<Input>({ x: 0, z: 0, lompat: false })
  const [diambil, setDiambil] = useState<number[]>([])
  const [skor, setSkor] = useState(0)
  const sudah = useRef(new Set<number>())
  const siap = useRef(false)
  const ambil = (i: number) => {
    if (sudah.current.has(i)) return
    sudah.current.add(i)
    setSkor(n => n + 1)
    if (sudah.current.size === koin.length) sudah.current.clear()
    setDiambil([...sudah.current])
    navigator.vibrate?.(30)
  }
  const sudut = useRef(0)
  const jari = useRef(new Map<number, { x: number; y: number }>())
  const usapMulai = (e: PointerEvent<HTMLDivElement>) => {
    (e.target as Element).setPointerCapture(e.pointerId)
    jari.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    input.current.usap = true
  }
  const usapGerak = (e: PointerEvent<HTMLDivElement>) => {
    const lama = jari.current.get(e.pointerId)
    if (!lama) return
    const baru = { x: e.clientX, y: e.clientY }
    const lain = [...jari.current].find(([id]) => id !== e.pointerId)?.[1]
    jari.current.set(e.pointerId, baru)
    const i = input.current
    if (lain) {
      // dua jari: cubit untuk zoom
      const dulu = Math.hypot(lama.x - lain.x, lama.y - lain.y)
      const kini = Math.hypot(baru.x - lain.x, baru.y - lain.y)
      if (kini > 10) i.zoom = Math.max(0.5, Math.min(1.8, (i.zoom ?? 1) * dulu / kini))
    } else {
      const peka = 5 / window.innerWidth
      sudut.current -= (baru.x - lama.x) * peka
      i.dongak = Math.max(-1, Math.min(0.8, (i.dongak ?? 0) - (baru.y - lama.y) * peka * 0.6))
    }
  }
  const usapSelesai = (e: PointerEvent<HTMLDivElement>) => { jari.current.delete(e.pointerId); input.current.usap = jari.current.size > 0 }
  const [pov, setPov] = useState(0)
  const [ronde, setRonde] = useState(0)
  const [yakin, setYakin] = useState(false)
  const ulang = () => {
    if (!yakin) { setYakin(true); setTimeout(() => setYakin(false), 3000); return }
    setYakin(false); input.current.naik = false; input.current.dongak = 0; input.current.zoom = 1; input.current.pulang = true; setDiambil([]); setSkor(0)
    sudah.current.clear(); sudut.current = 0; setRonde(n => n + 1)
  }
  const [knob, setKnob] = useState({ x: 0, y: 0 })

  const geser = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r = e.currentTarget.getBoundingClientRect()
    let x = (e.clientX - r.left - r.width / 2) / 45
    let y = (e.clientY - r.top - r.height / 2) / 45
    const panjang = Math.max(1, Math.hypot(x, y))
    x /= panjang; y /= panjang
    input.current.x = x; input.current.z = y
    setKnob({ x: x * 40, y: y * 40 })
  }
  const lepas = () => {
    input.current.x = 0; input.current.z = 0
    setKnob({ x: 0, y: 0 })
  }

  return (
    <main style={{ position: 'fixed', inset: 0, overflow: 'hidden', touchAction: 'none', userSelect: 'none' }}>
      <Canvas
        dpr={[1, 1.25]}
        onPointerDown={usapMulai}
        onPointerMove={usapGerak}
        onPointerUp={usapSelesai}
        onPointerCancel={usapSelesai}
        onLostPointerCapture={usapSelesai}
      >
        <Latar />
        <Ramai />
        <Fisika lantai={lantai} />
        <Alam />
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 10, 4]} intensity={1.5} />
        <Permukaan jenis="rumput" p={[0, -0.5, 0]} s={[40, 1, 40]} c="#7ad66f" />
        <Permukaan jenis="aspal" p={[0, 0.01, 0]} s={[4, 0.02, 40]} c="#666" />
        <Permukaan jenis="aspal" p={[0, 0.02, 0]} s={[40, 0.02, 4]} c="#666" />
        {gedung.map(([x, z, w, h, d, c]) => (
          <Permukaan jenis="bata" key={`${x},${z}`} p={[x, h / 2, z]} s={[w, h, d]} c={c} />
        ))}
        {koin.map(([x, z], i) => diambil.includes(i) ? null : <Koin key={i} x={x} z={z} />)}
        <Pemain key={ronde} input={input} sudut={sudut} diambil={diambil} ambil={ambil} />
      </Canvas>
      <div
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); geser(e) }}
        onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas} onLostPointerCapture={lepas}
        style={{ ...bulat, left: 16, width: 130, height: 130, background: '#fff6' }}
      >
        <div style={{
          position: 'absolute', left: 40, top: 40, width: 50, height: 50, borderRadius: '50%',
          background: '#fff', pointerEvents: 'none', transform: `translate(${knob.x}px, ${knob.y}px)`,
        }} />
      </div>
      <style>{`button:active { transform: scale(.9); filter: brightness(.85) }`}</style>
      <div style={{
        position: 'fixed', top: 'calc(12px + env(safe-area-inset-top))', left: 12, right: 12, display: 'flex', justifyContent: 'space-between',
        fontFamily: 'sans-serif', fontWeight: 700, color: '#fff', pointerEvents: 'none',
      }}>
        <span style={pil}>Kotak Kota</span>
        <span style={pil}>🪙 {skor} · sisa {koin.length - diambil.length}</span>
      </div>
      <button onPointerDown={ulang} style={{ ...pil, position: 'fixed', right: 12, top: 'calc(64px + env(safe-area-inset-top))', border: 0, color: '#fff', fontWeight: 700 }}>
        {yakin ? 'Tap lagi untuk hapus semua' : '↺ Ulang'}
      </button>
      <button onPointerDown={() => { const n = (pov + 1) % 4; input.current.pov = n; input.current.dongak = 0; setPov(n) }}
        style={{ ...pil, position: 'fixed', right: 12, top: 'calc(112px + env(safe-area-inset-top))', border: 0, color: '#fff', fontWeight: 700 }}>
        📷 {['Ikuti', 'Bebas', 'Mata', 'Atas'][pov]}
      </button>
      <Hud key={ronde} input={input} koin={skor} />
      {tombol.map(([ikon, label, kanan, bawah, ukuran]) => (
        <button
          key={label}
          aria-label={label}
          onPointerDown={() => { input.current.lompat = true }}
          style={{
            ...bulat, right: kanan, bottom: `calc(${bawah}px + env(safe-area-inset-bottom))`,
            width: ukuran, height: ukuran, background: '#fffd', color: '#222', fontSize: ukuran / 3,
            boxShadow: '0 4px 10px #0004', WebkitTapHighlightColor: 'transparent',
          }}
        >
          {ikon}
          <div style={{ fontSize: 11 }}>{label}</div>
        </button>
      ))}
    </main>
  )
}
