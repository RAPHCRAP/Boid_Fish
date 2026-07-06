// Minimal 3D vector helpers — plain arrays [x, y, z], no THREE.Vector3
// allocation churn inside the hot loop.

export function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

export function add(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

export function scale(a, s) {
  return [a[0] * s, a[1] * s, a[2] * s]
}

export function lengthSq(a) {
  return a[0] * a[0] + a[1] * a[1] + a[2] * a[2]
}

export function length(a) {
  return Math.sqrt(lengthSq(a))
}

export function normalize(a) {
  const len = length(a)
  if (len < 1e-6) return [0, 0, 0] // avoid divide-by-zero for zero vectors
  return scale(a, 1 / len)
}

export function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}


export function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}