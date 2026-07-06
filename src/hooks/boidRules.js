    import { sub, add, dot, scale, length, lengthSq, normalize, smoothstep } from './boidMath'


// Field-of-view check: is `otherPos` within a forward-facing cone of `fovCos`
// (cosine of the half-angle) from `selfPos`, given `selfPos` is heading `velocity`?
// Boids with near-zero velocity have no defined "forward" — treat everything
// as visible rather than culling based on an undefined heading.
export function isInFieldOfView(selfPos, velocity, otherPos, fovCos) {
  if (lengthSq(velocity) < 1e-6) return true

  const forward = normalize(velocity)
  const toOther = normalize(sub(otherPos, selfPos))
  const cosAngle = dot(forward, toOther)

  return cosAngle > fovCos
}

// 1️⃣ Separation
// S = (1/k) * Σ (p - p_i) / ||p - p_i||²
export function computeSeparation(p, neighbors) {
  if (neighbors.length === 0) return [0, 0, 0]

  let sum = [0, 0, 0]
  for (const n of neighbors) {
    const diff = sub(p, n.position)
    const distSq = lengthSq(diff)
    if (distSq < 1e-6) continue // skip near-identical positions
    sum = add(sum, scale(diff, 1 / distSq))
  }
  return scale(sum, 1 / neighbors.length)
}

// 2️⃣ Alignment
// A = normalize( (1/k) * Σ v_i ) * v_max - v
export function computeAlignment(v, neighbors, maxSpeed) {
  if (neighbors.length === 0) return [0, 0, 0]

  let sum = [0, 0, 0]
  for (const n of neighbors) {
    sum = add(sum, n.velocity)
  }
  const avgVel = scale(sum, 1 / neighbors.length)
  const desired = scale(normalize(avgVel), maxSpeed)
  return sub(desired, v)
}

// 3️⃣ Cohesion
// C = normalize( (1/k) * Σ (p_i - p) ) * v_max - v
export function computeCohesion(p, v, neighbors, maxSpeed) {
  if (neighbors.length === 0) return [0, 0, 0]

  let sum = [0, 0, 0]
  for (const n of neighbors) {
    sum = add(sum, sub(n.position, p))
  }
  const avgOffset = scale(sum, 1 / neighbors.length)
  const desired = scale(normalize(avgOffset), maxSpeed)
  return sub(desired, v)
}

// 4️⃣ Weighted steering force
// F = ws*S + wa*A + wc*C
export function computeSteering(S, A, C, ws, wa, wc) {
  return add(add(scale(S, ws), scale(A, wa)), scale(C, wc))
}


// 4️⃣b Wander — persistent per-boid random steering.
// Each boid owns a slowly-drifting spherical angle (theta, phi). Every frame
// we nudge that angle randomly and convert it to a direction vector — this
// gives smooth, continuous randomness instead of jittery frame-to-frame noise.
export function computeWander(wanderState, jitter, dt) {
  wanderState.theta += (Math.random() - 0.5) * jitter * dt
  wanderState.phi += (Math.random() - 0.5) * jitter * dt

  const sinPhi = Math.sin(wanderState.phi)
  return [
    sinPhi * Math.cos(wanderState.theta),
    Math.cos(wanderState.phi),
    sinPhi * Math.sin(wanderState.theta),
  ]
}

// 5️⃣ Smooth steering limiter
// s = ||F|| / Fmax ; s' = smoothstep(0,1,s) ; Fsmooth = normalize(F) * (s' * Fmax)
export function limitSteering(F, maxForce) {
  const mag = length(F)
  if (mag < 1e-6) return [0, 0, 0]

  const s = mag / maxForce
  const sPrime = smoothstep(0, 1, s)
  return scale(normalize(F), sPrime * maxForce)
}

// 6️⃣ Velocity update
// v <- normalize(v + Fsmooth * dt) * min(||v + Fsmooth*dt||, vmax)
export function updateVelocity(v, Fsmooth, dt, maxSpeed) {
  const vNew = add(v, scale(Fsmooth, dt))
  const speed = Math.min(length(vNew), maxSpeed)
  return scale(normalize(vNew), speed)
}

// 7️⃣ Position update
// p <- p + v * dt
export function updatePosition(p, v, dt) {
  return add(p, scale(v, dt))
}

// 8️⃣ Boundary wrap (toroidal space)
// If a boid exits one side of the box, it reappears on the opposite side.
export function wrapPosition(p, bounds) {
  const wrap = (value, half) => {
    if (value > half) return -half
    if (value < -half) return half
    return value
  }

  return [
    wrap(p[0], bounds.x),
    wrap(p[1], bounds.y),
    wrap(p[2], bounds.z),
  ]
}