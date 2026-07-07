import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { useFishModel } from '../hooks/useFishModel'

function RotatingFish() {
  const { geometry, map } = useFishModel()
  const meshRef = useRef()

  useFrame((state, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.15 // slow ambient spin
  })

  if (!geometry) return null

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[0, Math.PI / 2, 0]}
      scale={3.2}
      position={[0, -0.1, 0.3]}
    >
      <meshStandardMaterial map={map} roughness={0.5} metalness={0.15} />
    </mesh>
  )
}

export default function FishPreview() {
  return (
    <Canvas camera={{ position: [0, 0, 1.6], fov: 40 }}>
      <color attach="background" args={['#040f14']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 3, 4]} intensity={1.8} />
      <directionalLight position={[-2, -1, -3]} intensity={0.4} color="#5EEAD4" />
      <RotatingFish />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        rotateSpeed={0.5}
        autoRotate={false}
      />
    </Canvas>
  )
}