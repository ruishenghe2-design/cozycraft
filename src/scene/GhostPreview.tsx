// 放置预览 — 半透明模型跟随指针
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useBuildingStore, useUIStore } from '../stores';
import { getComponentDef } from '../config/components';
import { getGeometry } from './generators';
import { degToRad } from '../utils/grid';

const GhostPreview: React.FC = () => {
  const ghostPlacement = useBuildingStore((s) => s.ghostPlacement);
  const placementValid = useBuildingStore((s) => s.placementValid);
  const showGhostPreview = useUIStore((s) => s.showGhostPreview);

  const def = ghostPlacement
    ? getComponentDef(ghostPlacement.componentType)
    : null;

  const geometry = useMemo(() => {
    if (!def) return null;
    return getGeometry(def.geometryPreset, def);
  }, [def]);

  if (!ghostPlacement || !def || !geometry || !showGhostPreview) {
    return null;
  }

  const validColor = new THREE.Color('#88FF88');
  const invalidColor = new THREE.Color('#FF6B6B');
  const color = placementValid ? validColor : invalidColor;
  const opacity = placementValid ? 0.5 : 0.4;

  return (
    <group>
      {/* 半透明预览模型 */}
      <mesh
        position={[
          ghostPlacement.position[0],
          ghostPlacement.position[1] + 0.01,  // 微微偏移避免 z-fighting
          ghostPlacement.position[2],
        ]}
        rotation={[0, degToRad(ghostPlacement.rotation), 0]}
      >
        <primitive object={geometry} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity}
          depthWrite={false}
        />
      </mesh>

      {/* 底部光环 */}
      <mesh
        position={[
          ghostPlacement.position[0],
          0.02,
          ghostPlacement.position[2],
        ]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.3, 0.45, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity * 0.8}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* 脉冲圆环动画效果 */}
      <mesh
        position={[
          ghostPlacement.position[0],
          0.03,
          ghostPlacement.position[2],
        ]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.35, 0.5, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity * 0.3}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

export default GhostPreview;
