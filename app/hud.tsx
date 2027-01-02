'use client'
import { useEffect, useMemo, useState, type CSSProperties, type RefObject } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { dunia } from './misi'

type Posisi = {
  x: number; z: number; px?: number; pz?: number; k?: number; naik?: boolean; dekatMobil?: boolean
  laju?: number; luka?: number; pulang?: boolean; lompat: boolean; jet?: boolean; pukul?: boolean
  arah?: number; pov?: number; dongak?: number
}

// label nama di atas kepala
export function Nama() {
  const peta = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 512; c.height = 80
    const g = c.getContext('2d')!
    g.fillStyle = '#1f1a3acc'; g.fillRect(0, 0, 512, 80)
    g.font = 'bold 38px sans-serif'; g.textBaseline = 'middle'
    g.fillStyle = '#ffd166'; g.fillText('[Anak Kampus]', 16, 42)
    g.fillStyle = '#fff'; g.fillText('Warga_01', 316, 42)
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    return t
  }, [])
  return (
    <sprite position={[0, 2.35, 0]} scale={[2.2, 0.34, 1]}>
      <spriteMaterial map={peta} depthTest={false} />
    </sprite>
  )
}

const kaca: CSSProperties = {
  position: 'fixed', background: '#1f243099', color: '#fff', border: '1px solid #fff4', borderRadius: 14,
  font: 'bold 12px sans-serif', textShadow: '0 1px 2px #000', touchAction: 'none',
}
const atas = (n: number) => `calc(${n}px + env(safe-area-inset-top))`
const bawah = (n: number) => `calc(${n}px + env(safe-area-inset-bottom))`

function Bar({ nama, isi, warna }: { nama: string; isi: number; warna: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
      <span style={{ width: 50 }}>{nama}</span>
      <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#fff3' }}>
        <div style={{ width: `${isi}%`, height: 6, borderRadius: 3, background: warna }} />
      </div>
    </div>
  )
}

export default function Hud({ input, koin, pov, gantiPov, ulang, yakin }: {
  input: RefObject<Posisi>; koin: number; pov: number; gantiPov: () => void; ulang: () => void; yakin: boolean
}) {
  const [lari, setLari] = useState(false)
  const [d, setD] = useState({ x: 0, z: 0, stamina: 100, hp: 100, menit: 540, laju: 0, naik: false, dekat: false, arah: 0 })
  const [belanja, setBelanja] = useState(0)
  const [buka, setBuka] = useState<'' | 'jajan' | 'atur' | 'peta'>('')
  const [info, setInfo] = useState('')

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
        return {
          x: i.px ?? 0, z: i.pz ?? 0, stamina, hp, menit: l.menit + (n % 5 ? 0 : 1), arah: i.arah ?? 0,
          laju: Math.round(i.laju ?? 0), naik: Boolean(i.naik), dekat: Boolean(i.dekatMobil),
        }
      })
    }, 200)
    return () => { clearInterval(id); input.current.jet = false }
  }, [input, lari])

  const uang = 20000 + koin * 5000 - belanja + dunia.uang
  const warung = Math.hypot(d.x - 5, d.z - 8) < 2.8 && !d.naik
  const jam = `${String(Math.floor(d.menit / 60) % 24).padStart(2, '0')}.${String(d.menit % 60).padStart(2, '0')}`
  const dx = dunia.tx - d.x, dz = dunia.tz - d.z
  const sudut = Math.atan2(dx * Math.cos(d.arah) - dz * Math.sin(d.arah), -dx * Math.sin(d.arah) - dz * Math.cos(d.arah))
  const belok = Math.abs(sudut) < 0.5 ? '⬆ Lurus' : Math.abs(sudut) > 2.6 ? '⬇ Putar balik' : sudut > 0 ? '➡ Belok kanan' : '⬅ Belok kiri'
  const jalan = Math.abs(d.x) < 3 ? 'Jl. Siliwangi' : Math.abs(d.z) < 3 ? 'Jl. Pajajaran' : 'Gang Warga'

  const beli = (harga: number, tambah: number) => {
    if (uang < harga) return
    setBelanja(b => b + harga)
    setD(l => ({ ...l, stamina: Math.min(100, l.stamina + tambah) }))
    setBuka('')
  }
  const jajan = () => {
    if (warung) return setBuka(b => (b === 'jajan' ? '' : 'jajan'))
    setInfo('Dekati warung beratap oranye')
    setTimeout(() => setInfo(''), 2000)
  }

  const tombol = (label: string, kanan: number, y: number, aksi: () => void, aktif = false, lepas?: () => void) => (
    <button key={label}
      onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); aksi() }}
      onPointerUp={lepas} onPointerCancel={lepas} onLostPointerCapture={lepas}
      style={{ ...kaca, right: kanan, bottom: bawah(y), width: 72, height: 72, borderRadius: '50%', fontSize: 13, background: aktif ? '#f9a825cc' : '#1f243077' }}>
      {label}
    </button>
  )
  const besar = buka === 'peta'

  return (
    <>
      <div onPointerDown={() => setBuka(besar ? '' : 'peta')}
        style={{ position: 'fixed', zIndex: besar ? 5 : 1, left: 10, top: atas(10), width: besar ? 'calc(100% - 20px)' : 104, aspectRatio: '1', borderRadius: '50%', overflow: 'hidden', border: '2px solid #fff8' }}>
        <svg viewBox={besar ? '-60 -60 120 120' : `${d.x - 25} ${d.z - 25} 50 50`} style={{ width: '100%', height: '100%', background: '#a5c88a', display: 'block' }}>
          <path d="M-30-60V60M0-60V60M30-60V60M-60-30H60M-60 0H60M-60 30H60" stroke="#555" strokeWidth={4} />
          <rect x={4} y={7} width={2.4} height={2} fill="#ef6c00" />
          <circle cx={dunia.tx} cy={dunia.tz} r={2} fill="#ffd600" />
          <circle cx={d.x} cy={d.z} r={1.8} fill="#2979ff" stroke="#fff" strokeWidth={0.6} />
        </svg>
      </div>

      <div style={{ ...kaca, left: 10, top: atas(122), width: 104, padding: 8, boxSizing: 'border-box' }}>
        <div style={{ color: '#90caf9' }}>{belok}</div>
        <div>{dunia.bawa ? `Antar paket ${Math.ceil(dunia.waktu)}s` : 'Ambil paket'}</div>
        <div>{Math.round(Math.hypot(dx, dz))} m</div>
      </div>

      <div style={{ ...kaca, left: 122, right: 58, top: atas(10), padding: 10 }}>
        <div style={{ color: '#ffd166' }}>{jalan}</div>
        <div style={{ fontSize: 20 }}>Rp{uang.toLocaleString('id-ID')}</div>
        <div>{jam}{d.naik ? ` · ${d.laju} km/j` : ''}</div>
        <Bar nama="HP" isi={d.hp} warna="#ff6b6b" />
        <Bar nama="Stamina" isi={d.stamina} warna="#5fd38d" />
        {dunia.bintang > 0 && <div style={{ fontSize: 18, color: '#ffd600' }}>{'★'.repeat(dunia.bintang)}</div>}
        {(info || Date.now() < dunia.sampaiPesan) && <div style={{ marginTop: 6, color: '#ffe082' }}>{info || dunia.pesan}</div>}
      </div>

      <button aria-label="pengaturan" onPointerDown={() => setBuka(b => (b === 'atur' ? '' : 'atur'))}
        style={{ ...kaca, right: 10, top: atas(10), width: 40, height: 40, borderRadius: '50%', fontSize: 18 }}>⚙</button>
      {buka === 'atur' && (
        <div style={{ ...kaca, zIndex: 6, right: 10, top: atas(56), padding: 8, display: 'grid', gap: 6 }}>
          <button onPointerDown={gantiPov} style={{ ...kaca, position: 'static', padding: 10 }}>📷 {['Ikuti', 'Bebas', 'Mata', 'Atas'][pov]}</button>
          <button onPointerDown={ulang} style={{ ...kaca, position: 'static', padding: 10 }}>{yakin ? 'Tap lagi untuk ulang' : '↺ Ulang'}</button>
        </div>
      )}

      {buka === 'jajan' && warung && (
        <div style={{ ...kaca, zIndex: 6, left: '50%', top: '40%', transform: 'translateX(-50%)', width: 220, padding: 10, display: 'grid', gap: 8 }}>
          {([['🍤 Gorengan', 3000, 20], ['🧋 Es teh', 5000, 40], ['🍜 Bakso', 12000, 100]] as const).map(([nama, harga, tambah]) => (
            <button key={nama} onPointerDown={() => beli(harga, tambah)}
              style={{ padding: 12, borderRadius: 10, border: 0, font: 'bold 14px sans-serif', background: '#fff', color: '#222', opacity: uang < harga ? 0.4 : 1 }}>
              {nama} · Rp{harga / 1000}rb · +{tambah}
            </button>
          ))}
        </div>
      )}

      {tombol('Pukul', 12, 16, () => { input.current.pukul = true })}
      {tombol('Lari', 92, 16, () => setLari(v => !v), lari)}
      {tombol('Lompat', 12, 96, () => { input.current.lompat = true })}
      {tombol('Jajan', 92, 96, jajan, warung)}
      {tombol('Jetpack', 12, 176, () => { input.current.jet = true }, false, () => { input.current.jet = false })}
      {(d.naik || d.dekat) && tombol(d.naik ? 'Turun' : 'Naik', 92, 176, () => { input.current.naik = !input.current.naik })}
    </>
  )
}
