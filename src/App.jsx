import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import Scene from './components/Scene'
import IntroOverlay from './components/IntroOverlay'
import './App.css'

function App() {
  const [showIntro, setShowIntro] = useState(true)

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <Canvas shadows camera={{ position: [3, 1, 3], fov: 65 }}>
        <color attach="background" args={['#003b55']} />
        <fogExp2 attach="fog" args={['#003b55', 0.035]} />
        <ambientLight intensity={0.25} />
        <directionalLight
          position={[0, 20, 10]}
          intensity={2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={50}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
        />
        <Physics gravity={[0, 0, 0]}>
          <Scene />
        </Physics>
        <OrbitControls />
      </Canvas>

      {showIntro && <IntroOverlay onDismiss={() => setShowIntro(false)} />}
    </div>
  )
}

export default App