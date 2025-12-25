import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

// 1. 定义爱心形状路径
const heartShape = new THREE.Shape();
heartShape.moveTo(0, 0);
heartShape.bezierCurveTo(0, -0.3, -0.6, -0.3, -0.6, 0);
heartShape.bezierCurveTo(-0.6, 0.4, 0, 0.7, 0, 1);
heartShape.bezierCurveTo(0, 0.7, 0.6, 0.4, 0.6, 0);
heartShape.bezierCurveTo(0.6, -0.3, 0, -0.3, 0, 0);

// 1. 漫天大雪 (保持不变)
const GlobalSnow = () => {
  const count = 300;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = new THREE.Object3D();
  const particles = useMemo(() => Array.from({ length: count }, () => ({
    pos: new THREE.Vector3((Math.random() - 0.5) * 20, Math.random() * 20 - 5, (Math.random() - 0.5) * 20),
    speed: Math.random() * 0.05 + 0.02,
    scale: Math.random() * 0.05 + 0.03
  })), []);

  useFrame(() => {
    if (!meshRef.current) return;
    particles.forEach((p, i) => {
      p.pos.y -= p.speed;
      if (p.pos.y < -5) p.pos.y = 15;
      dummy.position.copy(p.pos);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color="#fff" transparent opacity={0.8} />
    </instancedMesh>
  );
};

// 2. 灵动的红色飘带 (修改：变细，更顺滑)
const SpiralRibbon = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const points = useMemo(() => {
    const p = [];
    for (let i = 0; i <= 200; i++) { // 增加采样点，让曲线极度丝滑
      const t = i / 200;
      const angle = t * Math.PI * 10; // 绕5圈，更灵动
      const radius = 2.6 * (1 - t) + 0.1; 
      const y = t * 5.8 - 2.8; 
      p.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    }
    return new THREE.CatmullRomCurve3(p);
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      // 让飘带颜色随时间有轻微的呼吸感
      (meshRef.current.material as THREE.ShaderMaterial).uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh ref={meshRef}>
      {/* 半径改成了 0.015，极细灵动 */}
      <tubeGeometry args={[points, 256, 0.015, 8, false]} />
      <shaderMaterial
        transparent
        uniforms={{ uTime: { value: 0 } }}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 vUv;
          uniform float uTime;
          void main() {
            // vUv.y 是沿着管道横向的坐标 (0到1)
            // 计算距离中心的距离，实现中心红、边缘白的渐变
            float distToCenter = abs(vUv.y - 0.5) * 2.0; 
            
            vec3 red = vec3(0.84, 0.19, 0.19); // 圣诞红
            vec3 white = vec3(1.0, 1.0, 1.0);  // 边缘白
            
            // 渐变逻辑：中心(0.0)是红色，边缘(1.0)是白色
            vec3 color = mix(red, white, pow(distToCenter, 2.0));
            
            // 增加一点流动的光效
            float flow = sin(vUv.x * 50.0 - uTime * 5.0) * 0.1;
            
            gl_FragColor = vec4(color + flow, 1.0);
          }
        `}
      />
    </mesh>
  );
};

// 3. 单个独立漂浮的礼物盒 (新组件：实现不规律漂浮)
const SingleGift = ({ index, total }: { index: number; total: number }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // 随机生成每个盒子的漂浮参数，互不干扰
  const randomOffset = useMemo(() => Math.random() * 100, []);
  const floatSpeed = useMemo(() => Math.random() * 0.5 + 1.5, []); // 速度不同
  
  // 基础位置计算
  const angle = (index / total) * Math.PI * 2;
  const radius = 2.0; 
  const baseX = Math.cos(angle) * radius;
  const baseZ = Math.sin(angle) * radius;

  useFrame((state) => {
    if (groupRef.current) {
      // 2. 修改：不规律小幅度上下漂浮
      const floatY = Math.sin(state.clock.elapsedTime * floatSpeed + randomOffset) * 0.15;
      groupRef.current.position.y = floatY;
    }
  });

  return (
    <group position={[baseX, -2.4, baseZ]} rotation={[0, -angle, 0]}>
      <group ref={groupRef}> {/* 漂浮层 */}
        <mesh castShadow>
          <boxGeometry args={[0.45, 0.45, 0.45]} />
          <meshStandardMaterial color={index % 2 === 0 ? "#d63031" : "#0984e3"} metalness={0.5} />
        </mesh>
        {/* 蝴蝶结 */}
        <mesh position={[0, 0, 0]} scale={[1.05, 1.05, 0.3]}>
          <boxGeometry args={[0.45, 0.45, 0.45]} />
          <meshStandardMaterial color="#ffcf48" emissive="#ffcf48" emissiveIntensity={0.2} />
        </mesh>
        <mesh position={[0, 0, 0]} scale={[0.3, 1.05, 1.05]}>
          <boxGeometry args={[0.45, 0.45, 0.45]} />
          <meshStandardMaterial color="#ffcf48" emissive="#ffcf48" emissiveIntensity={0.2} />
        </mesh>
      </group>
    </group>
  );
};

// 4. 多彩树灯 (修改：增加红、黄、白光点)
const TreeLights = () => {
  const count = 200; // 增加光点数量
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  const data = useMemo(() => {
    return Array.from({ length: count }, () => {
      const h = Math.random() * 5;
      const angle = Math.random() * Math.PI * 2;
      const r = (5 - h) * 0.4 + Math.random() * 0.2;
      
      // 3. 修改：随机分配颜色类型
      const colorType = Math.random();
      let hex;
      if (colorType > 0.6) hex = "#ffffff"; // 白 (40%)
      else if (colorType > 0.3) hex = "#ff3f34"; // 红 (30%)
      else hex = "#ffd32a"; // 黄 (30%)

      return { 
        pos: new THREE.Vector3(Math.cos(angle) * r, h - 2.5, Math.sin(angle) * r),
        scale: Math.random() * 0.04 + 0.02,
        color: hex
      };
    });
  }, []);

  useFrame(() => {
    if (meshRef.current) {
      // 第一次渲染时设置颜色和位置
      // 这里为了防止每帧计算，其实可以放在useEffect，但放在这里配合needsUpdate也没问题
      data.forEach((d, i) => {
        dummy.position.copy(d.pos);
        dummy.scale.setScalar(d.scale);
        dummy.updateMatrix();
        meshRef.current!.setMatrixAt(i, dummy.matrix);
        
        // 设置颜色
        color.set(d.color);
        meshRef.current!.setColorAt(i, color);
      });
      meshRef.current.instanceMatrix.needsUpdate = true;
      if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 0]} />
      {/* 开启 vertexColors 以支持每个实例不同颜色 */}
      <meshStandardMaterial 
        emissive="#fff" 
        emissiveIntensity={0.5} 
        toneMapped={false} 
        vertexColors 
      />
    </instancedMesh>
  );
};

export const TreeDecorations = () => {
  const giftGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (giftGroupRef.current) {
      // 礼物整体旋转速度
      giftGroupRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <>
      <GlobalSnow />
      <SpiralRibbon />
      
      {/* 顶部五角星 */}
      <Float speed={3} floatIntensity={0.8} rotationIntensity={0.4}>
        <group position={[0, 3.2, 0]} rotation={[Math.PI, 0, 0]} scale={0.5}> 
            {/* 爱心 Mesh */}
            <mesh>
                <extrudeGeometry args={[heartShape, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1 }]} />
                {/* 优化后的粉色半透明材质 */}
                <meshPhysicalMaterial 
                    color="#ffb6c1"          // 基础颜色改为粉色
                    emissive="#ffb6c1"       // 发光也改为粉色
                    emissiveIntensity={0.8}  // 大幅降低亮度，不再刺眼
                    transparent={true}       // 开启透明
                    opacity={0.7}            // 透明度设置（0.7比较适中，可以看到树后的雪花）
                    roughness={0.1}          // 表面光滑度
                    metalness={0.2}          // 金属感降低
                    transmission={0.5}       // 增加透光感，像果冻一样
                    thickness={0.5}          // 物理厚度感
                />
            </mesh>
        </group>
        {/* 将星星碎光也改成粉色，配合爱心氛围 */}
        <Sparkles position={[0, 3.2, 0]} count={25} scale={2} size={4} color="#ffb6c1" />
      </Float>

      {/* 多彩树灯 */}
      <TreeLights />

      {/* 底部礼物圈 - 整体旋转 */}
      <group ref={giftGroupRef}>
        {Array.from({ length: 8 }).map((_, i) => (
          <SingleGift key={i} index={i} total={8} />
        ))}
      </group>
    </>
  );
};