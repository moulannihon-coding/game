'use client'
import { useEffect, useMemo } from 'react'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, Vector2 } from 'three'

export type Jenis = 'rumput' | 'aspal' | 'bata'
const N = 128

// tinggi permukaan 0..1 di tiap piksel
function tinggi(jenis: Jenis) {
  const h = new Float32Array(N * N)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const acak = Math.random()
      if (jenis === 'bata') {
        const geser = Math.floor(y / 16) % 2 ? 16 : 0
        const nat = y % 16 < 2 || (x + geser) % 32 < 2
        h[y * N + x] = nat ? 0.2 : 0.85 + acak * 0.15
      } else h[y * N + x] = jenis === 'aspal' ? 0.7 + acak * 0.3 : 0.5 + acak * 0.5
    }
  return h
}

function gambar(warna: (i: number, x: number, y: number) => number[]) {
  const c = document.createElement('canvas')
  c.width = c.height = N
  const g = c.getContext('2d')!
  const img = g.createImageData(N, N)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) img.data.set([...warna(y * N + x, x, y), 255], (y * N + x) * 4)
  g.putImageData(img, 0, 0)
  const t = new CanvasTexture(c)
  t.wrapS = t.wrapT = RepeatWrapping
  t.anisotropy = 4
  return t
}

const simpan = new Map<Jenis, CanvasTexture[]>()
function dasar(jenis: Jenis) {
  let s = simpan.get(jenis)
  if (!s) {
    const h = tinggi(jenis)
    const di = (x: number, y: number) => h[((y + N) % N) * N + ((x + N) % N)]
    const albedo = gambar(i => { const v = 110 + h[i] * 145; return [v, v, v] })
    albedo.colorSpace = SRGBColorSpace
    const normal = gambar((_, x, y) => {
      const dx = (di(x - 1, y) - di(x + 1, y)) * 1.5, dy = (di(x, y + 1) - di(x, y - 1)) * 1.5
      const p = Math.hypot(dx, dy, 1)
      return [(dx / p) * 127 + 128, (dy / p) * 127 + 128, (1 / p) * 127 + 128]
    })
    const kasar = gambar(i => { const v = 255 - h[i] * 60; return [v, v, v] })
    s = [albedo, normal, kasar]
    simpan.set(jenis, s)
  }
  return s
}

export function Permukaan({ p, s, c, jenis }: {
  p: [number, number, number]; s: [number, number, number]; c: string; jenis: Jenis
}) {
  const ulangX = Math.max(s[0], s[2]) / 2
  const ulangY = (jenis === 'bata' ? s[1] : s[2]) / 2
  const [map, normal, kasar] = useMemo(() => dasar(jenis).map(t => {
    const k = t.clone()
    k.repeat.set(ulangX, ulangY)
    return k
  }), [jenis, ulangX, ulangY])
  useEffect(() => () => [map, normal, kasar].forEach(t => t.dispose()), [map, normal, kasar])
  const skala = useMemo(() => new Vector2(0.8, 0.8), [])
  return (
    <mesh position={p}>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} map={map} normalMap={normal} normalScale={skala} roughnessMap={kasar} roughness={1} metalness={0} />
    </mesh>
  )
}
