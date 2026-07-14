// 网格工具函数

/**
 * 世界坐标 → 网格坐标
 */
export function worldToGrid(worldPos: [number, number, number]): [number, number, number] {
  return [
    Math.round(worldPos[0]),
    Math.round(worldPos[1]),
    Math.round(worldPos[2]),
  ];
}

/**
 * 网格坐标 → 世界坐标 (中心对齐)
 */
export function gridToWorld(gridPos: [number, number, number]): [number, number, number] {
  return [gridPos[0], gridPos[1], gridPos[2]];
}

/**
 * 将世界坐标吸附到最近的网格点
 */
export function snapToGrid(worldPos: [number, number, number]): [number, number, number] {
  return worldPos.map((v) => Math.round(v)) as [number, number, number];
}

/**
 * 度数转弧度
 */
export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
