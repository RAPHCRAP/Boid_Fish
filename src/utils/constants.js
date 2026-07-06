export const BOUNDS = { x: 10, y: 6, z: 10 } // half-extents of the box

export const BOID_DEFAULTS = {
  count: 20,
  perceptionRadius: 3,
  separationRadius: 1.2,
  maxSpeed: 4,
  maxForce: 6,
  separationWeight: 1.5,
  alignmentWeight: 1.0,
  cohesionWeight: 1.0,
  boundsWeight: 3.0,   // how hard fish steer back when near the wall
}