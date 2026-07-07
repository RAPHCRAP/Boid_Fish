import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useControls } from 'leva'
import * as THREE from 'three'
import { useRapier } from '@react-three/rapier'
import { useBoids } from '../hooks/useBoids'
import { useFishModel } from '../hooks/useFishModel'
import { createFishSwimMaterial } from '../shaders/fishSwimMaterial'
import { BOID_DEFAULTS } from '../utils/constants'

function Fish({ index, positions, velocities, geometry, map }) {
  const meshRef = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const material = useMemo(() => createFishSwimMaterial({ map }), [map])

  useFrame((state) => {
    const ix = index * 3
    const pos = positions.current
    const vel = velocities.current

    dummy.position.set(pos[ix], pos[ix + 1], pos[ix + 2])
    const target = new THREE.Vector3(pos[ix] + vel[ix], pos[ix + 1] + vel[ix + 1], pos[ix + 2] + vel[ix + 2])
    dummy.lookAt(target)

    meshRef.current.position.copy(dummy.position)
    meshRef.current.quaternion.copy(dummy.quaternion)

    material.uniforms.uTime.value = state.clock.elapsedTime
  })

  return <mesh ref={meshRef} geometry={geometry} material={material} />
}

export default function FishSwarm() {
  const { world, rapier } = useRapier()
  const { positions, velocities, update } = useBoids(BOID_DEFAULTS.count)
  const { geometry, map } = useFishModel()

  const params = useControls('Boids', {
    perceptionRadius: { value: BOID_DEFAULTS.perceptionRadius, min: 0.5, max: 8 },
    separationRadius: { value: BOID_DEFAULTS.separationRadius, min: 0.2, max: 4 },
    maxSpeed: { value: BOID_DEFAULTS.maxSpeed, min: 0.5, max: 10 },
    maxForce: { value: BOID_DEFAULTS.maxForce, min: 0.5, max: 20 },
    separationWeight: { value: BOID_DEFAULTS.separationWeight, min: 0, max: 5 },
    alignmentWeight: { value: BOID_DEFAULTS.alignmentWeight, min: 0, max: 5 },
    cohesionWeight: { value: BOID_DEFAULTS.cohesionWeight, min: 0, max: 5 },
    boundsWeight: { value: BOID_DEFAULTS.boundsWeight, min: 0, max: 10 },
    wanderWeight: { value: BOID_DEFAULTS.wanderWeight, min: 0, max: 5 },
    wanderJitter: { value: BOID_DEFAULTS.wanderJitter, min: 0, max: 3 },
    fovAngle: { value: BOID_DEFAULTS.fovAngle, min: 30, max: 360, step: 5 },
  })

  useFrame((state, delta) => {
    const safeDelta = Number.isFinite(delta) ? Math.min(delta, 0.05) : 0.016
    update(safeDelta, params, { world, rapier })
  })

  if (!geometry) return null // model still loading

  return (
    <>
      {Array.from({ length: BOID_DEFAULTS.count }).map((_, i) => (
        <Fish key={i} index={i} positions={positions} velocities={velocities} geometry={geometry} map={map} />
      ))}
    </>
  )
}