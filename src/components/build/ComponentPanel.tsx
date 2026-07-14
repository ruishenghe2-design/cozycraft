// 底部组件选择面板 — 横向滚动分类 + 组件卡片
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useUIStore, useTimerStore } from '../../stores';
import {
  COMPONENT_CATALOG,
  isComponentUnlocked,
} from '../../config/components';
import type { ComponentCategory } from '../../types';
import ComponentCard from './ComponentCard';

const CATEGORIES: { id: ComponentCategory | 'all'; key: string; icon: string }[] = [
  { id: 'all', key: 'all', icon: '🏠' },
  { id: 'structural', key: 'structural', icon: '🧱' },
  { id: 'opening', key: 'opening', icon: '🚪' },
  { id: 'furniture', key: 'furniture', icon: '🪑' },
  { id: 'decoration', key: 'decoration', icon: '🖼️' },
  { id: 'plant', key: 'plant', icon: '🌿' },
];

interface Props {
  onPlaceAt: (pos: [number, number, number]) => void;
}

const ComponentPanel: React.FC<Props> = ({ onPlaceAt }) => {
  const { t } = useTranslation();
  const selectedComponentType = useUIStore((s) => s.selectedComponentType);
  const selectComponentType = useUIStore((s) => s.selectComponentType);
  const selectedCategoryFilter = useUIStore((s) => s.selectedCategoryFilter);
  const setCategoryFilter = useUIStore((s) => s.setCategoryFilter);
  const completedSessions = useTimerStore((s) => s.completedSessions);

  // 过滤组件
  const filteredComponents = useMemo(() => {
    return Object.values(COMPONENT_CATALOG).filter((def) => {
      if (selectedCategoryFilter !== 'all' && def.category !== selectedCategoryFilter) {
        return false;
      }
      return true;
    });
  }, [selectedCategoryFilter]);

  return (
    <div className="bg-white/90 backdrop-blur-sm border-t border-cozy-peach/30 pb-safe">
      {/* 分类标签 */}
      <div className="flex gap-1 px-3 py-2 overflow-x-auto scrollbar-hide">
        {CATEGORIES.map(({ id, key, icon }) => (
          <button
            key={id}
            onClick={() => setCategoryFilter(id)}
            className={`
              flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium
              whitespace-nowrap transition-all duration-200 shrink-0
              ${selectedCategoryFilter === id
                ? 'bg-cozy-peach text-cozy-warmBrown shadow-sm'
                : 'bg-cozy-cream/50 text-cozy-warmBrown/50 hover:bg-cozy-cream'
              }
            `}
          >
            <span>{icon}</span>
            <span>{t(`build.category.${key}`, key === 'all' ? '全部' : '')}</span>
          </button>
        ))}
      </div>

      {/* 组件卡片列表 */}
      <div className="flex gap-3 px-3 py-2 overflow-x-auto scrollbar-hide max-h-44">
        {filteredComponents.map((def) => (
          <ComponentCard
            key={def.type}
            definition={def}
            isSelected={selectedComponentType === def.type}
            isUnlocked={isComponentUnlocked(def.type, completedSessions)}
            onSelect={() => selectComponentType(def.type)}
          />
        ))}

        {filteredComponents.length === 0 && (
          <div className="flex items-center justify-center w-full py-4 text-sm text-cozy-warmBrown/40">
            {t('build.category.all')}
          </div>
        )}
      </div>

      {/* 放置提示 */}
      {selectedComponentType && (
        <div className="text-center py-1.5 text-xs text-cozy-softGreen font-medium">
          {t('build.hint')}
        </div>
      )}
    </div>
  );
};

export default ComponentPanel;
