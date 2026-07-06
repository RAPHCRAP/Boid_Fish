import { useRef, useMemo } from 'react'
import { SpatialGrid } from '../utils/spatialGrid'
import { BOUNDS } from '../utils/constants'

const tmp = { sep: [0, 0, 0], ali: [0, 0, 0], coh: [0, 0, 0], bound: [0, 0, 0] }

export function useBoids(count) {
  const positions = useRef(new Float32Array(count * 3))
  const velocities = useRef(new Float32Array(count * 3))
  const grid = useMemo(() => new SpatialGrid(3), [])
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

    grid.clear()
    for (let i = 0; i < count; i++) {
      grid.insert(i, pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])
    }

    for (let i = 0; i < count; i++) {
      const ix = i * 3
      const px = pos[ix], py = pos[ix + 1], pz = pos[ix + 2]
      const vx = vel[ix], vy = vel[ix + 1], vz = vel[ix + 2]

      tmp.sep = [0, 0, 0]
      tmp.ali = [0, 0, 0]
      tmp.coh = [0, 0, 0]
      let sepCount = 0, aliCount = 0, cohCount = 0

      const neighbors = grid.getNearby(px, py, pz)

      for (const j of neighbors) {
        if (j === i) continue
        const jx = j * 3
        const ox = pos[jx], oy = pos[jx + 1], oz = pos[jx + 2]
        const dx = px - ox, dy = py - oy, dz = pz - oz
        const distSq = dx * dx + dy * dy + dz * dz

        if (distSq < params.perceptionRadius ** 2 && distSq > 0.0001) {
          // Separation — steer away from close neighbors, weighted by closeness
          if (distSq < params.separationRadius ** 2) {
            const dist = Math.sqrt(distSq)
            tmp.sep[0] += dx / dist
            tmp.sep[1] += dy / dist
            tmp.sep[2] += dz / dist
            sepCount++
          }
          // Alignment — match average neighbor velocity
          tmp.ali[0] += vel[jx]
          tmp.ali[1] += vel[jx + 1]
          tmp.ali[2] += vel[jx + 2]
          aliCount++
          // Cohesion — steer toward average neighbor position
          tmp.coh[0] += ox
          tmp.coh[1] += oy
          tmp.coh[2] += oz
          cohCount++
        }
      }

      let ax = 0, ay = 0, az = 0

      if (sepCount > 0) {
        ax += (tmp.sep[0] / sepCount) * params.separationWeight
        ay += (tmp.sep[1] / sepCount) * params.separationWeight
        az += (tmp.sep[2] / sepCount) * params.separationWeight
      }
      if (aliCount > 0) {
        ax += (tmp.ali[0] / aliCount - vx) * params.alignmentWeight * 0.1
        ay += (tmp.ali[1] / aliCount - vy) * params.alignmentWeight * 0.1
        az += (tmp.ali[2] / aliCount - vz) * params.alignmentWeight * 0.1
      }
      if (cohCount > 0) {
        ax += (tmp.coh[0] / cohCount - px) * params.cohesionWeight * 0.05
        ay += (tmp.coh[1] / cohCount - py) * params.cohesionWeight * 0.05
        az += (tmp.coh[2] / cohCount - pz) * params.cohesionWeight * 0.05
      }

      // Soft bounding box — steer back in as fish approach the wall
      const margin = 2
      if (px > BOUNDS.x - margin) ax -= params.boundsWeight
      if (px < -BOUNDS.x + margin) ax += params.boundsWeight
      if (py > BOUNDS.y - margin) ay -= params.boundsWeight
      if (py < -BOUNDS.y + margin) ay += params.boundsWeight
      if (pz > BOUNDS.z - margin) az -= params.boundsWeight
      if (pz < -BOUNDS.z + margin) az += params.boundsWeight

      // Clamp steering force
      const forceMag = Math.sqrt(ax * ax + ay * ay + az * az)
      if (forceMag > params.maxForce) {
        const s = params.maxForce / forceMag
        ax *= s; ay *= s; az *= s
      }

      let nvx = vx + ax * delta
      let nvy = vy + ay * delta
      let nvz = vz + az * delta

      const speed = Math.sqrt(nvx * nvx + nvy * nvy + nvz * nvz)
      if (speed > params.maxSpeed) {
        const s = params.maxSpeed / speed
        nvx *= s; nvy *= s; nvz *= s
      }

      vel[ix] = nvx
      vel[ix + 1] = nvy
      vel[ix + 2] = nvz

      pos[ix] += nvx * delta
      pos[ix + 1] += nvy * delta
      pos[ix + 2] += nvz * delta
    }
  }

  return { positions, velocities, update }
}