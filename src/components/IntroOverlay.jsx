import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import FishPreview from './FishPreview'
import './IntroOverlay.css'

const RULES = [
  { n: '01', name: 'Separation', desc: 'Steer away from crowded neighbors' },
  { n: '02', name: 'Alignment', desc: 'Match the heading of nearby fish' },
  { n: '03', name: 'Cohesion', desc: 'Drift toward the local group center' },
  { n: '04', name: 'Wander', desc: 'Persistent per-fish randomness' },
  { n: '05', name: 'Field of view', desc: 'Ignore what\u2019s behind, 270\u00b0 cone' },
  { n: '06', name: 'Evasion', desc: 'Fibonacci ray search around obstacles' },
  { n: '07', name: 'Boundary', desc: 'Hard clamp at the tank walls' },
]

export default function IntroOverlay({ onDismiss }) {
  const x = useMotionValue(0)
  const opacity = useTransform(x, [0, 400], [1, 0])

  function handleDragEnd(_, info) {
    if (info.offset.x > 160) {
      animate(x, window.innerWidth, { duration: 0.45, ease: [0.32, 0, 0.67, 0] })
      setTimeout(onDismiss, 420)
    } else {
      animate(x, 0, { type: 'spring', stiffness: 300, damping: 30 })
    }
  }

  return (
    <motion.div
      className="intro-overlay"
      style={{ x, opacity }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={{ left: 0, right: 1 }}
      onDragEnd={handleDragEnd}
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="intro-panel">
        <div className="intro-text">
          <span className="intro-eyebrow">Fish Boid Simulation \u2014 R3F / Rapier</span>
          <h1 className="intro-title">Seven rules.<br />One school.</h1>
          <p className="intro-lede">
            Twenty individuals, each running the same small set of steering
            rules against its own local neighborhood \u2014 no leader, no script.
            The school is what falls out of the math.
          </p>

          <ol className="rule-list">
            {RULES.map((r) => (
              <li key={r.n} className="rule-item">
                <span className="rule-index">{r.n}</span>
                <span className="rule-name">{r.name}</span>
                <span className="rule-desc">{r.desc}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="porthole-wrap">
          <div className="porthole">
            <div className="porthole-glass">
              <FishPreview />
            </div>
            <div className="porthole-ring" />
          </div>
          <span className="porthole-caption">drag to inspect</span>
        </div>
      </div>

      <div className="hatch-handle">
        <div className="hatch-grip" />
        <span>drag right to dive in</span>
      </div>
    </motion.div>
  )
}