// 建筑渲染器 — 从 buildingStore 的 flat dictionary 渲染所有建筑组件
// 使用 instanced mesh 优化性能，相同类型的组件合批渲染
import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useBuildingStore } from '../stores';
import { getComponentDef } from '../config/components';
import { getGeometry } from './generators';
import { getColor } from '../utils/colors';
import { degToRad } from '../utils/grid';
import gsap from 'gsap';

const BuildingRenderer: React.FC = () => {
  const nodes = useBuildingStore((s) => s.nodes);
  const selectedNodeId = useBuildingStore((s) => s.selectedNodeId);

  // 按 componentType 分组渲染
  const nodeEntries = useMemo(() => Object.values(nodes), [nodes]);

  // 按类型分组
  const groups = useMemo(() => {
    const map = new Map<string, typeof nodeEntries>();
    for (const node of nodeEntries) {
      const list = map.get(node.componentType) || [];
      list.push(node);
      map.set(node.componentType, list);
    }
    return map;
  }, [nodeEntries]);

  return (
    <group>
      {Array.from(groups.entries()).map(([type, typeNodes]) => (
        <NodeGroup
          key={type}
          componentType={type}
          nodes={typeNodes}
          selectedNodeId={selectedNodeId}
        />
      ))}
    </group>
  );
};

// 每种类型的组件组 — 使用 instanced rendering
const NodeGroup: React.FC<{
  componentType: string;
  nodes: ReturnType<typeof useBuildingStore.getState>['nodes'][string][];
  selectedNodeId: string | null;
}> = ({ componentType, nodes, selectedNodeId }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const def = getComponentDef(componentType);

  const geometry = useMemo(() => {
    if (!def) return new THREE.BoxGeometry(1, 1, 1);
    return getGeometry(def.geometryPreset, def);
  }, [def]);

  const material = useMemo(() => {
    const color = def ? getColor(def.colorPreset) : '#FFF5E6';
    return new THREE.MeshToonMaterial({
      color,
      // Toon material 适合治愈风格
    });
  }, [def]);

  // 更新每个 instance 的变换矩阵
  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();

    nodes.forEach((node, i) => {
      dummy.position.set(node.position[0], node.position[1], node.position[2]);
      dummy.rotation.set(0, degToRad(node.rotation), 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [nodes]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, nodes.length]}
      castShadow
      receiveShadow
    >
      {/* 选中高亮通过单独的 overlay mesh 实现 */}
    </instancedMesh>
  );
};

// 单个建筑组件的动画包装器 (用于需要独立动画的组件)
export const AnimatedBuildingMesh: React.FC<{
  node: ReturnType<typeof useBuildingStore.getState>['nodes'][string];
  isSelected: boolean;
  onClick: () => void;
}> = ({ node, isSelected, onClick }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const def = getComponentDef(node.componentType);

  const geometry = useMemo(() => {
    if (!def) return new THREE.BoxGeometry(1, 1, 1);
    return getGeometry(def.geometryPreset, def);
  }, [def]);

  const color = def ? getColor(def.colorPreset) : '#FFF5E6';

  // 放置时弹入动画
  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.scale.set(0, 0, 0);
      gsap.to(meshRef.current.scale, {
        x: 1, y: 1, z: 1,
        duration: 0.4,
        ease: 'back.out(1.7)',
      });
    }
  }, []);

  // 选中时浮动动画
  useEffect(() => {
    if (!meshRef.current) return;
    if (isSelected) {
      gsap.to(meshRef.current.position, {
        y: node.position[1] + 0.1,
        duration: 2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      });
    } else {
      gsap.killTweensOf(meshRef.current.position);
      meshRef.current.position.y = node.position[1];
    }
  }, [isSelected, node.position]);

  return (
    <mesh
      ref={meshRef}
      position={[node.position[0], node.position[1], node.position[2]]}
      rotation={[0, degToRad(node.rotation), 0]}
      castShadow
      receiveShadow
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <primitive object={geometry} />
      <meshToonMaterial color={color} />
      {isSelected && (
        <mesh>
          <boxGeometry args={[1.05, 1.05, 1.05]} />
          <meshBasicMaterial
            color="#FFD700"
            wireframe
            transparent
            opacity={0.3}
          />
        </mesh>
      )}
    </mesh>
  );
};

export default BuildingRenderer;
