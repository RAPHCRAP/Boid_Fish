import { useRef } from 'react'
import { sub, lengthSq } from './boidMath'
import {
  computeSeparation,
  computeAlignment,
  computeCohesion,
  computeSteering,
  limitSteering,
  updateVelocity,
  updatePosition,
  wrapPosition,
} from './boidRules'
import { BOUNDS } from '../utils/constants'

export function useBoids(count) {
  const positions = useRef(new Float32Array(count * 3))
  const velocities = useRef(new Float32Array(count * 3))
  const initialized = useRef(false)

  if (!initialized.current) {
    for (let i = 0; i < count; i++) {
      positions.current[i * 3 + 0] = (Math.random() - 0.5) * BOUNDS.x * 2
      positions.current[i * 3 + 1] = (Math.random() - 0.5) * BOUNDS.y * 2
      positions.current[i * 3 + 2] = (Math.random() - 0.5) * BOUNDS.z * 2

      velocities.current[i * 3 + 0] = (Math.random() - 0.5) * 2
      velocities.current[i * 3 + 1] = (Math.random() - 0.5) * 2
      velocities.current[i * 3 + 2] = (Math.random() - 0.5) * 2
    }
    initialized.current = true
  }

  function update(delta, params) {
    const pos = positions.current
    const vel = velocities.current

    // Snapshot current frame's state so every boid reads the SAME data —
    // otherwise boid 5 would see boid 2's already-updated (next-frame) position.
    const snapshot = []
    for (let i = 0; i < count; i++) {
      const ix = i * 3
      snapshot.push({
        position: [pos[ix], pos[ix + 1], pos[ix + 2]],
        velocity: [vel[ix], vel[ix + 1], vel[ix + 2]],
      })
    }

    for (let i = 0; i < count; i++) {
      const p = snapshot[i].position
      const v = snapshot[i].velocity

      // --- gather neighbors within perceptionRadius (O(N) per boid) ---
      const neighbors = []
      for (let j = 0; j < count; j++) {
        if (j === i) continue
        const diff = sub(p, snapshot[j].position)
        if (lengthSq(diff) < params.perceptionRadius ** 2) {
          neighbors.push(snapshot[j])
        }
      }

      // --- 1,2,3: the three rules ---
      const S = computeSeparation(p, neighbors)
      const A = computeAlignment(v, neighbors, params.maxSpeed)
      const C = computeCohesion(p, v, neighbors, params.maxSpeed)

      // --- 4: weighted sum ---
      const F = computeSteering(
        S, A, C,
        params.separationWeight,
        params.alignmentWeight,
        params.cohesionWeight
      )

      // --- 5: smooth limiter ---
      const Fsmooth = limitSteering(F, params.maxForce)

      // --- 6: velocity update ---
      const vNew = updateVelocity(v, Fsmooth, delta, params.maxSpeed)

      // --- 7: position update ---
      const pNewRaw = updatePosition(p, vNew, delta)

      // --- 8: wrap around bounds ---
      const pNew = wrapPosition(pNewRaw, BOUNDS)

      const ix = i * 3
      vel[ix] = vNew[0]; vel[ix + 1] = vNew[1]; vel[ix + 2] = vNew[2]
      pos[ix] = pNew[0]; pos[ix + 1] = pNew[1]; pos[ix + 2] = pNew[2]
    }
  }

  return { positions, velocities, update }
}