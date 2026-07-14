// 温馨治愈风格光照系统
import React from 'react';

const Lighting: React.FC = () => {
  return (
    <>
      {/* 主方向光 — 模拟温暖阳光 */}
      <directionalLight
        position={[15, 20, 10]}
        intensity={1.8}
        color="#FFF5E6"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-bias={-0.0001}
      />

      {/* 环境光 — 柔和的全局照明 */}
      <ambientLight intensity={0.5} color="#FFECD2" />

      {/* 半球光 — 天空和地面颜色混合 */}
      <hemisphereLight
        args={['#FFDAB9', '#C4A882', 0.4]}
      />

      {/* 柔和的点光源 — 额外的温暖感 */}
      <pointLight
        position={[0, 8, 0]}
        intensity={0.3}
        color="#FFEEDD"
        distance={30}
      />
    </>
  );
};

export default Lighting;
