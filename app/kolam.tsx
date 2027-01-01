'use client'
import { useEffect, useMemo } from 'react'
import { PlaneGeometry } from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'

// planar reflection: scene dirender sekali lagi ke tekstur kecil, hanya saat kolam terlihat
export default function Kolam() {
  const cermin = useMemo(() => {
    const m = new Reflector(new PlaneGeometry(6, 4), { textureWidth: 256, textureHeight: 256, color: 0x6699aa, multisample: 0 })
    m.rotation.x = -Math.PI / 2
    m.position.set(9, 0.04, -4)
    return m
  }, [])
  useEffect(() => () => { cermin.geometry.dispose(); cermin.dispose() }, [cermin])
  return (
    <>
      <primitive object={cermin} />
      <mesh position={[9, 0.02, -4]}>
        <boxGeometry args={[6.5, 0.02, 4.5]} />
        <meshLambertMaterial color="#b0a89f" />
      </mesh>
    </>
  )
}
