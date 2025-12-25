import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const FoliageParticles = ({ count = 4000 }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const [pos, rnd] = useMemo(() => {
    const p = new Float32Array(count * 3);
    const r = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const h = Math.random() * 5;
      const angle = Math.random() * Math.PI * 2;
      const rad = (5 - h) * 0.4;
      p[i * 3] = Math.cos(angle) * rad;
      p[i * 3 + 1] = h - 2.5;
      p[i * 3 + 2] = Math.sin(angle) * rad;
      r[i * 3] = Math.random();
      r[i * 3 + 1] = Math.random();
      r[i * 3 + 2] = Math.random();
    }
    return [p, r];
  }, [count]);

  useFrame((state) => {
    if (materialRef.current) materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <points>
      <bufferGeometry>
        {/* 修复：使用显式的 args 传递数据 */}
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
        <bufferAttribute attach="attributes-aRandom" args={[rnd, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        transparent
        depthWrite={false}
        uniforms={{ uTime: { value: 0 } }}
        vertexShader={`
          uniform float uTime;
          attribute vec3 aRandom;
          varying vec3 vColor;
          void main() {
            vec3 p = position;
            p += normal * sin(uTime * 2.0 + aRandom.y * 10.0) * 0.02;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = (3.0 * aRandom.z + 2.0) * (15.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
            vColor = mix(vec3(0.01, 0.2, 0.1), vec3(0.1, 0.4, 0.2), aRandom.x);
          }
        `}
        fragmentShader={`
          varying vec3 vColor;
          void main() {
            if (distance(gl_PointCoord, vec2(0.5)) > 0.5) discard;
            gl_FragColor = vec4(vColor, 1.0);
          }
        `}
      />
    </points>
  );
};