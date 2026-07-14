// 事件总线 — 跨 Store 通信
// 使用 mitt 实现发布-订阅模式，解耦各个 Store
import mitt from 'mitt';
import type { SessionType, ResourceType } from '../types';

type Events = {
  'timer:tick': { remainingSeconds: number; totalSeconds: number };
  'timer:complete': { sessionType: SessionType; duration: number };
  'timer:start': void;
  'timer:pause': void;
  'timer:reset': void;

  'resource:earned': { amounts: Partial<Record<ResourceType, number>>; source: string };
  'resource:spent': { amounts: Partial<Record<ResourceType, number>>; item: string };

  'node:placed': { placement: import('../types').BuildingPlacementAttempt };
  'node:removed': { id: string };
  'node:selected': { id: string | null };

  'achievement:unlocked': { id: string };
  'achievement:progress': { id: string; progress: number };

  'save:requested': void;
  'haptic:light': void;
  'haptic:medium': void;
  'haptic:heavy': void;
};

export const eventBus = mitt<Events>();
