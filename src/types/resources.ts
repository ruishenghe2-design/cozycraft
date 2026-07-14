// 资源类型定义

export type ResourceType = 'coins' | 'gems' | 'wood' | 'stone' | 'flowerPetals';

export type ResourceBag = Record<ResourceType, number>;

export interface ResourceConfig {
  icon: string;
  nameKey: string;       // i18n key
  color: string;         // Tailwind color class
}

export const RESOURCE_META: Record<ResourceType, ResourceConfig> = {
  coins:        { icon: '🪙', nameKey: 'resource.coins',        color: '#D4A853' },
  gems:         { icon: '💎', nameKey: 'resource.gems',         color: '#C3B1E1' },
  wood:         { icon: '🪵', nameKey: 'resource.wood',         color: '#CD853F' },
  stone:        { icon: '🪨', nameKey: 'resource.stone',        color: '#A0A0A0' },
  flowerPetals: { icon: '🌸', nameKey: 'resource.flowerPetals', color: '#F8B4C8' },
};

export interface EarnRecord {
  resource: ResourceType;
  amount: number;
  source: string;     // e.g. 'focus_complete', 'streak_bonus', 'achievement'
  timestamp: number;
}

export interface SpendRecord {
  resource: ResourceType;
  amount: number;
  item: string;       // component type ID
  timestamp: number;
}
