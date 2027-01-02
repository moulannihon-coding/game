'use client'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import { benda, pemain } from './ramai'

type Jenis = 'kerucut' | 'drum' | 'bola'
const sifat = {
  kerucut: { r: 0.3, massa: 4, pantul: 0.2, gesek: 6, c: '#ff6d00' },
  drum: { r: 0.45, massa: 60, pantul: 0.3, gesek: 4, c: '#1e88e5' },
  bola: { r: 0.35, massa: 0.6, pantul: 0.75, gesek: 0.7, c: '#fafafa' },
}
const awal: [Jenis, number, number][] = [
  ['kerucut', -1.2, -6], ['kerucut', 0, -7], ['kerucut', 1.2, -6], ['kerucut', -6, 1], ['kerucut', -7, -1], ['kerucut', 10, 1],
  ['drum', 3.5, -2.8], ['drum', 4.5, -3], ['drum', -3.5, 7], ['drum', -4.2, 8], ['bola', -2.8, 2], ['bola', 3, 11],
]

type Badan = { x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number; massa: number }

// tumbukan dua lingkaran dengan kekekalan momentum
function tumbuk(a: Badan, b: { x: number; z: number; vx: number; vz: number; r: number; massa: number }, e: number) {
  const dx = a.x - b.x, dz = a.z - b.z
  const d = Math.hypot(dx, dz), min = a.r + b.r
  if (d >= min || d < 0.001) return
  const nx = dx / d, nz = dz / d
  const ia = 1 / a.massa, ib = 1 / b.massa
  const geser = (min - d) / (ia + ib)
  a.x += nx * geser * ia; a.z += nz * geser * ia
  b.x -= nx * geser * ib; b.z -= nz * geser * ib
  const dekat = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz
  if (dekat >= 0) return
  const j = -(1 + e) * dekat / (ia + ib)
  a.vx += j * nx * ia; a.vz += j * nz * ia
  b.vx -= j * nx * ib; b.vz -= j * nz * ib
  if (j > 20) a.vy = Math.min(5, j * ia * 0.4)
}

export default function Fisika({ lantai }: { lantai: (x: number, z: number) => number }) {
  const badan = useMemo(() => awal.map(([jenis, x, z]) => ({
    jenis, x, y: 0, z, vx: 0, vy: 0, vz: 0, r: sifat[jenis].r, massa: sifat[jenis].massa,
  })), [])
  const ref = useRef<(Group | null)[]>([])

  const pukulan = useRef(0)
  useFrame((_, delta) => {
    if (pemain.pukul !== pukulan.current) {
      pukulan.current = pemain.pukul
      for (const b of badan)
        if (Math.hypot(b.x - pemain.x - pemain.fx, b.z - pemain.z - pemain.fz) < 1.3) {
          const kuat = Math.min(9, 60 / (b.massa + 5))
          b.vx += pemain.fx * kuat; b.vz += pemain.fz * kuat; b.vy = kuat * 0.3
        }
    }
    const dt = Math.min(delta, 0.05) / 3
    for (let langkah = 0; langkah < 3; langkah++) {
      badan.forEach((b, i) => {
        const s = sifat[b.jenis]
        b.vy -= 9.8 * dt
        b.y += b.vy * dt
        if (b.y <= 0) {
          b.y = 0
          b.vy = b.vy < -1 ? -b.vy * s.pantul : 0
          const rem = Math.exp(-s.gesek * dt)
          b.vx *= rem; b.vz *= rem
        }
        const x = b.x + b.vx * dt, z = b.z + b.vz * dt
        if (Math.abs(x) < 58 && lantai(x, b.z) <= b.y) b.x = x
        else b.vx *= -s.pantul
        if (Math.abs(z) < 58 && lantai(b.x, z) <= b.y) b.z = z
        else b.vz *= -s.pantul
        if (pemain.y < 1 && b.y < 1.5 && Math.hypot(b.x - pemain.x, b.z - pemain.z) < b.r + pemain.r) {
          tumbuk(b, pemain, s.pantul)
          pemain.terima = true
        }
        for (const o of benda) tumbuk(b, { x: o.x, z: o.z, vx: 0, vz: 0, r: o.r, massa: 1000 }, s.pantul)
        for (let j = i + 1; j < badan.length; j++) tumbuk(b, badan[j], s.pantul)
      })
    }
    badan.forEach((b, i) => {
      const g = ref.current[i]
      if (!g) return
      g.position.set(b.x, b.y, b.z)
      if (b.jenis === 'bola') { g.children[0].rotation.x += b.vz * delta / b.r; g.children[0].rotation.z -= b.vx * delta / b.r }
    })
  })

  return (
    <>
      {badan.map((b, i) => (
        <group key={i} ref={el => { ref.current[i] = el }}>
          <mesh position={[0, b.jenis === 'bola' ? b.r : b.jenis === 'drum' ? 0.55 : 0.4, 0]}>
            {b.jenis === 'bola' ? <icosahedronGeometry args={[b.r, 0]} />
              : b.jenis === 'drum' ? <cylinderGeometry args={[b.r, b.r, 1.1, 12]} />
                : <coneGeometry args={[b.r, 0.8, 10]} />}
            <meshStandardMaterial color={sifat[b.jenis].c} roughness={0.5} flatShading />
          </mesh>
        </group>
      ))}
    </>
  )
}
