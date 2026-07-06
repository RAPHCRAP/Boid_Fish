import { useRef } from 'react'
import { sub, lengthSq } from './boidMath'
import {
  computeSeparation,
  computeAlignment,
  computeCohesion,
  computeWander,
  computeSteering,
  limitSteering,
  updateVelocity,
  updatePosition,
  wrapPosition,
  isInFieldOfView,
} from './boidRules'
import { BOUNDS, BOID_DEFAULTS } from '../utils/constants'

// Random value in [base*(1-variance), base*(1+variance)]
function randomize(base, variance) {
  return base * (1 + (Math.random() * 2 - 1) * variance)
}

export function useBoids(count) {
  const positions = useRef(new Float32Array(count * 3))
  const velocities = useRef(new Float32Array(count * 3))
  const initialized = useRef(false)

  // NEW — per-boid individual traits + wander memory, set once at init
  const individual = useRef([])

  if (!initialized.current) {
    const v = BOID_DEFAULTS.individualityVariance

    for (let i = 0; i < count; i++) {
      positions.current[i * 3 + 0] = (Math.random() - 0.5) * BOUNDS.x * 2
      positions.current[i * 3 + 1] = (Math.random() - 0.5) * BOUNDS.y * 2
      positions.current[i * 3 + 2] = (Math.random() - 0.5) * BOUNDS.z * 2

      velocities.current[i * 3 + 0] = (Math.random() - 0.5) * 2
      velocities.current[i * 3 + 1] = (Math.random() - 0.5) * 2
      velocities.current[i * 3 + 2] = (Math.random() - 0.5) * 2

      individual.current.push({
        maxSpeed: randomize(BOID_DEFAULTS.maxSpeed, v.maxSpeed),
        maxForce: randomize(BOID_DEFAULTS.maxForce, v.maxForce),
        perceptionRadius: randomize(BOID_DEFAULTS.perceptionRadius, v.perceptionRadius),
        wander: {
          theta: Math.random() * Math.PI * 2,
          phi: Math.random() * Math.PI,
        },
      })
    }
    initialized.current = true
  }

  function update(delta, params) {
    const pos = positions.current
    const vel = velocities.current

    const snapshot = []
    for (let i = 0; i < count; i++) {
      const ix = i * 3
      snapshot.push({
        position: [pos[ix], pos[ix + 1], pos[ix + 2]],
        velocity: [vel[ix], vel[ix + 1], vel[ix + 2]],
      })
    }

    const fovCos = Math.cos((params.fovAngle * Math.PI / 180) / 2)

    for (let i = 0; i < count; i++) {
      const p = snapshot[i].position
      const v = snapshot[i].velocity
      const self = individual.current[i] // this boid's personal traits

      // --- gather neighbors using THIS boid's own perception radius ---
      const neighbors = []
      for (let j = 0; j < count; j++) {
        if (j === i) continue
        const diff = sub(p, snapshot[j].position)
        if (lengthSq(diff) < self.perceptionRadius ** 2) {
          if(isInFieldOfView(p, v, snapshot[j].position, fovCos))
          {
            neighbors.push(snapshot[j])
          }
        }
      }

      const S = computeSeparation(p, neighbors)
      const A = computeAlignment(v, neighbors, self.maxSpeed)
      const C = computeCohesion(p, v, neighbors, self.maxSpeed)
      const W = computeWander(self.wander, params.wanderJitter, delta)

      // weighted sum now includes wander alongside the original 3
      let F = computeSteering(S, A, C, params.separationWeight, params.alignmentWeight, params.cohesionWeight)
      F = [
        F[0] + W[0] * params.wanderWeight,
        F[1] + W[1] * params.wanderWeight,
        F[2] + W[2] * params.wanderWeight,
      ]

      // use THIS boid's own maxForce, not the shared default
      const Fsmooth = limitSteering(F, self.maxForce)
      const vNew = updateVelocity(v, Fsmooth, delta, self.maxSpeed)
      const pNewRaw = updatePosition(p, vNew, delta)
      const pNew = wrapPosition(pNewRaw, BOUNDS)

      const ix = i * 3
      vel[ix] = vNew[0]; vel[ix + 1] = vNew[1]; vel[ix + 2] = vNew[2]
      pos[ix] = pNew[0]; pos[ix + 1] = pNew[1]; pos[ix + 2] = pNew[2]
    }
  }

  return { positions, velocities, update }
}