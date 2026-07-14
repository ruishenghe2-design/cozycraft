// 程序化几何体生成器注册表
// 所有房屋组件用纯 Three.js 几何体构建，无需外部模型文件
// 后期替换为 GLTF 模型时，只需修改此文件
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { ComponentDefinition } from '../../types';

// ---- 基础生成器 ----

function createBoxGeometry(def: ComponentDefinition): THREE.BufferGeometry {
  const [w, h, d] = def.gridSize;
  return new THREE.BoxGeometry(w, h, d);
}

function createWallGeometry(def: ComponentDefinition): THREE.BufferGeometry {
  const [w, h, d] = def.gridSize;
  // 墙壁主体 + 顶部微弱凸起装饰条
  const body = new THREE.BoxGeometry(w, h, d * 0.8);
  const trim = new THREE.BoxGeometry(w * 0.9, 0.05, d * 0.9);
  trim.translate(0, h / 2 - 0.03, 0);
  return mergeGeometries([body, trim], false);
}

function createFloorGeometry(def: ComponentDefinition): THREE.BufferGeometry {
  const [w, h, d] = def.gridSize;
  return new THREE.BoxGeometry(w * 0.98, h, d * 0.98);
}

function createRoofGableGeometry(def: ComponentDefinition): THREE.BufferGeometry {
  const [w, h, d] = def.gridSize;
  // 三角屋顶 — 使用 ExtrudeGeometry
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, -h / 4);
  shape.lineTo(0, h / 2);
  shape.lineTo(w / 2, -h / 4);
  shape.closePath();

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    steps: 1,
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  };
  return new THREE.ExtrudeGeometry(shape, extrudeSettings);
}

function createRoofFlatGeometry(def: ComponentDefinition): THREE.BufferGeometry {
  const [w, h, d] = def.gridSize;
  const body = new THREE.BoxGeometry(w + 0.3, h, d + 0.3);
  const edge = new THREE.BoxGeometry(w + 0.1, h * 0.5, d + 0.1);
  edge.translate(0, h * 0.75, 0);
  return mergeGeometries([body, edge], false);
}

// ---- 门窗 ----

function createWindowSquareGeometry(def: ComponentDefinition): THREE.BufferGeometry {
  const [w, h] = [def.gridSize[0] * 0.85, def.gridSize[1] * 0.85];
  const frameThickness = 0.06;

  const topFrame = new THREE.BoxGeometry(w, frameThickness, frameThickness);
  topFrame.translate(0, h / 2, 0);
  const bottomFrame = new THREE.BoxGeometry(w, frameThickness, frameThickness);
  bottomFrame.translate(0, -h / 2, 0);
  const leftFrame = new THREE.BoxGeometry(frameThickness, h, frameThickness);
  leftFrame.translate(-w / 2, 0, 0);
  const rightFrame = new THREE.BoxGeometry(frameThickness, h, frameThickness);
  rightFrame.translate(w / 2, 0, 0);

  // 十字窗格
  const crossH = new THREE.BoxGeometry(w - frameThickness * 2, frameThickness * 0.6, frameThickness * 0.5);
  const crossV = new THREE.BoxGeometry(frameThickness * 0.6, h - frameThickness * 2, frameThickness * 0.5);

  return mergeGeometries([topFrame, bottomFrame, leftFrame, rightFrame, crossH, crossV], false);
}

function createWindowRoundGeometry(def: ComponentDefinition): THREE.BufferGeometry {
  const [w, h] = [def.gridSize[0] * 0.8, def.gridSize[1] * 0.8];
  const radius = Math.min(w, h) / 2;
  const ringOuter = new THREE.TorusGeometry(radius, 0.06, 8, 32);
  const innerCrossH = new THREE.BoxGeometry(radius * 1.8, 0.04, 0.05);
  const innerCrossV = new THREE.BoxGeometry(0.04, radius * 1.8, 0.05);

  return mergeGeometries([ringOuter, innerCrossH, innerCrossV], false);
}

function createDoorBasicGeometry(def: ComponentDefinition): THREE.BufferGeometry {
  const [w, h, d] = [def.gridSize[0] * 0.85, def.gridSize[1] * 0.85, def.gridSize[2]];
  const doorBody = new THREE.BoxGeometry(w, h, d);
  // 门板装饰
  const panel = new THREE.BoxGeometry(w * 0.6, h * 0.4, d * 1.2);
  panel.translate(0, h * 0.1, 0);
  // 门把手
  const handle = new THREE.CylinderGeometry(0.04, 0.04, 0.15, 8);
  handle.rotateX(Math.PI / 2);
  handle.translate(w * 0.3, 0, d * 0.6);

  return mergeGeometries([doorBody, panel, handle], false);
}

function createDoorArchGeometry(def: ComponentDefinition): THREE.BufferGeometry {
  const [w, h, d] = [def.gridSize[0] * 0.85, def.gridSize[1] * 0.85, def.gridSize[2]];
  const doorBody = new THREE.BoxGeometry(w, h * 0.6, d);
  doorBody.translate(0, -h * 0.2, 0);
  // 半圆拱顶
  const arch = new THREE.CylinderGeometry(w / 2, w / 2, d, 32, 1, false, 0, Math.PI);
  arch.translate(0, h * 0.1, 0);
  return mergeGeometries([doorBody, arch], false);
}

// ---- 家具 ----

function createChairGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const seat = new THREE.BoxGeometry(0.6, 0.08, 0.6);
  seat.translate(0, 0.4, 0);
  const back = new THREE.BoxGeometry(0.6, 0.6, 0.06);
  back.translate(0, 0.7, -0.27);

  const leg = new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8);
  const legs: THREE.BufferGeometry[] = [];
  for (const [lx, lz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) {
    const l = leg.clone();
    l.translate(lx, 0.22, lz);
    legs.push(l);
  }

  return mergeGeometries([seat, back, ...legs], false);
}

function createTableGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const top = new THREE.BoxGeometry(1.6, 0.06, 1.6);
  top.translate(0, 0.7, 0);
  const leg = new THREE.CylinderGeometry(0.05, 0.05, 0.7, 8);
  const legs: THREE.BufferGeometry[] = [];
  for (const [lx, lz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) {
    const l = leg.clone();
    l.translate(lx, 0.35, lz);
    legs.push(l);
  }
  return mergeGeometries([top, ...legs], false);
}

function createBedGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const frame = new THREE.BoxGeometry(1.6, 0.3, 2.6);
  frame.translate(0, 0.15, 0);
  const mattress = new THREE.BoxGeometry(1.5, 0.2, 2.4);
  mattress.translate(0, 0.4, 0);
  const headboard = new THREE.BoxGeometry(1.6, 0.8, 0.08);
  headboard.translate(0, 0.7, -1.26);
  const pillow = new THREE.BoxGeometry(0.5, 0.1, 0.7);
  pillow.translate(0, 0.55, -0.6);

  return mergeGeometries([frame, mattress, headboard, pillow], false);
}

function createShelfGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const shelves = 5;
  const gap = 0.42;
  for (let i = 0; i < shelves; i++) {
    const board = new THREE.BoxGeometry(1.6, 0.03, 0.6);
    board.translate(0, i * gap, 0);
    parts.push(board);
  }
  // 侧板
  for (const sx of [-0.8, 0.8]) {
    const side = new THREE.BoxGeometry(0.04, 1.7, 0.6);
    side.translate(sx, 0.85, 0);
    parts.push(side);
  }
  return mergeGeometries(parts, false);
}

function createSofaGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const seat = new THREE.BoxGeometry(2.4, 0.3, 1.2);
  seat.translate(0, 0.35, 0);
  const back = new THREE.BoxGeometry(2.4, 0.6, 0.2);
  back.translate(0, 0.7, -0.5);
  const armL = new THREE.BoxGeometry(0.2, 0.5, 1.2);
  armL.translate(-1.1, 0.45, 0);
  const armR = new THREE.BoxGeometry(0.2, 0.5, 1.2);
  armR.translate(1.1, 0.45, 0);

  return mergeGeometries([seat, back, armL, armR], false);
}

function createFireplaceGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const base = new THREE.BoxGeometry(1.4, 0.3, 0.6);
  base.translate(0, 0.15, 0);
  const body = new THREE.BoxGeometry(1.2, 1.2, 0.4);
  body.translate(0, 0.8, 0);
  const opening = new THREE.BoxGeometry(0.7, 0.6, 0.45);
  opening.translate(0, 0.6, 0.05);
  // 用减法效果: 外部body + 内部黑色开口
  const chimney = new THREE.BoxGeometry(0.8, 0.6, 0.4);
  chimney.translate(0, 1.6, 0);

  return mergeGeometries([base, body, opening, chimney], false);
}

// ---- 装饰 ----

function createLampGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const pole = new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8);
  pole.translate(0, 0.6, 0);
  const shade = new THREE.CylinderGeometry(0.15, 0.35, 0.5, 16);
  shade.translate(0, 1.3, 0);
  const base = new THREE.CylinderGeometry(0.2, 0.25, 0.1, 16);
  base.translate(0, 0.05, 0);

  return mergeGeometries([pole, shade, base], false);
}

function createRugGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const rug = new THREE.CylinderGeometry(0.7, 0.7, 0.03, 32);
  return rug;
}

function createPaintingGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const frame = new THREE.BoxGeometry(1.4, 0.9, 0.04);
  // 内框
  const inner = new THREE.BoxGeometry(1.2, 0.7, 0.06);
  inner.translate(0, 0, 0.01);
  return mergeGeometries([frame, inner], false);
}

function createClockGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const body = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 32);
  const hourHand = new THREE.BoxGeometry(0.03, 0.15, 0.06);
  hourHand.translate(0, 0.08, 0);
  const minuteHand = new THREE.BoxGeometry(0.03, 0.2, 0.06);
  minuteHand.translate(0, 0.1, 0);

  return mergeGeometries([body, hourHand, minuteHand], false);
}

function createChandelierGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  // 中央吊杆
  const rod = new THREE.CylinderGeometry(0.04, 0.04, 0.6, 8);
  rod.translate(0, 0.5, 0);
  parts.push(rod);

  // 3 个灯臂
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2;
    const arm = new THREE.BoxGeometry(0.6, 0.04, 0.04);
    arm.translate(Math.cos(angle) * 0.3, 0.3, Math.sin(angle) * 0.3);
    arm.rotateZ(angle);
    parts.push(arm);

    // 小灯泡
    const bulb = new THREE.SphereGeometry(0.08, 8, 6);
    bulb.translate(Math.cos(angle) * 0.55, 0.3, Math.sin(angle) * 0.55);
    parts.push(bulb);
  }

  return mergeGeometries(parts, false);
}

function createVaseGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const vase = new THREE.CylinderGeometry(0.08, 0.12, 0.3, 16);
  vase.translate(0, 0.15, 0);
  // 花茎
  const stem1 = new THREE.CylinderGeometry(0.015, 0.015, 0.25, 6);
  stem1.translate(0, 0.4, 0);
  const stem2 = new THREE.CylinderGeometry(0.015, 0.015, 0.2, 6);
  stem2.translate(0.05, 0.38, 0);
  stem2.rotateZ(0.3);
  // 花
  const flower1 = new THREE.SphereGeometry(0.06, 8, 6);
  flower1.translate(0, 0.5, 0);
  const flower2 = new THREE.SphereGeometry(0.05, 8, 6);
  flower2.translate(0.1, 0.48, 0);

  return mergeGeometries([vase, stem1, stem2, flower1, flower2], false);
}

// ---- 植物 ----

function createPottedFlowerGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const pot = new THREE.CylinderGeometry(0.15, 0.1, 0.25, 16);
  pot.translate(0, 0.12, 0);
  const soil = new THREE.CylinderGeometry(0.14, 0.14, 0.04, 16);
  soil.translate(0, 0.26, 0);
  const stem = new THREE.CylinderGeometry(0.015, 0.015, 0.3, 6);
  stem.translate(0, 0.45, 0);

  const leaves: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const leaf = new THREE.SphereGeometry(0.08, 8, 6);
    leaf.translate(
      Math.cos(angle) * 0.12,
      0.58 + Math.sin(i * 1.5) * 0.06,
      Math.sin(angle) * 0.12
    );
    leaf.scale(1, 0.4, 1);
    leaves.push(leaf);
  }

  return mergeGeometries([pot, soil, stem, ...leaves], false);
}

function createSmallTreeGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const trunk = new THREE.CylinderGeometry(0.1, 0.15, 1.2, 8);
  trunk.translate(0, 0.6, 0);
  // 树冠层
  const crown1 = new THREE.ConeGeometry(0.7, 0.8, 8, 4);
  crown1.translate(0, 1.4, 0);
  const crown2 = new THREE.ConeGeometry(0.5, 0.7, 8, 4);
  crown2.translate(0, 1.1, 0);
  const crown3 = new THREE.ConeGeometry(0.3, 0.6, 8, 4);
  crown3.translate(0, 0.8, 0);

  return mergeGeometries([trunk, crown1, crown2, crown3], false);
}

function createBushGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const positions = [
    [0, 0.3, 0, 0.4],
    [0.2, 0.25, 0.15, 0.3],
    [-0.2, 0.25, -0.1, 0.3],
    [0.1, 0.2, -0.25, 0.25],
    [-0.1, 0.22, 0.2, 0.28],
  ];
  for (const [px, py, pz, s] of positions) {
    const sphere = new THREE.SphereGeometry(s as number, 8, 6);
    sphere.translate(px as number, py as number, pz as number);
    parts.push(sphere);
  }
  return mergeGeometries(parts, false);
}

function createPlanterBoxGeometry(_def: ComponentDefinition): THREE.BufferGeometry {
  // 木箱
  const bottom = new THREE.BoxGeometry(1.4, 0.08, 0.7);
  bottom.translate(0, 0.04, 0);
  const front = new THREE.BoxGeometry(1.4, 0.4, 0.04);
  front.translate(0, 0.28, 0.33);
  const back = new THREE.BoxGeometry(1.4, 0.4, 0.04);
  back.translate(0, 0.28, -0.33);
  const left = new THREE.BoxGeometry(0.04, 0.4, 0.7);
  left.translate(-0.68, 0.28, 0);
  const right = new THREE.BoxGeometry(0.04, 0.4, 0.7);
  right.translate(0.68, 0.28, 0);

  // 小植物
  const plant1 = new THREE.SphereGeometry(0.15, 8, 6);
  plant1.translate(-0.25, 0.6, 0);
  const plant2 = new THREE.SphereGeometry(0.12, 8, 6);
  plant2.translate(0.3, 0.55, -0.1);
  const plant3 = new THREE.SphereGeometry(0.1, 8, 6);
  plant3.translate(0, 0.58, 0.2);

  return mergeGeometries([bottom, front, back, left, right, plant1, plant2, plant3], false);
}

// ---- 注册表 ----

export type GeometryPreset = string;

export const GEOMETRY_GENERATORS: Record<string, (def: ComponentDefinition) => THREE.BufferGeometry> = {
  wall: createWallGeometry,
  floor: createFloorGeometry,
  roof_gable: createRoofGableGeometry,
  roof_flat: createRoofFlatGeometry,
  window_square: createWindowSquareGeometry,
  window_round: createWindowRoundGeometry,
  door_basic: createDoorBasicGeometry,
  door_arch: createDoorArchGeometry,
  chair: createChairGeometry,
  table: createTableGeometry,
  bed: createBedGeometry,
  shelf: createShelfGeometry,
  sofa: createSofaGeometry,
  fireplace: createFireplaceGeometry,
  lamp: createLampGeometry,
  rug: createRugGeometry,
  painting: createPaintingGeometry,
  clock: createClockGeometry,
  chandelier: createChandelierGeometry,
  vase: createVaseGeometry,
  potted_flower: createPottedFlowerGeometry,
  small_tree: createSmallTreeGeometry,
  bush: createBushGeometry,
  planter: createPlanterBoxGeometry,
};

// 几何体缓存 — 每种类型只生成一次，所有实例共享
const geometryCache = new Map<string, THREE.BufferGeometry>();

export function getGeometry(preset: string, def: ComponentDefinition): THREE.BufferGeometry {
  const cacheKey = `${preset}_${def.gridSize.join('x')}`;
  if (!geometryCache.has(cacheKey)) {
    const generator = GEOMETRY_GENERATORS[preset];
    if (generator) {
      geometryCache.set(cacheKey, generator(def));
    } else {
      // fallback: simple box
      geometryCache.set(cacheKey, new THREE.BoxGeometry(...def.gridSize));
    }
  }
  return geometryCache.get(cacheKey)!.clone();
}
