// 3D 房子模型 — 程序化几何体
// 后期替换为 GLTF 模型时只需改这个文件
import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface HouseModelProps {
  level: number;           // 1-5 等级
  subjectId: string;       // 学科 ID (影响颜色)
  subjectColor: string;    // 主题色
  position: [number, number, number];
  isNew?: boolean;         // 新放置时播放动画
  onClick?: () => void;
  isSelected?: boolean;
}

const HouseModel: React.FC<HouseModelProps> = ({
  level, subjectColor, position, isNew, onClick, isSelected,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  // 等级缩放
  const scale = 0.4 + level * 0.15;

  // 新房子弹入动画
  useEffect(() => {
    if (isNew && groupRef.current) {
      groupRef.current.scale.set(0, 0, 0);
      const start = Date.now();
      const anim = () => {
        const elapsed = Date.now() - start;
        const t = Math.min(elapsed / 600, 1);
        // elastic out
        const val = 1 - Math.pow(1 - t, 3);
        const bounce = 1 + Math.sin(t * Math.PI * 2) * (1 - t) * 0.3;
        const s = val * bounce * scale;
        if (groupRef.current) {
          groupRef.current.scale.setScalar(s);
        }
        if (t < 1) requestAnimationFrame(anim);
      };
      requestAnimationFrame(anim);
    }
  }, [isNew, scale]);

  // 微微浮动
  useFrame((_, delta) => {
    if (groupRef.current && !isNew) {
      groupRef.current.position.y = position[1] + Math.sin(Date.now() * 0.001) * 0.05;
    }
  });

  const bodyColor = useMemo(() => new THREE.Color(subjectColor), [subjectColor]);
  const roofColor = useMemo(() => {
    const c = new THREE.Color(subjectColor);
    // 屋顶比墙壁深 30%
    c.r *= 0.6; c.g *= 0.6; c.b *= 0.6;
    return c;
  }, [subjectColor]);
  const doorColor = useMemo(() => new THREE.Color('#8B5A2B'), []);

  // 几何体尺寸
  const w = 1.2;    // 宽
  const h = 1.0;    // 墙高
  const d = 1.0;    // 深

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      scale={isNew ? 0 : scale}
    >
      {/* ===== 墙壁 ===== */}
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshToonMaterial color={bodyColor} />
      </mesh>

      {/* ===== 屋顶 ===== */}
      <mesh position={[0, h + 0.35, 0]} castShadow>
        <coneGeometry args={[w * 0.85, 0.7, 4]} />
        <meshToonMaterial color={roofColor} />
      </mesh>
      {/* 屋顶旋转 45 度让棱角对齐 */}
      <mesh position={[0, h + 0.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[w * 0.82, 0.68, 4]} />
        <meshToonMaterial color={roofColor} />
      </mesh>

      {/* ===== 门 ===== */}
      <group position={[0, 0.35, d / 2 + 0.01]}>
        {/* 门框 */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[0.25, 0.5, 0.04]} />
          <meshToonMaterial color={doorColor} />
        </mesh>
        {/* 门把手 */}
        <mesh position={[0.08, 0.05, 0.03]}>
          <sphereGeometry args={[0.03, 8, 6]} />
          <meshToonMaterial color="#D4A853" />
        </mesh>
      </group>

      {/* ===== 窗户 ===== */}
      {[-0.3, 0.3].map((x) => (
        <group key={x} position={[x, 0.6, d / 2 + 0.01]}>
          {/* 窗框 */}
          <mesh>
            <boxGeometry args={[0.2, 0.25, 0.03]} />
            <meshToonMaterial color="#FFF5E6" />
          </mesh>
          {/* 玻璃 */}
          <mesh position={[0, 0, 0.015]}>
            <planeGeometry args={[0.14, 0.19]} />
            <meshBasicMaterial color="#B8D4E3" transparent opacity={0.5} />
          </mesh>
        </group>
      ))}

      {/* ===== 烟囱 (等级2+) ===== */}
      {level >= 2 && (
        <mesh position={[w * 0.3, h + 0.5, -d * 0.2]} castShadow>
          <boxGeometry args={[0.15, 0.5, 0.15]} />
          <meshToonMaterial color="#B85C3A" />
        </mesh>
      )}

      {/* ===== 围栏 (等级3+) ===== */}
      {level >= 3 && (
        <group>
          {[-w / 2 - 0.2, w / 2 + 0.2].map((fx) =>
            [-d / 2 - 0.15, d / 2 + 0.15].map((fz) => (
              <mesh key={`${fx}-${fz}`} position={[fx, 0.15, fz]} castShadow>
                <cylinderGeometry args={[0.03, 0.04, 0.35, 6]} />
                <meshToonMaterial color="#DEB887" />
              </mesh>
            ))
          )}
        </group>
      )}

      {/* ===== 小花园 (等级4+) ===== */}
      {level >= 4 && (
        <group>
          {[-0.6, 0, 0.6].map((gx, i) => (
            <mesh key={`garden-${i}`} position={[gx, 0.05, -d / 2 - 0.3]}>
              <sphereGeometry args={[0.12, 8, 4]} />
              <meshToonMaterial color={['#A8C5A0', '#7BA05B', '#F8B4C8'][i]} />
            </mesh>
          ))}
        </group>
      )}

      {/* ===== 塔楼 (等级5) ===== */}
      {level >= 5 && (
        <group position={[w / 2 + 0.2, 0, 0]}>
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.25, 1.2, 8]} />
            <meshToonMaterial color={bodyColor} />
          </mesh>
          <mesh position={[0, 1.25, 0]} castShadow>
            <coneGeometry args={[0.3, 0.4, 8]} />
            <meshToonMaterial color={roofColor} />
          </mesh>
        </group>
      )}

      {/* ===== 选中高亮 ===== */}
      {isSelected && (
        <mesh position={[0, h + 0.6, 0]}>
          <ringGeometry args={[w * 0.7, w * 0.75, 32]} />
          <meshBasicMaterial color="#FFD700" side={THREE.DoubleSide} transparent opacity={0.6} />
        </mesh>
      )}
    </group>
  );
};

export default HouseModel;
