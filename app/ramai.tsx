'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { Group } from 'three'

function K({ p, s, c }: { p: [number, number, number]; s: [number, number, number]; c: string }) {
  return <mesh position={p}><boxGeometry args={s} /><meshLambertMaterial color={c} /></mesh>
}

// posisi benda bergerak, dipakai untuk tabrakan
export const benda: { x: number; z: number; r: number }[] = []
export const pemain = { x: 0, z: 0, y: 0, vx: 0, vz: 0, massa: 70, r: 0.35, terima: false, pukul: 0, fx: 0, fz: 1 }

// arah: 'x' atau 'z'; lajur = jarak dari tengah jalan
function Jalan({ arah, lajur, laju, awal, mobil, warna }: {
  arah: 'x' | 'z'; lajur: number; laju: number; awal: number; mobil?: boolean; warna: string
}) {
  const ref = useRef<Group>(null)
  const maju = useRef(awal)
  const saya = useRef({ x: 99, z: 99, r: mobil ? 1.1 : 0.4 })
  useEffect(() => {
    const b = saya.current
    benda.push(b)
    return () => { benda.splice(benda.indexOf(b), 1) }
  }, [])
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    // berhenti kalau pemain ada di depannya
    const depan = ((arah === 'x' ? pemain.x - saya.current.x : pemain.z - saya.current.z)) * Math.sign(laju)
    const samping = Math.abs(arah === 'x' ? pemain.z - lajur : pemain.x - lajur)
    if (!(depan > 0 && depan < (mobil ? 3 : 1.2) && samping < (mobil ? 1.3 : 0.7))) maju.current += laju * Math.min(dt, 0.05)
    const t = (((maju.current % 116) + 116) % 116) - 58
    saya.current.x = arah === 'x' ? t : lajur
    saya.current.z = arah === 'z' ? t : lajur
    g.position.set(arah === 'x' ? t : lajur, 0, arah === 'z' ? t : lajur)
    g.rotation.y = arah === 'z' ? (laju > 0 ? 0 : Math.PI) : (laju > 0 ? Math.PI / 2 : -Math.PI / 2)
  })
  return (
    <group ref={ref}>
      {mobil ? (
        <>
          <K p={[0, 0.5, 0]} s={[1.2, 0.5, 2.2]} c={warna} />
          <K p={[0, 0.98, -0.2]} s={[1.1, 0.5, 1.2]} c="#263238" />
          <K p={[0, 1.27, -0.2]} s={[1.15, 0.1, 1.25]} c={warna} />
          {[-0.6, 0.6].map(x => [-0.7, 0.7].map(z => <K key={`${x}${z}`} p={[x, 0.25, z]} s={[0.2, 0.5, 0.5]} c="#111" />))}
          {[-0.35, 0.35].map(x => <K key={x} p={[x, 0.55, 1.11]} s={[0.25, 0.15, 0.04]} c="#fff59d" />)}
        </>
      ) : (
        <>
          <K p={[0, 0.35, 0]} s={[0.4, 0.7, 0.3]} c="#37474f" />
          <K p={[0, 1.05, 0]} s={[0.6, 0.7, 0.35]} c={warna} />
          <K p={[0, 1.62, 0]} s={[0.45, 0.45, 0.45]} c="#d9a066" />
          <K p={[0, 1.9, 0]} s={[0.5, 0.15, 0.5]} c="#222" />
        </>
      )}
    </group>
  )
}

export default function Ramai() {
  return (
    <>
      {[-30, 30].map((j, i) => (
        <group key={j}>
          <Jalan mobil arah="x" lajur={j + 0.9} laju={5} awal={20 + i * 40} warna="#8e24aa" />
          <Jalan mobil arah="z" lajur={j - 0.9} laju={4} awal={70 + i * 30} warna="#00838f" />
          <Jalan arah="x" lajur={j + 2.8} laju={1.1} awal={50 + i * 25} warna="#f4511e" />
          <Jalan arah="z" lajur={j - 2.8} laju={-1} awal={10 + i * 55} warna="#6d4c41" />
        </group>
      ))}
      <Jalan mobil arah="x" lajur={0.9} laju={5} awal={0} warna="#d32f2f" />
      <Jalan mobil arah="x" lajur={-0.9} laju={-4} awal={18} warna="#1565c0" />
      <Jalan mobil arah="z" lajur={-0.9} laju={4.5} awal={30} warna="#2e7d32" />
      <Jalan arah="z" lajur={2.6} laju={1.2} awal={8} warna="#7e57c2" />
      <Jalan arah="x" lajur={2.6} laju={-1} awal={25} warna="#00897b" />
      <group position={[5, 0, 8]}>
        <K p={[0, 0.6, 0]} s={[2, 1.2, 1.2]} c="#8d6e63" />
        {[-0.95, 0.95].map(x => <K key={x} p={[x, 1.7, 0]} s={[0.1, 1.1, 0.1]} c="#5d4037" />)}
        <K p={[0, 2.35, 0]} s={[2.4, 0.15, 1.7]} c="#ef6c00" />
        {[-0.6, 0, 0.6].map(x => <K key={x} p={[x, 1.35, 0]} s={[0.35, 0.3, 0.35]} c="#ffca28" />)}
      </group>
    </>
  )
}
