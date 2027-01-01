'use client'
import { useEffect, useState, type CSSProperties, type RefObject } from 'react'

type Posisi = { x: number; z: number; px?: number; pz?: number; k?: number; naik?: boolean; dekatMobil?: boolean }

const panel: CSSProperties = {
  position: 'fixed', left: 12, background: '#1f1a3acc', color: '#fff', borderRadius: 14,
  font: 'bold 13px sans-serif',
}
const tombol: CSSProperties = {
  position: 'fixed', right: 12, width: 60, height: 60, borderRadius: '50%', border: '2px solid #fff8',
  color: '#fff', font: 'bold 13px sans-serif', touchAction: 'none',
}

export default function Hud({ input, koin }: { input: RefObject<Posisi>; koin: number }) {
  const [lari, setLari] = useState(false)
  const [d, setD] = useState({ x: 0, z: 0, stamina: 100, menit: 540, naik: false, dekat: false })
  const [belanja, setBelanja] = useState(0)

  useEffect(() => {
    let n = 0
    const id = setInterval(() => {
      const i = input.current
      const gerak = Boolean(i.x || i.z)
      n++
      setD(l => {
        const stamina = Math.max(0, Math.min(100, l.stamina + (lari && gerak ? -3 : 2)))
        i.k = lari && stamina > 0 ? 1.7 : 1
        return { naik: Boolean(i.naik), dekat: Boolean(i.dekatMobil), x: i.px ?? 0, z: i.pz ?? 0, stamina, menit: l.menit + (n % 5 ? 0 : 1) }
      })
    }, 200)
    return () => clearInterval(id)
  }, [input, lari])

  const uang = 20000 + koin * 5000 - belanja
  const dekat = Math.hypot(d.x - 5, d.z - 8) < 2.8
  const jam = `${String(Math.floor(d.menit / 60) % 24).padStart(2, '0')}.${String(d.menit % 60).padStart(2, '0')}`
  const jajan = () => {
    if (uang < 5000 || d.stamina >= 100) return
    setBelanja(b => b + 5000)
    setD(l => ({ ...l, stamina: 100 }))
  }

  return (
    <>
      <svg viewBox="-20 -20 40 40" style={{ ...panel, top: 'calc(64px + env(safe-area-inset-top))', width: 96, height: 96, borderRadius: '50%', background: '#7cb342' }}>
        <path d="M-2-20h4v40h-4zM-20-2h40v4h-40z" fill="#555" />
        <rect x={4} y={7} width={2.4} height={2} fill="#ef6c00" />
        <circle cx={d.x} cy={d.z} r={1.6} fill="#2979ff" stroke="#fff" strokeWidth={0.5} />
      </svg>
      <div style={{ ...panel, top: 'calc(168px + env(safe-area-inset-top))', padding: 10, width: 120 }}>
        <div style={{ fontSize: 16 }}>Rp{uang.toLocaleString('id-ID')}</div>
        <div>{jam}</div>
        <div style={{ height: 8, marginTop: 6, borderRadius: 4, background: '#fff3' }}>
          <div style={{ width: `${d.stamina}%`, height: 8, borderRadius: 4, background: '#5fd38d' }} />
        </div>
      </div>
      <button onPointerDown={() => setLari(v => !v)} style={{ ...tombol, bottom: 'calc(136px + env(safe-area-inset-bottom))', background: lari ? '#f9a825' : '#0006' }}>Lari</button>
      {(d.naik || d.dekat) && (
        <button onPointerDown={() => { input.current.naik = !input.current.naik }} style={{ ...tombol, bottom: 'calc(208px + env(safe-area-inset-bottom))', background: '#1565c0' }}>
          {d.naik ? 'Turun' : 'Naik'}
        </button>
      )}
      {dekat && !d.naik && (
        <button onPointerDown={jajan} style={{ ...tombol, bottom: 'calc(280px + env(safe-area-inset-bottom))', background: '#ef6c00' }}>Jajan<br />5rb</button>
      )}
    </>
  )
}
