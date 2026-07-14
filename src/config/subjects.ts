// 学科与房子风格定义
// 后期替换为你的 3D 模型路径

export interface SubjectConfig {
  id: string;
  name: string;
  icon: string;
  color: string;          // 主题色
  houseStyle: string;      // 房子风格标识
  houseColor: string;      // 占位几何体颜色
  description: string;
  // 后期替换模型时改这里:
  modelPath?: string;      // GLTF 模型路径
}

export const SUBJECTS: SubjectConfig[] = [
  {
    id: 'math',
    name: '数学',
    icon: '📐',
    color: '#6C9BCF',
    houseStyle: 'geometric',
    houseColor: '#B8D4E3',   // 冷静蓝 — 严谨几何风
    description: '严谨的几何建筑，棱角分明',
  },
  {
    id: 'chinese',
    name: '语文',
    icon: '📜',
    color: '#C4734E',
    houseStyle: 'chinese_traditional',
    houseColor: '#D4A853',   // 金色 — 中国传统建筑
    description: '中国传统风格，飞檐翘角',
  },
  {
    id: 'english',
    name: '英语',
    icon: '🌍',
    color: '#7BA05B',
    houseStyle: 'western',
    houseColor: '#CD853F',   // 暖木色 — 西式小屋
    description: '西式风格建筑，温馨别致',
  },
  {
    id: 'physics',
    name: '物理',
    icon: '⚛️',
    color: '#8E6BBF',
    houseStyle: 'modern',
    houseColor: '#C3B1E1',   // 科技紫 — 现代简约
    description: '现代科技风格，简洁高效',
  },
  {
    id: 'history',
    name: '历史',
    icon: '🏛️',
    color: '#B85C3A',
    houseStyle: 'classical',
    houseColor: '#DEB887',   // 古典棕 — 古典建筑
    description: '古典历史风格，厚重典雅',
  },
  {
    id: 'art',
    name: '美术',
    icon: '🎨',
    color: '#F4C2C2',
    houseStyle: 'creative',
    houseColor: '#F8B4C8',   // 艺术粉 — 创意小屋
    description: '艺术创意风格，色彩斑斓',
  },
];

// 房子等级定义
export interface HouseLevel {
  level: number;
  name: string;
  sessionsRequired: number;  // 升到此等级需要的番茄钟数
  scaleMultiplier: number;   // 模型缩放
  extraFeatures: string[];   // 额外装饰描述
}

export const HOUSE_LEVELS: HouseLevel[] = [
  { level: 1, name: '小茅屋', sessionsRequired: 1, scaleMultiplier: 0.5, extraFeatures: [] },
  { level: 2, name: '小木屋', sessionsRequired: 3, scaleMultiplier: 0.65, extraFeatures: ['烟囱', '小窗户'] },
  { level: 3, name: '石头房', sessionsRequired: 7, scaleMultiplier: 0.8, extraFeatures: ['花园', '围栏'] },
  { level: 4, name: '别墅', sessionsRequired: 15, scaleMultiplier: 1.0, extraFeatures: ['阳台', '车库'] },
  { level: 5, name: '城堡', sessionsRequired: 30, scaleMultiplier: 1.3, extraFeatures: ['塔楼', '庭院'] },
];

// 辅助函数
export function getHouseLevel(sessions: number): HouseLevel {
  const levels = [...HOUSE_LEVELS].reverse();
  return levels.find((l) => sessions >= l.sessionsRequired) || HOUSE_LEVELS[0];
}

// 奖励配置
export const FOCUS_REWARD = {
  coins: 30,
};

export const HOUSE_REWARD_SESSIONS = 4;  // 每完成 4 个番茄钟得一个房子
