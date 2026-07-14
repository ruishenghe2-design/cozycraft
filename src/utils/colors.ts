// 治愈风格配色方案
// 所有 3D 材质使用 meshToonMaterial (卡通着色)，配合这个色调

export const COZY_COLORS: Record<string, string> = {
  wood_light: '#DEB887',
  wood_dark: '#8B5A2B',
  wood_warm: '#CD853F',
  brick: '#B85C3A',
  plaster_cream: '#FFF5E6',
  plaster_peach: '#FFDAB9',
  roof_terracotta: '#C4734E',
  roof_dark: '#6B3A2E',
  glass_blue: '#B8D4E3',
  glass_clear: '#E8F4F8',
  metal_brass: '#D4A853',
  metal_wrought: '#3D3D3D',
  fabric_beige: '#F5E6D3',
  fabric_blush: '#F4C2C2',
  green_leaf: '#7BA05B',
  green_dark: '#4A7C3F',
  flower_pink: '#F8B4C8',
  flower_yellow: '#FDE68A',
  flower_lavender: '#C3B1E1',
  stone_grey: '#B0A89C',
  grass_green: '#A8C5A0',
  dirt_brown: '#C4A882',
  sky_warm: '#FFECD2',
};

// 分类默认色
export const CATEGORY_COLORS: Record<string, string> = {
  structural: '#DEB887',
  opening: '#B8D4E3',
  furniture: '#CD853F',
  decoration: '#F4C2C2',
  plant: '#7BA05B',
};

export function getColor(key: string): string {
  return COZY_COLORS[key] ?? '#FFF5E6';
}
