import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Loader } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { SceneContent } from './components/SceneContent';

const UIOverlay = () => (
  <div style={{ 
    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
    pointerEvents: 'none', zIndex: 10, display: 'flex', flexDirection: 'column', 
    alignItems: 'center', 
    paddingTop: '10px' // 4. 修改：更贴近顶端
  }}>
    {/* 标题：保持金色 */}
    <h1 style={{ 
      fontFamily: '"Times New Roman", serif', 
      color: '#ffcf48', 
      fontSize: 'clamp(2rem, 8vw, 3rem)', 
      margin: 0, 
      textAlign: 'center',
      textShadow: '0 0 15px rgba(255, 207, 72, 0.4)', 
      letterSpacing: '2px', 
      textTransform: 'uppercase'
    }}>
      Merry Christmas
    </h1>

    {/* 分隔线 */}
    <div style={{ width: '40px', height: '1px', background: '#ffcf48', margin: '5px 0', opacity: 0.5 }}></div>

    {/* 祝福语：5. 修改 - 全大写 + 茉莉绿 + 字体小一号 */}
    <p style={{
      fontFamily: 'sans-serif',
      color: '#a8e6cf', // 茉莉绿 (Jasmine Green)
      fontSize: '0.8rem', // 6. 修改：字体再小一号
      lineHeight: '1.6', 
      textAlign: 'center',
      maxWidth: '90%', 
      opacity: 1, 
      margin: 0, 
      textTransform: 'uppercase', // 全大写
      letterSpacing: '1px',
      textShadow: '0 0 5px rgba(168, 230, 207, 0.3)'
    }}>
      {/* ↓↓↓ 这里修改你的祝福语 ↓↓↓ */}
      TO ROSIE: MAY THE WORLD BE KIND,<br/>
      AND MAY LOVE GREET YOU DAILY.
      {/* ↑↑↑ 这里修改你的祝福语 ↑↑↑ */}
    </p>
  </div>
);

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000', overflow: 'hidden' }}>
      <UIOverlay />
      
      {/* 相机位置微调，确保构图完美 */}
      <Canvas camera={{ position: [0, 1, 16], fov: 45 }} dpr={[1, 2]}>
        <color attach="background" args={['#01140f']} />
        <fog attach="fog" args={['#01140f', 5, 30]} />
        
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>

        <EffectComposer>
          {/* 稍微增强一点光晕，配合彩灯 */}
          <Bloom luminanceThreshold={0.2} mipmapBlur intensity={1.5} radius={0.5} />
          <Noise opacity={0.05} />
          <Vignette darkness={1.1} offset={0.1} />
        </EffectComposer>
        
        <OrbitControls enablePan={false} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 1.8} />
      </Canvas>
      <Loader />
    </div>
  );
}