import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

// The glowing central orb
function GlowingOrb() {
  const meshRef = useRef()
  const lightRef = useRef()

  useFrame((state) => {
    // Make the light pulse smoothly
    if (lightRef.current) {
      lightRef.current.intensity = 1.5 + Math.sin(state.clock.elapsedTime * 2) * 0.5
    }
  })

  return (
    <group>
      {/* The actual glowing sphere */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1.5}>
        <mesh ref={meshRef} scale={1.2}>
          <sphereGeometry args={[1, 64, 64]} />
          <MeshDistortMaterial
            color="#ffa31a" // saffron-500
            emissive="#ff8c00" // saffron-600
            emissiveIntensity={2}
            roughness={0.1}
            metalness={0.8}
            distort={0.3}
            speed={3}
            transparent
            opacity={0.9}
          />
        </mesh>
        
        {/* Inner bright core */}
        <mesh scale={0.5}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color="#fff7ed" transparent opacity={0.9} />
        </mesh>
      </Float>

      {/* Dynamic lighting that casts warm glow */}
      <pointLight 
        ref={lightRef} 
        color="#ffc966" 
        intensity={2} 
        distance={10} 
        decay={2} 
        position={[0, 0, 1]} 
      />
    </group>
  )
}

// Golden rising sparkles (like embers from aarti)
function Embers() {
  return (
    <Sparkles
      count={80}
      scale={6}
      size={4}
      speed={0.8}
      color="#ffc966"
      opacity={0.8}
    />
  )
}

export default function DivineLight() {
  // Create a dark, atmospheric background
  const bgColor = useMemo(() => new THREE.Color('#1a0a00'), [])

  return (
    <div className="absolute inset-0 z-0 -top-10">
      <Canvas
        camera={{ position: [0, 0, 4], fov: 45 }}
        gl={{ antialias: true, alpha: false }}
        style={{ background: 'linear-gradient(to bottom, #2b0000, #1a0a00)' }} // Maroon to dark brown
      >
        <color attach="background" args={[bgColor]} />
        <ambientLight intensity={0.2} color="#fff7ed" />
        <GlowingOrb />
        <Embers />
      </Canvas>
    </div>
  )
}