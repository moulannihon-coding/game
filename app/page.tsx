'use client'
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react'
import type { Group } from 'three'

type Input = { x: number; z: number; lompat: boolean; aksi: number }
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
function lantai(x: number, z: number, blok: Tumpukan) {
  let t = 0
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
          <Blok p={[0, h + 0.03, 0]} s={[w + 0.3, 0.06, d + 0.3]} c="#6d4c41" />
          <Blok p={[0, 0.6, d / 2 + 0.02]} s={[0.8, 1.2, 0.04]} c="#5d4037" />
          {[-1, 1].map(i => (
            <Blok key={i} p={[i * w / 3.5, h * 0.65, d / 2 + 0.02]} s={[0.6, 0.6, 0.04]} c="#d6f1ff" />
          ))}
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

function Pemain({ input, blok, ubah }: {
  input: RefObject<Input>; blok: Tumpukan; ubah: (k: string, n: number) => void
}) {
  const ref = useRef<Group>(null)
  const vy = useRef(0)
  const anggota = useRef<(Group | null)[]>([])
  const langkah = useRef(0)
  useFrame(({ camera }, delta) => {
    const p = ref.current
    if (!p) return
    const dt = Math.min(delta, 0.05)
    const { x, z, lompat } = input.current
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
    const aksi = input.current.aksi
    if (aksi) {
      input.current.aksi = 0
      const cx = Math.round(p.position.x + Math.sin(p.rotation.y) * 1.4)
      const cz = Math.round(p.position.z + Math.cos(p.rotation.y) * 1.4)
      const kena = Math.abs(p.position.x - cx) < 0.8 && Math.abs(p.position.z - cz) < 0.8
      if (!kena) ubah(`${cx},${cz}`, aksi)
    }
    camera.position.set(p.position.x, p.position.y + 6, p.position.z + 9)
    camera.lookAt(p.position.x, p.position.y + 1, p.position.z)
  })
  return (
    <group ref={ref}>
      {[[-0.18, 0.6, '#34495e', 0.28], [0.18, 0.6, '#34495e', 0.28], [-0.46, 1.25, '#f1c27d', 0.18], [0.46, 1.25, '#f1c27d', 0.18]].map(([x, y, c, w], i) => (
        <group key={i} ref={el => { anggota.current[i] = el }} position={[Number(x), Number(y), 0]}>
          <Blok p={[0, -0.3, 0]} s={[Number(w), 0.6, Number(w)]} c={String(c)} />
        </group>
      ))}
      <Blok p={[0, 0.95, 0]} s={[0.7, 0.7, 0.4]} c="orange" />
      <Blok p={[0, 1.55, 0]} s={[0.5, 0.5, 0.5]} c="#f1c27d" />
      <Blok p={[0, 1.6, 0.26]} s={[0.35, 0.08, 0.02]} c="#222" />
      <Blok p={[0, 1.85, -0.03]} s={[0.56, 0.16, 0.56]} c="#c62828" />
    </group>
  )
}

const bulat: CSSProperties = {
  position: 'fixed', bottom: 32, borderRadius: '50%', border: 0,
  touchAction: 'none', userSelect: 'none',
}

export default function Game() {
  const input = useRef<Input>({ x: 0, z: 0, lompat: false, aksi: 0 })
  const [blok, setBlok] = useState<Tumpukan>({})
  const ubah = (k: string, n: number) =>
    setBlok(b => ({ ...b, [k]: Math.max(0, Math.min(5, (b[k] ?? 0) + n)) }))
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
    <main style={{ height: '100dvh', overflow: 'hidden' }}>
      <Canvas dpr={[1, 1.5]}>
        <Latar />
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
        <Pemain input={input} blok={blok} ubah={ubah} />
      </Canvas>
      <div
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); geser(e) }}
        onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}
        style={{ ...bulat, left: 24, width: 130, height: 130, background: '#fff6' }}
      >
        <div style={{
          position: 'absolute', left: 40, top: 40, width: 50, height: 50, borderRadius: '50%',
          background: '#fff', pointerEvents: 'none', transform: `translate(${knob.x}px, ${knob.y}px)`,
        }} />
      </div>
      <button
        onPointerDown={() => { input.current.lompat = true }}
        style={{ ...bulat, right: 24, width: 90, height: 90, background: '#fff', fontSize: 16 }}
      >
        Lompat
      </button>
      {[['Pasang', 1, 136], ['Hancur', -1, 212]].map(([nama, n, bawah]) => (
        <button
          key={nama}
          onPointerDown={() => { input.current.aksi = Number(n) }}
          style={{ ...bulat, right: 36, bottom: Number(bawah), width: 66, height: 66, background: '#fff' }}
        >
          {nama}
        </button>
      ))}
    </main>
  )
}
