// 组件卡片 — 显示单个建筑组件的信息和消耗
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useResourceStore } from '../../stores';
import type { ComponentDefinition, ResourceType } from '../../types';
import { RESOURCE_META } from '../../types';

interface Props {
  definition: ComponentDefinition;
  isSelected: boolean;
  isUnlocked: boolean;
  onSelect: () => void;
}

const ComponentCard: React.FC<Props> = ({
  definition,
  isSelected,
  isUnlocked,
  onSelect,
}) => {
  const { t } = useTranslation();
  const canAfford = useResourceStore((s) => s.canAfford);
  const affordable = canAfford(definition.cost);

  if (!isUnlocked) {
    return (
      <div className="shrink-0 w-24 p-2 rounded-xl bg-cozy-cream/30 border border-dashed border-cozy-warmBrown/15 flex flex-col items-center justify-center gap-1 opacity-50">
        <span className="text-2xl">🔒</span>
        <span className="text-xs text-cozy-warmBrown/40 text-center leading-tight">
          {t('common.new')}
        </span>
      </div>
    );
  }

  return (
    <button
      onClick={onSelect}
      className={`
        shrink-0 w-28 p-3 rounded-xl flex flex-col items-center gap-2
        transition-all duration-200 cursor-pointer group
        ${isSelected
          ? 'bg-cozy-peach shadow-md scale-105 border-2 border-cozy-gold/50'
          : !affordable
            ? 'bg-white/50 border border-cozy-blush/30 opacity-70'
            : 'bg-white border border-cozy-peach/20 hover:shadow-md hover:scale-102'
        }
      `}
      disabled={!affordable}
    >
      {/* 图标 — 按分类显示 */}
      <div className="text-3xl">
        {definition.category === 'structural' ? '🧱' :
         definition.category === 'opening' ? '🚪' :
         definition.category === 'furniture' ? '🪑' :
         definition.category === 'decoration' ? '🖼️' : '🌿'}
      </div>

      {/* 名称 */}
      <span className="text-xs font-medium text-cozy-warmBrown text-center leading-tight">
        {t(definition.nameKey, definition.type)}
      </span>

      {/* 消耗 */}
      <div className="flex flex-wrap justify-center gap-1">
        {(Object.entries(definition.cost) as [ResourceType, number][]).map(
          ([resource, amount]) => (
            <span
              key={resource}
              className="text-[10px] text-cozy-warmBrown/60 flex items-center gap-0.5"
            >
              <span>{RESOURCE_META[resource]?.icon ?? '?'}</span>
              <span>{amount}</span>
            </span>
          )
        )}
      </div>

      {/* 选中标记 */}
      {isSelected && (
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-cozy-gold rounded-full flex items-center justify-center">
          <span className="text-white text-xs">✓</span>
        </div>
      )}
    </button>
  );
};

export default ComponentCard;
