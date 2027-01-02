'use client'
import { dunia } from './misi'
import { useEffect, useState, type CSSProperties, type RefObject } from 'react'

type Posisi = { x: number; z: number; px?: number; pz?: number; k?: number; naik?: boolean; dekatMobil?: boolean; laju?: number; luka?: number; pulang?: boolean }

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
  const [d, setD] = useState({ x: 0, z: 0, stamina: 100, menit: 540, naik: false, dekat: false, laju: 0, hp: 100 })
  const [belanja, setBelanja] = useState(0)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    let n = 0
    const id = setInterval(() => {
      const i = input.current
      const gerak = Boolean(i.x || i.z)
      n++
      setD(l => {
        const stamina = Math.max(0, Math.min(100, l.stamina + (lari && gerak ? -3 : 0.5)))
        i.k = lari && stamina > 0 ? 1.7 : 1
        const luka = i.luka ?? 0
        i.luka = 0
        let hp = Math.min(100, l.hp - luka + 0.2)
        if (hp <= 0) { hp = 100; i.pulang = true }
        return { hp, laju: Math.round(i.laju ?? 0), naik: Boolean(i.naik), dekat: Boolean(i.dekatMobil), x: i.px ?? 0, z: i.pz ?? 0, stamina, menit: l.menit + (n % 5 ? 0 : 1) }
      })
    }, 200)
    return () => clearInterval(id)
  }, [input, lari])

  const uang = 20000 + koin * 5000 - belanja + dunia.uang
  const dekat = Math.hypot(d.x - 5, d.z - 8) < 2.8
  const jam = `${String(Math.floor(d.menit / 60) % 24).padStart(2, '0')}.${String(d.menit % 60).padStart(2, '0')}`
  const beli = (harga: number, tambah: number) => {
    if (uang < harga) return
    setBelanja(b => b + harga)
    setD(l => ({ ...l, stamina: Math.min(100, l.stamina + tambah) }))
    setMenu(false)
  }

  return (
    <>
      <svg viewBox="-60 -60 120 120" style={{ ...panel, top: 'calc(64px + env(safe-area-inset-top))', width: 96, height: 96, borderRadius: '50%', background: '#7cb342' }}>
        <path d="M-30-60V60M0-60V60M30-60V60M-60-30H60M-60 0H60M-60 30H60" stroke="#555" strokeWidth={4} />
        <rect x={4} y={7} width={2.4} height={2} fill="#ef6c00" />
        <circle cx={d.x} cy={d.z} r={3.5} fill="#2979ff" stroke="#fff" strokeWidth={1.2} />
        <circle cx={dunia.tx} cy={dunia.tz} r={3.5} fill="#ffd600" />
      </svg>
      <div style={{ ...panel, top: 'calc(168px + env(safe-area-inset-top))', padding: 10, width: 120 }}>
        <div style={{ fontSize: 16 }}>Rp{uang.toLocaleString('id-ID')}</div>
        <div>{jam} · {d.laju} km/j</div>
        <div style={{ height: 8, marginTop: 6, borderRadius: 4, background: '#fff3' }}>
          <div style={{ width: `${d.hp}%`, height: 8, borderRadius: 4, background: '#ff6b6b' }} />
        </div>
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
        <button onPointerDown={() => setMenu(v => !v)} style={{ ...tombol, bottom: 'calc(280px + env(safe-area-inset-bottom))', background: '#ef6c00' }}>Jajan</button>
      )}
      {menu && dekat && !d.naik && (
        <div style={{ ...panel, left: '50%', top: '38%', transform: 'translateX(-50%)', width: 220, padding: 10, display: 'grid', gap: 8 }}>
          {([['🍤 Gorengan', 3000, 20], ['🧋 Es teh', 5000, 40], ['🍜 Bakso', 12000, 100]] as const).map(([nama, harga, tambah]) => (
            <button key={nama} disabled={uang < harga} onPointerDown={() => beli(harga, tambah)}
              style={{ padding: 12, borderRadius: 10, border: 0, background: '#fff', color: '#222', font: 'bold 14px sans-serif', opacity: uang < harga ? 0.4 : 1 }}>
              {nama} · Rp{harga / 1000}rb · +{tambah}
            </button>
          ))}
          <button onPointerDown={() => setMenu(false)} style={{ padding: 8, border: 0, background: 'transparent', color: '#fff' }}>Tutup</button>
        </div>
      )}
      <div style={{ position: 'fixed', top: 'calc(64px + env(safe-area-inset-top))', left: 116, right: 116, textAlign: 'center', pointerEvents: 'none', color: '#fff', font: 'bold 13px sans-serif', textShadow: '0 1px 3px #000' }}>
        {dunia.bintang > 0 && <div style={{ fontSize: 22, color: '#ffd600' }}>{'★'.repeat(dunia.bintang)}</div>}
        <div>{dunia.bawa ? `📦 Antar: ${Math.ceil(dunia.waktu)} dtk` : '🟡 Ambil paket'} · {Math.round(Math.hypot(d.x - dunia.tx, d.z - dunia.tz))} m</div>
        {Date.now() < dunia.sampaiPesan && <div style={{ marginTop: 6, fontSize: 15 }}>{dunia.pesan}</div>}
      </div>
    </>
  )
}
