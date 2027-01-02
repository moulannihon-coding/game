'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, type RefObject } from 'react'
import { Color, type AmbientLight, type DirectionalLight, type Group, type Mesh, type MeshBasicMaterial } from 'three'
import { benda, pemain } from './ramai'

export const dunia = { bintang: 0, uang: 0, bawa: false, tx: 0, tz: -11, waktu: 0, pesan: '', sampaiPesan: 0 }

const titik = [[0, -11], [30, 12], [0, 45], [-45, 0], [-30, -30], [30, -45], [45, 30], [-12, 30]]
const siang = new Color('#8fd3ff'), malam = new Color('#101a3a')

function kabar(teks: string) { dunia.pesan = teks; dunia.sampaiPesan = Date.now() + 3000 }

export default function Misi({ input, lantai }: {
  input: RefObject<{ pulang?: boolean }>; lantai: (x: number, z: number) => number
}) {
  const polisi = useRef<(Group | null)[]>([])
  const lampu = useRef<(Mesh | null)[]>([])
  const tanda = useRef<Group>(null)
  const ambien = useRef<AmbientLight>(null)
  const matahari = useRef<DirectionalLight>(null)
  const s = useRef({ jeda: 0, tahan: 0, lolos: 0, ke: 0, pukul: pemain.pukul })

  useEffect(() => {
    Object.assign(dunia, { bintang: 0, uang: 0, bawa: false, tx: 0, tz: -11, waktu: 0, pesan: '' })
  }, [])

  useFrame(({ scene, clock }, delta) => {
    const dt = Math.min(delta, 0.05), c = s.current
    // siang dan malam, satu hari = 4 menit
    const terang = Math.max(0, Math.min(1, 0.5 + Math.cos(clock.elapsedTime * Math.PI / 120)))
    if (scene.background instanceof Color) {
      scene.background.lerpColors(malam, siang, terang)
      scene.fog?.color.copy(scene.background)
    }
    if (ambien.current) ambien.current.intensity = 0.45 + terang * 1.05
    if (matahari.current) matahari.current.intensity = 0.2 + terang * 1.3

    // menabrak orang atau mobil dengan kencang = dicari polisi
    c.jeda -= dt
    const laju = Math.hypot(pemain.vx, pemain.vz)
    const memukul = pemain.pukul !== c.pukul && benda.some(o => o.r < 1 && Math.hypot(o.x - pemain.x - pemain.fx, o.z - pemain.z - pemain.fz) < 1.2)
    c.pukul = pemain.pukul
    if (c.jeda <= 0 && (memukul || (pemain.massa > 500 && laju > 4 &&
        benda.some(o => Math.hypot(o.x - pemain.x, o.z - pemain.z) < o.r + pemain.r + 0.25)))) {
      c.jeda = 3
      if (dunia.bintang === 0) polisi.current.forEach((g, i) => {
        // muncul di jalan terdekat supaya tidak terjebak di dalam gedung
        const jalan = Math.max(-30, Math.min(30, Math.round(pemain.x / 30) * 30))
        g?.position.set(jalan, 0, Math.max(-56, Math.min(56, pemain.z + [-22, 22, -30][i])))
      })
      dunia.bintang = Math.min(3, dunia.bintang + 1)
      kabar('🚨 Kamu dicari polisi!')
    }

    let terdekat = Infinity
    polisi.current.forEach((g, i) => {
      if (!g) return
      g.visible = i < dunia.bintang
      if (!g.visible) return
      const dx = pemain.x - g.position.x, dz = pemain.z - g.position.z
      const d = Math.hypot(dx, dz)
      terdekat = Math.min(terdekat, d)
      if (d > 1.6) {
        const v = (3.5 + dunia.bintang * 1.5) * dt / d
        const x = g.position.x + dx * v, z = g.position.z + dz * v
        if (lantai(x, g.position.z) === 0) g.position.x = x
        if (lantai(g.position.x, z) === 0) g.position.z = z
        g.rotation.y = Math.atan2(dx, dz)
      }
    })
    const kedip = Math.floor(clock.elapsedTime * 5) % 2
    lampu.current.forEach((m, i) => {
      if (m) (m.material as MeshBasicMaterial).color.set(i % 2 === kedip ? '#ff1744' : '#2979ff')
    })
    if (dunia.bintang) {
      c.tahan = terdekat < 2 && laju < 3 ? c.tahan + dt : 0
      c.lolos = terdekat > 15 ? c.lolos + dt : 0
      if (c.tahan > 1.5) {
        dunia.bintang = 0; dunia.uang -= 10000; dunia.bawa = false; c.tahan = 0
        input.current.pulang = true
        kabar('👮 Ketangkap! Denda Rp10rb')
      } else if (c.lolos > 5) { dunia.bintang = 0; c.lolos = 0; kabar('😎 Lolos dari polisi') }
    }

    // misi antar paket
    if (dunia.bawa) {
      dunia.waktu -= dt
      if (dunia.waktu <= 0) { dunia.bawa = false; kabar('⌛ Waktu habis') }
    }
    if (Math.hypot(pemain.x - dunia.tx, pemain.z - dunia.tz) < 1.6 && pemain.y < 1) {
      if (dunia.bawa) { dunia.uang += 15000; dunia.bawa = false; kabar('✅ Paket sampai, +Rp15rb') }
      else { dunia.bawa = true; dunia.waktu = 30; kabar('📦 Antar paket dalam 30 detik') }
      c.ke = (c.ke + 1 + Math.floor(Math.random() * (titik.length - 1))) % titik.length
      ;[dunia.tx, dunia.tz] = titik[c.ke]
    }
    tanda.current?.position.set(dunia.tx, 0, dunia.tz)
  })

  return (
    <>
      <ambientLight ref={ambien} intensity={1.5} />
      <directionalLight ref={matahari} position={[5, 10, 4]} intensity={1.5} />
      <group ref={tanda}>
        <mesh position={[0, 2, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 4, 16, 1, true]} />
          <meshBasicMaterial color="#ffd600" transparent opacity={0.35} side={2} depthWrite={false} />
        </mesh>
      </group>
      {[0, 1, 2].map(i => (
        <group key={i} ref={el => { polisi.current[i] = el }} visible={false}>
          <mesh position={[0, 0.5, 0]}><boxGeometry args={[1.2, 0.55, 2.2]} /><meshLambertMaterial color="#eceff1" /></mesh>
          <mesh position={[0, 0.98, -0.2]}><boxGeometry args={[1.1, 0.45, 1.1]} /><meshLambertMaterial color="#1a237e" /></mesh>
          <mesh ref={el => { lampu.current[i] = el }} position={[0, 1.3, -0.2]}>
            <boxGeometry args={[0.8, 0.18, 0.25]} /><meshBasicMaterial />
          </mesh>
        </group>
      ))}
    </>
  )
}
