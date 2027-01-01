'use client'
import Hud from './hud'
import Ramai from './ramai'
import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react'
import type { Group, Mesh } from 'three'

type Input = { px?: number; pz?: number; k?: number; x: number; z: number; lompat: boolean; aksi: number }
type Tumpukan = Record<string, number>
type Gedung = [x: number, z: number, w: number, h: number, d: number, warna: string]

const gedung: Gedung[] = [
  [-8, -8, 4, 3, 4, '#d96c4f'], [8, -8, 5, 5, 3, '#e8c468'], [-9, 5, 3, 2, 5, '#7b8fd4'],
  [9, 7, 4, 4, 4, '#b77fc4'], [0, -15, 8, 3, 3, '#e58f8f'], [3, 4, 1, 1, 1, '#a9744f'],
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

function lantai(x: number, z: number, blok: Tumpukan) {
  let t = 0
  for (const [px, pz] of [...pohon, [-3, -3]])
    if (Math.abs(x - px) < 0.6 && Math.abs(z - pz) < 0.6) t = 9
  for (const [k, n] of Object.entries(blok)) {
    const [bx, bz] = k.split(',').map(Number)
    if (Math.abs(x - bx) < 0.8 && Math.abs(z - bz) < 0.8) t = Math.max(t, n)
  }
  for (const [gx, gz, w, h, d] of gedung)
    if (Math.abs(x - gx) < w / 2 + 0.3 && Math.abs(z - gz) < d / 2 + 0.3) t = Math.max(t, h)
  return t
}

const pohon = [[-4, -5], [4, -5], [-4, -12], [-14, -4], [-15, 12], [-5, 12], [5, 13], [15, -3], [14, 15], [-16, -15], [14, -16], [-4, 5]]
const awan = [[-14, 11, -22], [2, 13, -28], [16, 10, -18]]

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
      {awan.map(([x, y, z]) => (
        <group key={x} position={[x, y, z]}>
          <Blok p={[0, 0, 0]} s={[5, 1, 2]} c="#fff" />
          <Blok p={[0.5, 0.8, 0]} s={[2.5, 0.8, 1.6]} c="#fff" />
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

function Pemain({ input, sudut, blok, ubah, diambil, ambil }: {
  sudut: RefObject<number>
  diambil: number[]; ambil: (i: number) => void
  input: RefObject<Input>; blok: Tumpukan; ubah: (k: string, n: number) => void
}) {
  const ref = useRef<Group>(null)
  const target = useRef<Mesh>(null)
  const vy = useRef(0)
  const anggota = useRef<(Group | null)[]>([])
  const langkah = useRef(0)
  useFrame(({ camera }, delta) => {
    const p = ref.current
    if (!p) return
    const dt = Math.min(delta, 0.05)
    const { x: ix, z: iz, lompat } = input.current
    const a = sudut.current
    const cepat = input.current.k ?? 1
    const x = (ix * Math.cos(a) + iz * Math.sin(a)) * cepat
    const z = (iz * Math.cos(a) - ix * Math.sin(a)) * cepat
    input.current.px = p.position.x
    input.current.pz = p.position.z
    const nx = Math.max(-19, Math.min(19, p.position.x + x * 6 * dt))
    if (lantai(nx, p.position.z, blok) <= p.position.y + 0.1) p.position.x = nx
    const nz = Math.max(-19, Math.min(19, p.position.z + z * 6 * dt))
    if (lantai(p.position.x, nz, blok) <= p.position.y + 0.1) p.position.z = nz

    const dasar = lantai(p.position.x, p.position.z, blok)
    if (lompat && p.position.y <= dasar + 0.01) vy.current = 8
    input.current.lompat = false
    vy.current -= 20 * dt
    p.position.y += vy.current * dt
    if (p.position.y < dasar) { p.position.y = dasar; vy.current = 0 }

    if (x || z) p.rotation.y = Math.atan2(x, z)
    if (x || z) langkah.current += dt * 10
    const ayun = x || z ? Math.sin(langkah.current) * 0.7 : 0
    anggota.current.forEach((a, i) => { if (a) a.rotation.x = i === 0 || i === 3 ? ayun : -ayun })
    const cx = Math.round(p.position.x + Math.sin(p.rotation.y) * 1.4)
    const cz = Math.round(p.position.z + Math.cos(p.rotation.y) * 1.4)
    const k = `${cx},${cz}`
    const boleh = !(Math.abs(p.position.x - cx) < 0.8 && Math.abs(p.position.z - cz) < 0.8)
      && lantai(cx, cz, {}) === 0
    target.current?.position.set(cx, (blok[k] ?? 0) + 0.5, cz)
    if (target.current) target.current.visible = boleh
    if (input.current.aksi && boleh) ubah(k, input.current.aksi)
    input.current.aksi = 0
    koin.forEach(([kx, kz], i) => {
      if (!diambil.includes(i) && p.position.y < 1.5 && Math.hypot(p.position.x - kx, p.position.z - kz) < 0.9) ambil(i)
    })
    const tegak = window.innerHeight > window.innerWidth
    const jarak = tegak ? 10 : 8
    camera.position.set(p.position.x + Math.sin(a) * jarak, p.position.y + (tegak ? 7 : 5), p.position.z + Math.cos(a) * jarak)
    camera.lookAt(p.position.x, p.position.y + 1, p.position.z)
  })
  return (
    <>
    <mesh ref={target}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#fff" wireframe />
    </mesh>
    <group ref={ref}>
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
    </>
  )
}

const bulat: CSSProperties = {
  position: 'fixed', bottom: 32, borderRadius: '50%', border: 0,
  touchAction: 'none', userSelect: 'none',
}

const pil: CSSProperties = { background: '#0007', padding: '8px 14px', borderRadius: 20 }
const tombol: [string, string, number, number, number][] = [
  ['⬆️', 'Lompat', 20, 36, 86], ['🧱', 'Pasang', 114, 28, 64], ['⛏️', 'Hancur', 34, 134, 64],
]

export default function Game() {
  const input = useRef<Input>({ x: 0, z: 0, lompat: false, aksi: 0 })
  const [blok, setBlok] = useState<Tumpukan>({})
  const ubah = (k: string, n: number) =>
    setBlok(b => ({ ...b, [k]: Math.max(0, Math.min(5, (b[k] ?? 0) + n)) }))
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
  useEffect(() => {
    try { setBlok(JSON.parse(localStorage.getItem('blok') ?? '{}')) } catch {}
  }, [])
  useEffect(() => {
    if (!siap.current) { siap.current = true; return }
    try { localStorage.setItem('blok', JSON.stringify(blok)) } catch {}
  }, [blok])
  const sudut = useRef(0)
  const usap = useRef<{ id: number; x: number } | null>(null)
  const [ronde, setRonde] = useState(0)
  const [yakin, setYakin] = useState(false)
  const ulang = () => {
    if (!yakin) { setYakin(true); setTimeout(() => setYakin(false), 3000); return }
    setYakin(false); setBlok({}); setDiambil([]); setSkor(0)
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
        dpr={[1, 1.5]}
        onPointerDown={e => { usap.current = { id: e.pointerId, x: e.clientX }; e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={e => {
          const u = usap.current
          if (!u || u.id !== e.pointerId) return
          sudut.current -= (e.clientX - u.x) * 0.008
          u.x = e.clientX
        }}
        onPointerUp={() => { usap.current = null }}
        onPointerCancel={() => { usap.current = null }}
      >
        <Latar />
        <Ramai />
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 10, 4]} intensity={1.5} />
        <Blok p={[0, -0.5, 0]} s={[40, 1, 40]} c="#5cb85c" />
        <Blok p={[0, 0.01, 0]} s={[4, 0.02, 40]} c="#555" />
        <Blok p={[0, 0.02, 0]} s={[40, 0.02, 4]} c="#555" />
        {gedung.map(([x, z, w, h, d, c]) => (
          <Blok key={`${x},${z}`} p={[x, h / 2, z]} s={[w, h, d]} c={c} />
        ))}
        {Object.entries(blok).flatMap(([k, n]) => {
          const [x, z] = k.split(',').map(Number)
          return Array.from({ length: n }, (_, i) => (
            <Blok key={`${k},${i}`} p={[x, i + 0.5, z]} s={[0.96, 0.96, 0.96]} c={i % 2 ? '#c98b52' : '#a9744f'} />
          ))
        })}
        {koin.map(([x, z], i) => diambil.includes(i) ? null : <Koin key={i} x={x} z={z} />)}
        <Pemain key={ronde} input={input} sudut={sudut} blok={blok} ubah={ubah} diambil={diambil} ambil={ambil} />
      </Canvas>
      <div
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); geser(e) }}
        onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}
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
      <button onClick={ulang} style={{ ...pil, position: 'fixed', right: 12, top: 'calc(64px + env(safe-area-inset-top))', border: 0, color: '#fff', fontWeight: 700 }}>
        {yakin ? 'Tap lagi untuk hapus semua' : '↺ Ulang'}
      </button>
      <Hud key={ronde} input={input} koin={skor} />
      {tombol.map(([ikon, label, kanan, bawah, ukuran]) => (
        <button
          key={label}
          aria-label={label}
          onPointerDown={() => {
            if (label === 'Lompat') input.current.lompat = true
            else input.current.aksi = label === 'Pasang' ? 1 : -1
          }}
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
