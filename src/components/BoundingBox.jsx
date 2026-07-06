import { BOUNDS } from '../utils/constants'

export default function BoundingBox() {
  return (
    <mesh>
      <boxGeometry args={[BOUNDS.x * 2, BOUNDS.y * 2, BOUNDS.z * 2]} />
      <meshBasicMaterial color="#444444" wireframe />
    </mesh>
  )
}
