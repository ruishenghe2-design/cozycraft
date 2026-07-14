// 相机控制器 — 支持移动端手势操作
import React, { useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useUIStore } from '../stores';
import { CAMERA_DEFAULT } from '../config/constants';
import * as THREE from 'three';

const Camera: React.FC = () => {
  const controlsRef = useRef<any>(null);
  const cameraOrbitEnabled = useUIStore((s) => s.cameraOrbitEnabled);

  return (
    <OrbitControls
      ref={controlsRef}
      // 基础设置
      enableDamping={true}
      dampingFactor={0.08}
      minDistance={CAMERA_DEFAULT.minDistance}
      maxDistance={CAMERA_DEFAULT.maxDistance}
      maxPolarAngle={CAMERA_DEFAULT.maxPolarAngle}
      minPolarAngle={CAMERA_DEFAULT.minPolarAngle}
      target={[0, 2, 0]}
      // 限制垂直旋转，不能钻到地下
      // 移动端触摸手势
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      // 鼠标按钮映射
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }}
      // 自动旋转（放置时禁用）
      autoRotate={cameraOrbitEnabled}
      autoRotateSpeed={CAMERA_DEFAULT.autoRotateSpeed}
      // 放置模式下禁用旋转
      enabled={cameraOrbitEnabled}
    />
  );
};

export default Camera;
