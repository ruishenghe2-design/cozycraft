// 3D 草地场景 — 治愈风格
// 包含: 绿色草地、温暖光照、天空、装饰元素
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from '@react-three/drei';
import HouseModel from './HouseModel';
import { SUBJECTS } from '../config/subjects';
import { getHouseLevel } from '../config/subjects';

export interface PlacedHouse {
  id: string;
  subjectId: string;
  level: number;
  sessions: number;
  position: [number, number, number];
  placedAt: number;
}

interface GrassFieldProps {
  houses: PlacedHouse[];
  selectedHouseId: string | null;
  onSelectHouse: (id: string | null) => void;
  newHouseId: string | null;
}

// 装饰树组件
const DecorativeTree: React.FC<{ position: [number, number, number]; scale: number }> = ({ position, scale }) => (
  <group position={position} scale={scale}>
    {/* 树干 */}
    <mesh position={[0, 0.3, 0]} castShadow>
      <cylinderGeometry args={[0.06, 0.08, 0.6, 8]} />
      <meshToonMaterial color="#8B6914" />
    </mesh>
    {/* 树冠 */}
    <mesh position={[0, 0.75, 0]} castShadow>
      <coneGeometry args={[0.35, 0.8, 8, 3]} />
      <meshToonMaterial color="#6B9B4A" />
    </mesh>
    <mesh position={[0, 1.1, 0]} castShadow>
      <coneGeometry args={[0.25, 0.6, 8, 3]} />
      <meshToonMaterial color="#7BA05B" />
    </mesh>
  </group>
);

// 装饰花
const DecorativeFlower: React.FC<{ position: [number, number, number]; color: string }> = ({ position, color }) => (
  <group position={position}>
    <mesh position={[0, 0.1, 0]}>
      <cylinderGeometry args={[0.015, 0.015, 0.2, 6]} />
      <meshToonMaterial color="#5A8F3C" />
    </mesh>
    <mesh position={[0, 0.22, 0]}>
      <sphereGeometry args={[0.06, 8, 4]} />
      <meshToonMaterial color={color} />
    </mesh>
  </group>
);

const GrassField: React.FC<GrassFieldProps> = ({
  houses, selectedHouseId, onSelectHouse, newHouseId,
}) => {
  // 地面
  const groundTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#8FBC6B';
    ctx.fillRect(0, 0, 256, 256);
    // 随机小点模拟草
    for (let i = 0; i < 800; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.fillStyle = Math.random() > 0.5 ? '#7BA05B' : '#A8C5A0';
      ctx.fillRect(x, y, 2, 2);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  // 装饰物位置 (固定，避免每帧重新计算)
  const trees = useMemo(() => [
    { pos: [-8, 0, -6] as [number, number, number], s: 1.2 },
    { pos: [7, 0, -5] as [number, number, number], s: 0.9 },
    { pos: [-6, 0, 4] as [number, number, number], s: 1.0 },
    { pos: [8, 0, 3] as [number, number, number], s: 0.8 },
    { pos: [0, 0, -7] as [number, number, number], s: 0.7 },
  ], []);

  const flowers = useMemo(() => {
    const f: { pos: [number, number, number]; color: string }[] = [];
    for (let i = 0; i < 30; i++) {
      f.push({
        pos: [
          (Math.random() - 0.5) * 16,
          0,
          (Math.random() - 0.5) * 12,
        ],
        color: ['#F8B4C8', '#FDE68A', '#FFF', '#FF9A76', '#C3B1E1'][Math.floor(Math.random() * 5)],
      });
    }
    return f;
  }, []);

  return (
    <>
      {/* ===== 光照 ===== */}
      <ambientLight intensity={0.6} color="#FFECD2" />
      <directionalLight
        position={[10, 15, 5]}
        intensity={1.2}
        color="#FFF5E6"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={40}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />
      <hemisphereLight args={['#B8D4E3', '#7BA05B', 0.3]} />

      {/* ===== 雾 — 增加温馨氛围 ===== */}
      <fog attach="fog" args={['#FFECD2', 15, 35]} />

      {/* ===== 地面 ===== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshToonMaterial color="#8FBC6B" />
      </mesh>
      {/* 地面纹理叠加 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
        <planeGeometry args={[20, 16]} />
        <meshBasicMaterial map={groundTexture} transparent opacity={0.3} />
      </mesh>

      {/* ===== 小路 ===== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -3]}>
        <planeGeometry args={[1.5, 6]} />
        <meshToonMaterial color="#C4A882" />
      </mesh>

      {/* ===== 装饰树 ===== */}
      {trees.map((tree, i) => (
        <DecorativeTree key={`tree-${i}`} position={tree.pos} scale={tree.s} />
      ))}

      {/* ===== 花 ===== */}
      {flowers.map((flower, i) => (
        <DecorativeFlower key={`flower-${i}`} position={flower.pos} color={flower.color} />
      ))}

      {/* ===== 房子 ===== */}
      {houses.map((house) => {
        const subject = SUBJECTS.find((s) => s.id === house.subjectId);
        const level = getHouseLevel(house.sessions);
        return (
          <HouseModel
            key={house.id}
            level={level.level}
            subjectId={house.subjectId}
            subjectColor={subject?.houseColor ?? '#DEB887'}
            position={house.position}
            isNew={house.id === newHouseId}
            isSelected={house.id === selectedHouseId}
            onClick={() => onSelectHouse(house.id === selectedHouseId ? null : house.id)}
          />
        );
      })}

      {/* ===== 相机控制 ===== */}
      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={18}
        maxPolarAngle={Math.PI / 2.3}
        minPolarAngle={0.5}
        target={[0, 1, 0]}
        touches={{
          ONE: THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_PAN,
        }}
        mouseButtons={{
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN,
        }}
        autoRotate
        autoRotateSpeed={0.2}
      />
    </>
  );
};

export default GrassField;
