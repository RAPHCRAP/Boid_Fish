import * as THREE from 'three'

// Ported from the Unity CG shader — same math, GLSL syntax.
// Model convention here: Z = fish length (head at +Z or -Z, doesn't matter as
// long as it's consistent), X = side-to-side sway axis, matching your
// existing forward = -Z orientation setup.
const vertexShader = `
  uniform float uTime;
  uniform float uSpeedX;
  uniform float uFrequencyX;
  uniform float uAmplitudeX;
  uniform float uMoveOffset;
  uniform float uHeadLimit;

  varying vec2 vUv;

  void main() {
    vUv = uv;

    vec3 pos = position;

    // Side-to-side body wave — same shape as the Unity script's X-axis pass,
    // but gated by distance from the head so the head stays nearly still
    // and the tail swings the most (this is the yDirScaling concept from
    // the first shader, done via headLimit as a simpler cutoff).
    float bodyFactor = pos.z; // assumes head near z=0, tail extends into -z or +z
    if (pos.z > uHeadLimit) {
      // Near/at the head — minimal, fixed-amplitude wobble only
      pos.x += sin((uMoveOffset + uTime * uSpeedX) * uFrequencyX) * uAmplitudeX * uHeadLimit;
    } else {
      // Along the body — amplitude scales with distance from head
      pos.x += sin((pos.z + uTime * uSpeedX + uMoveOffset) * uFrequencyX) * uAmplitudeX * pos.z;
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const fragmentShader = `
  uniform sampler2D uMap;
  uniform vec3 uColor;
  uniform bool uUseMap;
  varying vec2 vUv;

  void main() {
    if (uUseMap) {
      gl_FragColor = texture2D(uMap, vUv);
    } else {
      gl_FragColor = vec4(uColor, 1.0);
    }
  }
`

export function createFishSwimMaterial({ map = null } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uAmplitudeX: { value: 0.08 },  // was 0.08 — exaggerate hard for visibility
      uFrequencyX: { value: 1.0 },  // slower, easier to visually track
      uSpeedX: { value: 2.0 },
      uMoveOffset: { value: Math.random() * Math.PI * 2 },
      uHeadLimit: { value: 0.15 },
      uMap: { value: map },
      uUseMap: { value: !!map },
    },
  })
}