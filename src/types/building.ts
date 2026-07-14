// 建筑组件类型定义

import type { ResourceType } from './resources';

export type ComponentCategory =
  | 'structural'    // 结构: 墙壁、地板、屋顶
  | 'opening'       // 开口: 窗户、门
  | 'furniture'     // 家具: 椅子、桌子、床
  | 'decoration'    // 装饰: 画、地毯、灯
  | 'plant';        // 植物: 花、树、灌木

export type ComponentType = string; // e.g. 'wall_wooden', 'chair_basic'

export type PlacementSurface = 'ground' | 'wall' | 'floor' | 'roof';

export interface BuildingNode {
  id: string;
  componentType: ComponentType;
  position: [number, number, number]; // [gridX, gridY, gridZ]
  rotation: 0 | 90 | 180 | 270;       // Y-axis rotation
  placedAt: number;                    // Date.now()
}

export interface BuildingPlacementAttempt {
  componentType: ComponentType;
  position: [number, number, number];
  rotation: 0 | 90 | 180 | 270;
}

export interface ComponentDefinition {
  type: ComponentType;
  category: ComponentCategory;
  nameKey: string;
  descriptionKey: string;
  // 放置规则
  gridSize: [number, number, number]; // [宽, 高, 深] in cells
  placementSurface: PlacementSurface;
  snapToGrid: boolean;
  // 消耗
  cost: Partial<Record<ResourceType, number>>;
  // 解锁条件
  unlockCondition: {
    type: 'sessions_completed' | 'achievement' | 'always';
    threshold?: number;
  };
  // 视觉
  geometryPreset: string;
  colorPreset: string;
  defaultScale: [number, number, number];
  // 其他
  tags: string[];
  isStackable: boolean;
  refundRatio: number; // 拆除时返还比例
}

export interface SerializedBuildingState {
  nodes: Record<string, BuildingNode>;
  version: number;
}
