// 主 3D 场景 — R3F Canvas 根组件
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Lighting from './Lighting';
import Camera from './Camera';
import Grid from './Grid';
import Environment from './Environment';
import BuildingRenderer from './BuildingRenderer';
import GhostPreview from './GhostPreview';

const Experience: React.FC = () => {
  return (
    <Canvas
      camera={{
        position: [12, 10, 12],
        fov: 45,
        near: 0.1,
        far: 100,
      }}
      shadows="soft"
      dpr={[1, 2]} // 移动端 1x，高分屏 2x
      gl={{
        antialias: true,
        toneMapping: 1, // ACESFilmicToneMapping
        outputColorSpace: 'srgb',
      }}
      style={{
        width: '100%',
        height: '100%',
        touchAction: 'none', // 防止移动端手势冲突
      }}
    >
      <Suspense fallback={null}>
        <Environment />
        <Lighting />
        <Camera />
        <Grid />
        <BuildingRenderer />
        <GhostPreview />
      </Suspense>
    </Canvas>
  );
};

export default Experience;
