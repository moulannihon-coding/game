'use client'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Object3D, type Group, type InstancedMesh } from 'three'

type Benda = { p: number[]; s: number[]; c: string }

// acak yang hasilnya selalu sama untuk benih yang sama
function acak(benih: number) {
  return () => (benih = (benih * 16807) % 2147483647) / 2147483647
}

// banyak kotak, satu draw call
function Banyak({ data, kabut = true }: { data: Benda[]; kabut?: boolean }) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new Object3D()
    const warna = new Color()
    data.forEach((b, i) => {
      o.position.set(b.p[0], b.p[1], b.p[2])
      o.scale.set(b.s[0], b.s[1], b.s[2])
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      m.setColorAt(i, warna.set(b.c))
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    m.computeBoundingSphere()
  }, [data])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, data.length]}>
      <boxGeometry />
      <meshLambertMaterial fog={kabut} />
    </instancedMesh>
  )
}

export default function Alam() {
  const awanRef = useRef<Group>(null)
  const { rumput, hutan, awan } = useMemo(() => {
    const r = acak(2027)
    const rumput: Benda[] = []
    while (rumput.length < 500) {
      const x = r() * 38 - 19, z = r() * 38 - 19
      if (Math.abs(x) < 2.3 || Math.abs(z) < 2.3 || (Math.abs(x - 9) < 3.4 && Math.abs(z + 4) < 2.4)) continue
      const bunga = r() < 0.08
      rumput.push({ p: [x, 0.08, z], s: [0.1, 0.1 + r() * 0.15, 0.1], c: bunga ? (r() < 0.5 ? '#fff176' : '#ff8a80') : '#3f9142' })
    }
    const hutan: Benda[] = []
    for (let i = 0; i < 180; i++) {
      const sudut = r() * Math.PI * 2, jauh = 29 + r() * 18, t = 1 + r() * 1.8
      const x = Math.cos(sudut) * jauh, z = Math.sin(sudut) * jauh
      hutan.push({ p: [x, t / 2, z], s: [0.5, t, 0.5], c: '#7a4f30' })
      hutan.push({ p: [x, t + 0.8, z], s: [2.2, 1.8, 2.2], c: r() < 0.5 ? '#2e7d32' : '#43a047' })
    }
    const awan: Benda[] = []
    for (let i = 0; i < 28; i++) {
      const x = r() * 90 - 45, y = 14 + r() * 10, z = r() * 90 - 45
      for (let j = 0; j < 5; j++)
        awan.push({ p: [x + r() * 5 - 2.5, y + r() * 0.8, z + r() * 3 - 1.5], s: [2 + r() * 3, 0.7 + r(), 1.5 + r() * 2], c: '#ffffff' })
    }
    return { rumput, hutan, awan }
  }, [])

  useFrame(({ clock }) => {
    if (awanRef.current) awanRef.current.rotation.y = clock.elapsedTime * 0.008
  })

  return (
    <>
      <mesh position={[0, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[70, 32]} />
        <meshLambertMaterial color="#4e9f50" />
      </mesh>
      <Banyak data={rumput} />
      <Banyak data={hutan} />
      <group ref={awanRef}>
        <Banyak data={awan} kabut={false} />
      </group>
    </>
  )
}
