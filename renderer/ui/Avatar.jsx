import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial } from '@react-three/drei';

function AnimatedSphere({ state }) {
  const sphereRef = useRef();

  useFrame(({ clock }) => {
    // Basic pulse animation
    const t = clock.getElapsedTime();
    if (sphereRef.current) {
      if (state === 'listening') {
        sphereRef.current.scale.setScalar(1 + Math.sin(t * 10) * 0.1);
      } else {
        sphereRef.current.scale.setScalar(1 + Math.sin(t * 2) * 0.05);
      }
    }
  });

  // Change color based on assistant state
  let color = '#007bff';
  if (state === 'listening') color = '#28a745';
  if (state === 'thinking') color = '#ffc107';

  return (
    <Sphere ref={sphereRef} args={[1, 32, 32]}>
      <MeshDistortMaterial color={color} attach="material" distort={0.5} speed={2} />
    </Sphere>
  );
}

export default function Avatar({ assistantState }) {
  return (
    <div style={{ width: '400px', height: '400px' }}>
      <Canvas>
        <ambientLight intensity={0.5} />
        <directionalLight position={[2, 2, 2]} intensity={1} />
        <AnimatedSphere state={assistantState} />
      </Canvas>
    </div>
  );
}
