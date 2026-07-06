import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useControls } from 'leva'
import * as THREE from 'three'
import { useBoids } from '../hooks/useBoids'
import { BOID_DEFAULTS } from '../utils/constants'

export default function FishSwarm() {
  const meshRef = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const { positions, velocities, update } = useBoids(BOID_DEFAULTS.count)

  const params = useControls('Boids', {
    perceptionRadius: { value: BOID_DEFAULTS.perceptionRadius, min: 0.5, max: 8 },
    separationRadius: { value: BOID_DEFAULTS.separationRadius, min: 0.2, max: 4 },
    maxSpeed: { value: BOID_DEFAULTS.maxSpeed, min: 0.5, max: 10 },
    maxForce: { value: BOID_DEFAULTS.maxForce, min: 0.5, max: 20 },
    separationWeight: { value: BOID_DEFAULTS.separationWeight, min: 0, max: 5 },
    alignmentWeight: { value: BOID_DEFAULTS.alignmentWeight, min: 0, max: 5 },
    cohesionWeight: { value: BOID_DEFAULTS.cohesionWeight, min: 0, max: 5 },
    boundsWeight: { value: BOID_DEFAULTS.boundsWeight, min: 0, max: 10 },
    wanderWeight: { value: BOID_DEFAULTS.wanderWeight, min: 0, max: 5 },     // NEW
    wanderJitter: { value: BOID_DEFAULTS.wanderJitter, min: 0, max: 3 },     // NEW
  })
  useFrame((state, delta) => {
    update(Math.min(delta, 0.05), params) // clamp delta to avoid huge jumps on tab-switch

    const pos = positions.current
    const vel = velocities.current

    for (let i = 0; i < BOID_DEFAULTS.count; i++) {
      const ix = i * 3
      dummy.position.set(pos[ix], pos[ix + 1], pos[ix + 2])

      // Orient the fish to face its velocity direction
      const target = new THREE.Vector3(pos[ix] + vel[ix], pos[ix + 1] + vel[ix + 1], pos[ix + 2] + vel[ix + 2])
      dummy.lookAt(target)

      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[null, null, BOID_DEFAULTS.count]}>
      <coneGeometry args={[0.15, 0.5, 8]} />
      <meshStandardMaterial color="#4fc3f7" />
    </instancedMesh>
  )
}