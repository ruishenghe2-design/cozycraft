// 顶部状态栏 — 资源显示 + 连击
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useResourceStore, useTimerStore } from '../../stores';
import { RESOURCE_META, type ResourceType } from '../../types';
import { IoDiamond } from 'react-icons/io5';
import { GiWoodPile, GiStoneBlock, GiFlowerStar } from 'react-icons/gi';

const resourceIcons: Record<ResourceType, React.ReactNode> = {
  coins: <span className="text-lg">🪙</span>,
  gems: <IoDiamond className="text-lg" style={{ color: '#C3B1E1' }} />,
  wood: <GiWoodPile className="text-lg" style={{ color: '#CD853F' }} />,
  stone: <GiStoneBlock className="text-lg" style={{ color: '#A0A0A0' }} />,
  flowerPetals: <GiFlowerStar className="text-lg" style={{ color: '#F8B4C8' }} />,
};

const TopBar: React.FC = () => {
  const { t } = useTranslation();
  const resources = useResourceStore((s) => s.resources);
  const streak = useTimerStore((s) => s.stats.currentStreak);

  const displayOrder: ResourceType[] = ['coins', 'gems', 'wood', 'stone', 'flowerPetals'];

  return (
    <header
      className="flex items-center justify-between px-4 py-2 bg-white/70 backdrop-blur-sm
                 border-b border-cozy-peach/30 safe-area-top shrink-0"
      style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.5rem)' }}
    >
      {/* 资源列 */}
      <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
        {displayOrder.map((key) => (
          <div
            key={key}
            className="flex items-center gap-1 text-sm font-medium text-cozy-warmBrown whitespace-nowrap"
          >
            {resourceIcons[key]}
            <span>{resources[key] ?? 0}</span>
          </div>
        ))}
      </div>

      {/* 连击显示 */}
      {streak > 0 && (
        <div className="flex items-center gap-1 text-sm font-bold text-cozy-gold whitespace-nowrap ml-2">
          <span>🔥</span>
          <span>{streak}</span>
        </div>
      )}
    </header>
  );
};

export default TopBar;
