'use client'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Object3D, type InstancedMesh } from 'three'

export const JALAN = [-30, 0, 30]
export type Rumah = [x: number, z: number, w: number, h: number, d: number, warna: string]

let benih = 7
const r = () => (benih = (benih * 16807) % 2147483647) / 2147483647
const warna = ['#d96c4f', '#e8c468', '#7b8fd4', '#b77fc4', '#e58f8f', '#6fb7a8', '#d9d2c3']

// satu petak 10x10, dilewati kalau kena pusat kota atau jalan
export const rumah: Rumah[] = []
for (let x = -55; x <= 55; x += 10)
  for (let z = -55; z <= 55; z += 10) {
    if (Math.abs(x) < 22 && Math.abs(z) < 22) continue
    if (JALAN.some(j => Math.abs(x - j) < 6 || Math.abs(z - j) < 6) || r() < 0.12) continue
    rumah.push([x, z, 4 + r() * 3, 2.5 + r() * r() * 9, 4 + r() * 3, warna[Math.floor(r() * warna.length)]])
  }

type B = { p: number[]; s: number[]; c: string }

function Banyak({ data, nyala }: { data: B[]; nyala?: boolean }) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new Object3D(), c = new Color()
    data.forEach((b, i) => {
      o.position.set(b.p[0], b.p[1], b.p[2])
      o.scale.set(b.s[0], b.s[1], b.s[2])
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      m.setColorAt(i, c.set(b.c))
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    m.computeBoundingSphere()
  }, [data])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, data.length]}>
      <boxGeometry />
      {nyala ? <meshBasicMaterial /> : <meshLambertMaterial />}
    </instancedMesh>
  )
}

export default function Kota() {
  const { padat, lampu, jalan } = useMemo(() => {
    const padat: B[] = [], lampu: B[] = [], jalan: B[] = []
    for (const [x, z, w, h, d, c] of rumah) {
      padat.push({ p: [x, h / 2, z], s: [w, h, d], c })
      padat.push({ p: [x, h + 0.15, z], s: [w + 0.4, 0.3, d + 0.4], c: '#5d4037' })
      padat.push({ p: [x, 0.65, z + d / 2], s: [1, 1.3, 0.1], c: '#4e342e' })
      for (let y = 2; y < h - 0.5; y += 1.7)
        for (const i of [-1, 1]) {
          padat.push({ p: [x + i * w / 4, y, z], s: [0.8, 0.8, d + 0.08], c: '#b3e5fc' })
          padat.push({ p: [x, y, z + i * d / 4], s: [w + 0.08, 0.8, 0.8], c: '#b3e5fc' })
        }
    }
    for (const j of JALAN) {
      jalan.push({ p: [j, j ? 0.015 : 0.005, 0], s: [4, 0.02, 120], c: '#4a4a4a' })
      jalan.push({ p: [0, j ? 0.02 : 0.01, j], s: [120, 0.02, 4], c: '#4a4a4a' })
      for (let t = -56; t <= 56; t += 5) {
        if (JALAN.some(k => Math.abs(t - k) < 3)) continue
        jalan.push({ p: [j, 0.035, t], s: [0.15, 0.01, 2], c: '#fdd835' })
        jalan.push({ p: [t, 0.04, j], s: [2, 0.01, 0.15], c: '#fdd835' })
        if (t % 2) continue
        padat.push({ p: [j + 2.4, 1.6, t], s: [0.15, 3.2, 0.15], c: '#455a64' })
        lampu.push({ p: [j + 2.2, 3.25, t], s: [0.55, 0.22, 0.4], c: '#fff59d' })
      }
    }
    return { padat, lampu, jalan }
  }, [])
  return (
    <>
      <Banyak data={jalan} />
      <Banyak data={padat} />
      <Banyak data={lampu} nyala />
    </>
  )
}
