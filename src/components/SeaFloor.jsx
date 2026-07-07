import { BOUNDS } from '../utils/constants'

export default function SeaFloor() {
  return (
    <mesh
      position={[0, -BOUNDS.y, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[BOUNDS.x * 2, BOUNDS.z * 2]} />
      // SeaFloor.jsx
<meshStandardMaterial color="#3a5a6a" roughness={0.5} metalness={0.1} />
    </mesh>
  )
}