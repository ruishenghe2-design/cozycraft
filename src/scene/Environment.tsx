// 环境 — 天空、地面、雾
import React from 'react';

const Environment: React.FC = () => {
  return (
    <>
      {/* 暖色雾 — 增加景深感 */}
      <fog attach="fog" args={['#FFECD2', 20, 45]} />

      {/* 背景色 */}
      <color attach="background" args={['#FFECD2']} />

      {/* 装饰性地面（网格下面的实体地面） */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.05, 0]}
        receiveShadow
      >
        <planeGeometry args={[30, 30]} />
        <meshToonMaterial color="#D4C5A9" />
      </mesh>
    </>
  );
};

export default Environment;
