// 游戏常量定义
import type { SessionConfig } from '../types';

// ===== 番茄钟配置 =====
export const SESSION_CONFIG: SessionConfig = {
  focus: 25 * 60,          // 25 分钟
  shortBreak: 5 * 60,      // 5 分钟
  longBreak: 15 * 60,      // 15 分钟
  longBreakInterval: 4,    // 每 4 个番茄钟后长休息
};

// ===== 网格配置 =====
export const GRID_SIZE_X = 20;
export const GRID_SIZE_Y = 10;
export const GRID_SIZE_Z = 20;
export const CELL_SIZE = 1;     // 1 world unit per cell

// Grid origin offset so (0,0,0) is center of the grid
export const GRID_OFFSET_X = -GRID_SIZE_X / 2 + 0.5;
export const GRID_OFFSET_Z = -GRID_SIZE_Z / 2 + 0.5;

// ===== 资源奖励 =====
export const FOCUS_REWARD = {
  coins: 50,
  wood: 10,
  stone: 5,
  flowerPetals: 3,
};

export const SHORT_BREAK_REWARD = {
  coins: 5,
  flowerPetals: 2,
};

export const LONG_BREAK_REWARD = {
  coins: 15,
  flowerPetals: 5,
};

// 每完成一轮 (4个番茄钟) 额外奖励
export const CYCLE_BONUS = {
  coins: 100,
  gems: 1,
};

// 连击加成: +10% per consecutive day, max 2x
export const STREAK_MULTIPLIER_STEP = 0.1;
export const MAX_STREAK_MULTIPLIER = 2.0;

// ===== 存档配置 =====
export const AUTO_SAVE_DELAY_MS = 5000;  // 5秒防抖
export const MAX_SAVE_SLOTS = 3;
export const SAVE_VERSION = 1;

// ===== 解锁条件 =====
export const UNLOCK_THRESHOLDS = {
  tier1: 5,    // 基础建材 + 窗户/门
  tier2: 10,   // 壁纸 + 地毯 + 灯 + 盆栽
  tier3: 25,   // 屋顶 + 书架 + 床 + 画
  tier4: 50,   // 玻璃窗 + 拱门 + 沙发 + 树
  tier5: 100,  // 飘窗 + 吊灯 + 壁炉 + 花园套装
} as const;

// ===== 拆除返还 =====
export const DEFAULT_REFUND_RATIO = 0.5;

// ===== 动画 =====
export const PLACEMENT_ANIM_DURATION = 0.4;  // 放置弹入动画
export const FLOAT_ANIM_DURATION = 2.0;      // 选中浮动动画

// ===== 相机默认 =====
export const CAMERA_DEFAULT = {
  position: [12, 10, 12] as [number, number, number],
  fov: 45,
  near: 0.1,
  far: 100,
  minDistance: 5,
  maxDistance: 25,
  maxPolarAngle: Math.PI / 2.2,
  minPolarAngle: 0.3,
  autoRotateSpeed: 0.3,
};
