import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FoliageParticles } from './FoliageParticles';
import { TreeDecorations } from './TreeDecorations';

export const SceneContent = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 5, 5]} intensity={2} color="#ffcf48" />
      <FoliageParticles count={4500} />
      <TreeDecorations />
    </group>
  );
};