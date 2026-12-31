'use client'
import { Canvas } from '@react-three/fiber'
import { useState, type CSSProperties } from 'react'

const tombol: CSSProperties = {
  width: 64, height: 64, fontSize: 24, border: 0, borderRadius: 16,
  background: '#fff', color: '#222', touchAction: 'manipulation', userSelect: 'none',
}

export default function Game() {
  const [pos, setPos] = useState({ x: 0, z: 0 })
  const jalan = (x: number, z: number) =>
    setPos(p => ({
      x: Math.max(-4.5, Math.min(4.5, p.x + x)),
      z: Math.max(-4.5, Math.min(4.5, p.z + z)),
    }))

  return (
    <main style={{ height: '100dvh' }}>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 6, 8] }}>
        <ambientLight intensity={1} />
        <directionalLight position={[3, 5, 2]} intensity={2} />
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10, 10]} />
          <meshStandardMaterial color="#5cb85c" />
        </mesh>
        <mesh position={[pos.x, 0.5, pos.z]}>
          <boxGeometry />
          <meshStandardMaterial color="orange" />
        </mesh>
      </Canvas>
      <div style={{
        position: 'fixed', bottom: 24, left: 24, display: 'grid',
        gridTemplateColumns: 'repeat(3, 64px)', gap: 8,
      }}>
        <span /><button style={tombol} onClick={() => jalan(0, -0.5)}>▲</button><span />
        <button style={tombol} onClick={() => jalan(-0.5, 0)}>◀</button>
        <button style={tombol} onClick={() => jalan(0, 0.5)}>▼</button>
        <button style={tombol} onClick={() => jalan(0.5, 0)}>▶</button>
      </div>
    </main>
  )
}
