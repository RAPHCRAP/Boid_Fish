export const BOUNDS = { x: 15, y: 15, z: 15 } // half-extents of the box

export const BOID_DEFAULTS = {
  count: 1000,
  perceptionRadius: 3,
  fovAngle: 270,

  separationRadius: 1.2,
  
  maxSpeed: 4,
  maxForce: 6,
  separationWeight: 1.5,
  alignmentWeight: 1.0,
  cohesionWeight: 1.0,
  boundsWeight: 3.0,

  // NEW — wander
  wanderWeight: 1.2,
  wanderJitter: 0.6,   // radians/sec of random turning noise

  // NEW — how much each boid can deviate from the group defaults, as a fraction
  individualityVariance: {
    maxSpeed: 0.3,     // ±30%
    maxForce: 0.3,
    perceptionRadius: 0.25,
  },
}