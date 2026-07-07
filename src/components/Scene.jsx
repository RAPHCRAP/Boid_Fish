// import { useRef } from 'react'
// import { useFrame } from '@react-three/fiber'
// import { useControls } from 'leva'

// function Scene() {
//   const meshRef = useRef()

//   // Leva panel controls — this is what leva is for, live-tweaking values
//   const { color, speed } = useControls({
//     color: '#ff6b35',
//     speed: { value: 1, min: 0, max: 5, step: 0.1 },
//   })

//   // useFrame runs every rendered frame — this is your animation loop
//   useFrame((state, delta) => {
//     if (meshRef.current) {
//       meshRef.current.rotation.x += delta * speed
//       meshRef.current.rotation.y += delta * speed * 0.5
//     }
//   })

//   return (
//     <mesh ref={meshRef}>
//       <boxGeometry args={[1, 1, 1]} />
//       <meshStandardMaterial color={color} />
//     </mesh>
//   )
// }


import FishSwarm from './FishSwarm'
import SeaFloor from './SeaFloor'
import BoundingBox from './BoundingBox'

function Scene() {
  return (
    <>
      <BoundingBox />
      <SeaFloor/>
      <FishSwarm />
    </>
  )
}

export default Scene