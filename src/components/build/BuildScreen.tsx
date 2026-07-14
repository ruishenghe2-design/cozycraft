// 建造主屏 — 3D 场景 + 底部组件面板
import React, { useCallback, useState, useMemo } from 'react';
import { useBuildingStore, useUIStore, useResourceStore, useTimerStore } from '../../stores';
import { COMPONENT_CATALOG, isComponentUnlocked, getComponentDef } from '../../config/components';
import type { BuildingPlacementAttempt, ComponentCategory } from '../../types';

const CATEGORIES: { id: ComponentCategory | 'all'; label: string; icon: string }[] = [
  { id: 'all', label: '全部', icon: '🏠' },
  { id: 'structural', label: '结构', icon: '🧱' },
  { id: 'opening', label: '门窗', icon: '🚪' },
  { id: 'furniture', label: '家具', icon: '🪑' },
  { id: 'decoration', label: '装饰', icon: '🖼️' },
  { id: 'plant', label: '植物', icon: '🌿' },
];

const RESOURCE_ICONS: Record<string, string> = {
  coins: '🪙', gems: '💎', wood: '🪵', stone: '🪨', flowerPetals: '🌸',
};

const BuildScreen: React.FC = () => {
  const addNode = useBuildingStore((s) => s.addNode);
  const removeNode = useBuildingStore((s) => s.removeNode);
  const undo = useBuildingStore((s) => s.undo);
  const redo = useBuildingStore((s) => s.redo);
  const selectedNodeId = useBuildingStore((s) => s.selectedNodeId);

  const buildMode = useUIStore((s) => s.buildMode);
  const setBuildMode = useUIStore((s) => s.setBuildMode);
  const selectedComponentType = useUIStore((s) => s.selectedComponentType);
  const selectComponentType = useUIStore((s) => s.selectComponentType);

  const canAfford = useResourceStore((s) => s.canAfford);
  const spendResources = useResourceStore((s) => s.spendResources);
  const completedSessions = useTimerStore((s) => s.completedSessions);

  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory | 'all'>('all');

  const filteredComponents = useMemo(() => {
    return Object.values(COMPONENT_CATALOG).filter((def) => {
      if (selectedCategory !== 'all' && def.category !== selectedCategory) return false;
      return true;
    });
  }, [selectedCategory]);

  const handlePlaceAt = useCallback(
    (x: number, z: number) => {
      if (!selectedComponentType || buildMode !== 'build') return;
      const def = getComponentDef(selectedComponentType);
      if (!def) return;
      if (!isComponentUnlocked(selectedComponentType, completedSessions)) return;

      // 简单检查：在网格中心区域放置
      const gridX = Math.round(x);
      const gridZ = Math.round(z);
      const pos: [number, number, number] = [gridX, 0, gridZ];

      const placement: BuildingPlacementAttempt = {
        componentType: selectedComponentType,
        position: pos,
        rotation: 0,
      };

      const node = addNode(placement);
      if (node) {
        spendResources(def.cost);
        if (navigator.vibrate) navigator.vibrate(50);
      }
    },
    [selectedComponentType, buildMode, addNode, canAfford, spendResources, completedSessions]
  );

  const placedCount = Object.keys(useBuildingStore((s) => s.nodes)).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* 3D 场景区域 */}
      <div style={{
        flex: 1, position: 'relative', background: '#FFECD2',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden',
      }}>
        {/* 简易 3D 视图 — 用 CSS 3D 代替 Three.js (暂时) */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem', animation: 'bounce 1s infinite' } as React.CSSProperties}>
            {selectedComponentType ? '🏗️' : '🏠'}
          </div>
          <div style={{ color: '#8B7355', fontSize: '1.1rem', fontWeight: 'bold' }}>
            {selectedComponentType
              ? `点击场景放置 ${getComponentDef(selectedComponentType)?.type ?? ''}`
              : '选择下方组件开始建造'
            }
          </div>
          <div style={{ color: '#8B7355', opacity: 0.6, fontSize: '0.85rem', marginTop: '0.5rem' }}>
            已放置: {placedCount} 个组件
          </div>
          <div style={{ marginTop: '1rem' }}>
            {/* 模拟网格点击区 */}
            <button
              onClick={() => handlePlaceAt(0, 0)}
              style={{
                padding: '1rem 2rem', borderRadius: '1rem', border: '2px dashed #C4A882',
                background: 'rgba(255,255,255,0.5)', color: '#8B7355', cursor: 'pointer',
                fontSize: '0.9rem',
              }}
            >
              📍 点击放置 (0, 0)
            </button>
          </div>
        </div>

        {/* 模式切换 */}
        <div style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {(['build', 'inspect', 'demolish'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setBuildMode(mode)}
              style={{
                padding: '0.35rem 0.75rem', borderRadius: '0.5rem', border: 'none',
                background: buildMode === mode ? '#FFDAB9' : 'rgba(255,255,255,0.7)',
                color: '#8B7355', fontSize: '0.75rem', cursor: 'pointer', fontWeight: buildMode === mode ? 'bold' : 'normal',
              }}
            >
              {mode === 'build' ? '🏗️ 建造' : mode === 'inspect' ? '🔍 查看' : '💣 拆除'}
            </button>
          ))}
        </div>

        {/* 撤销按钮 */}
        <div style={{ position: 'absolute', top: '0.5rem', left: '0.5rem', display: 'flex', gap: '0.25rem' }}>
          <button onClick={undo} style={{
            padding: '0.35rem 0.6rem', borderRadius: '0.5rem', border: 'none',
            background: 'rgba(255,255,255,0.7)', color: '#8B7355', fontSize: '0.85rem', cursor: 'pointer',
          }}>↩</button>
          <button onClick={redo} style={{
            padding: '0.35rem 0.6rem', borderRadius: '0.5rem', border: 'none',
            background: 'rgba(255,255,255,0.7)', color: '#8B7355', fontSize: '0.85rem', cursor: 'pointer',
          }}>↪</button>
        </div>
      </div>

      {/* 底部组件面板 */}
      <div style={{
        background: 'rgba(255,255,255,0.95)',
        borderTop: '1px solid rgba(255,218,185,0.3)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.5rem)',
      }}>
        {/* 分类标签 */}
        <div style={{
          display: 'flex', gap: '0.25rem', padding: '0.5rem 0.75rem',
          overflowX: 'auto', whiteSpace: 'nowrap',
        }}>
          {CATEGORIES.map(({ id, label, icon }) => (
            <button
              key={id}
              onClick={() => setSelectedCategory(id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.25rem',
                padding: '0.35rem 0.75rem', borderRadius: '1rem', border: 'none',
                background: selectedCategory === id ? '#FFDAB9' : '#FFF5E6',
                color: '#8B7355', fontSize: '0.8rem', fontWeight: selectedCategory === id ? 'bold' : 'normal',
                cursor: 'pointer', flexShrink: 0,
              }}
            >
              {icon} {label}
            </button>
          ))}
        </div>

        {/* 组件卡片 */}
        <div style={{
          display: 'flex', gap: '0.5rem', padding: '0.5rem 0.75rem',
          overflowX: 'auto', whiteSpace: 'nowrap',
        }}>
          {filteredComponents.map((def) => {
            const unlocked = isComponentUnlocked(def.type, completedSessions);
            const affordable = canAfford(def.cost);
            const isSelected = selectedComponentType === def.type;

            return (
              <button
                key={def.type}
                onClick={() => unlocked && affordable && selectComponentType(def.type)}
                disabled={!unlocked || !affordable}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: '0.25rem', padding: '0.5rem', borderRadius: '0.75rem',
                  border: isSelected ? '2px solid #D4A853' : '1px solid rgba(255,218,185,0.3)',
                  background: isSelected ? '#FFDAB9' : '#fff',
                  opacity: unlocked && affordable ? 1 : 0.5,
                  cursor: unlocked && affordable ? 'pointer' : 'not-allowed',
                  minWidth: '80px', flexShrink: 0, fontSize: '0.75rem',
                }}
              >
                <span style={{ fontSize: '1.5rem' }}>
                  {def.category === 'structural' ? '🧱' :
                   def.category === 'opening' ? '🚪' :
                   def.category === 'furniture' ? '🪑' :
                   def.category === 'decoration' ? '🖼️' : '🌿'}
                </span>
                <span style={{ color: '#8B7355', fontWeight: 500, textAlign: 'center', lineHeight: 1.2 }}>
                  {def.type.replace(/_/g, ' ')}
                </span>
                <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  {Object.entries(def.cost).map(([res, amt]) => (
                    <span key={res} style={{ fontSize: '0.65rem', color: '#8B7355', opacity: 0.7 }}>
                      {(RESOURCE_ICONS as any)[res] ?? '?'}{amt}
                    </span>
                  ))}
                </div>
                {!unlocked && <span style={{ fontSize: '0.6rem', color: '#999' }}>🔒 未解锁</span>}
                {isSelected && <span style={{ fontSize: '0.65rem', color: '#D4A853' }}>✓ 已选</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BuildScreen;
