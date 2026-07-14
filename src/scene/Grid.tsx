// 建造网格可视化
import React from 'react';
import { Grid as DreiGrid } from '@react-three/drei';
import { useUIStore } from '../stores';

const Grid: React.FC = () => {
  const showGrid = useUIStore((s) => s.showGrid);

  if (!showGrid) return null;

  return (
    <>
      {/* 主网格 */}
      <DreiGrid
        args={[20, 20]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#E8D5B7"
        sectionSize={5}
        sectionThickness={1.5}
        sectionColor="#C4A882"
        fadeDistance={25}
        fadeStrength={1}
        position={[0, -0.01, 0]}
        infiniteGrid={false}
      />

      {/* 半透明地平面 — 接收阴影 */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        receiveShadow
      >
        <planeGeometry args={[22, 22]} />
        <shadowMaterial transparent opacity={0.25} />
      </mesh>
    </>
  );
};

export default Grid;
