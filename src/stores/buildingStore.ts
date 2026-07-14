// 建造系统状态管理 — 这是游戏的单一事实源 (Single Source of Truth)
// 使用 flat dictionary (Record<id, BuildingNode>) 而非嵌套树，简化 CRUD/序列化/空间查询
import { create } from 'zustand';
import type {
  BuildingNode,
  BuildingPlacementAttempt,
  SerializedBuildingState,
} from '../types';
import {
  GRID_SIZE_X,
  GRID_SIZE_Y,
  GRID_SIZE_Z,
} from '../config/constants';

function cellKey(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

interface BuildingStore {
  // 核心数据 — flat dictionary
  nodes: Record<string, BuildingNode>;

  // 空间索引 (从 nodes 派生，缓存用于性能)
  occupiedCells: Set<string>;

  // 交互状态
  selectedNodeId: string | null;
  ghostPlacement: BuildingPlacementAttempt | null;
  placementValid: boolean;

  // 撤销/重做历史
  undoHistory: BuildingPlacementAttempt[];
  redoHistory: BuildingPlacementAttempt[];

  // CRUD
  addNode: (placement: BuildingPlacementAttempt) => BuildingNode | null;
  removeNode: (id: string) => void;
  rotateNode: (id: string) => void;
  moveNode: (id: string, pos: [number, number, number]) => void;

  // 交互
  selectNode: (id: string | null) => void;
  setGhostPlacement: (attempt: BuildingPlacementAttempt | null) => void;
  validatePlacement: (attempt: BuildingPlacementAttempt) => boolean;

  // 批量
  clearAll: () => void;
  getNodesByCategory: (cat: string) => BuildingNode[];

  // 撤销/重做
  undo: () => void;
  redo: () => void;

  // 序列化
  exportSnapshot: () => SerializedBuildingState;
  importSnapshot: (data: SerializedBuildingState) => void;
}

export const useBuildingStore = create<BuildingStore>((set, get) => ({
  nodes: {},
  occupiedCells: new Set(),
  selectedNodeId: null,
  ghostPlacement: null,
  placementValid: false,
  undoHistory: [],
  redoHistory: [],

  // ----- CRUD -----

  addNode: (placement) => {
    const state = get();
    if (!state.validatePlacement(placement)) return null;

    const node: BuildingNode = {
      id: generateId(),
      componentType: placement.componentType,
      position: placement.position,
      rotation: placement.rotation,
      placedAt: Date.now(),
    };

    const newNodes = { ...state.nodes, [node.id]: node };
    const newOccupied = new Set(state.occupiedCells);
    const [x, y, z] = node.position;
    newOccupied.add(cellKey(x, y, z));

    set({
      nodes: newNodes,
      occupiedCells: newOccupied,
      undoHistory: [...state.undoHistory, placement],
      redoHistory: [], // 新操作清空 redo
      ghostPlacement: null,
      placementValid: false,
    });

    return node;
  },

  removeNode: (id) => {
    const state = get();
    const node = state.nodes[id];
    if (!node) return;

    const newNodes = { ...state.nodes };
    delete newNodes[id];

    const newOccupied = new Set(state.occupiedCells);
    const [x, y, z] = node.position;
    newOccupied.delete(cellKey(x, y, z));

    set({
      nodes: newNodes,
      occupiedCells: newOccupied,
      selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
    });
  },

  rotateNode: (id) => {
    const state = get();
    const node = state.nodes[id];
    if (!node) return;

    const rotations: BuildingNode['rotation'][] = [0, 90, 180, 270];
    const currentIndex = rotations.indexOf(node.rotation);
    const newRotation = rotations[(currentIndex + 1) % rotations.length];

    set({
      nodes: {
        ...state.nodes,
        [id]: { ...node, rotation: newRotation },
      },
    });
  },

  moveNode: (id, pos) => {
    const state = get();
    const node = state.nodes[id];
    if (!node) return;

    // 更新空间索引
    const newOccupied = new Set(state.occupiedCells);
    const [ox, oy, oz] = node.position;
    const [nx, ny, nz] = pos;
    newOccupied.delete(cellKey(ox, oy, oz));

    // 检查新位置是否合法
    if (newOccupied.has(cellKey(nx, ny, nz))) return;
    // 边界检查
    if (nx < 0 || nx >= GRID_SIZE_X || ny < 0 || ny >= GRID_SIZE_Y || nz < 0 || nz >= GRID_SIZE_Z) return;

    newOccupied.add(cellKey(nx, ny, nz));

    set({
      nodes: {
        ...state.nodes,
        [id]: { ...node, position: pos },
      },
      occupiedCells: newOccupied,
    });
  },

  // ----- 交互 -----

  selectNode: (id) => {
    set({ selectedNodeId: id });
  },

  setGhostPlacement: (attempt) => {
    if (!attempt) {
      set({ ghostPlacement: null, placementValid: false });
      return;
    }
    const valid = get().validatePlacement(attempt);
    set({ ghostPlacement: attempt, placementValid: valid });
  },

  validatePlacement: (attempt) => {
    const { occupiedCells } = get();
    const [x, y, z] = attempt.position;

    // 边界检查
    if (x < 0 || x >= GRID_SIZE_X || y < 0 || y >= GRID_SIZE_Y || z < 0 || z >= GRID_SIZE_Z) {
      return false;
    }

    // 碰撞检查
    if (occupiedCells.has(cellKey(x, y, z))) {
      return false;
    }

    return true;
  },

  // ----- 批量 -----

  clearAll: () => {
    set({
      nodes: {},
      occupiedCells: new Set(),
      selectedNodeId: null,
      undoHistory: [],
      redoHistory: [],
    });
  },

  getNodesByCategory: (cat) => {
    // 需要通过组件注册表查找 category，这里是简化实现
    // 实际使用时通过 getComponentDef(node.componentType).category 判断
    return Object.values(get().nodes);
  },

  // ----- 撤销/重做 -----

  undo: () => {
    const { undoHistory, nodes } = get();
    if (undoHistory.length === 0) return;

    const lastPlacement = undoHistory[undoHistory.length - 1];
    const newHistory = undoHistory.slice(0, -1);

    // 找到最近放置的 node 并移除
    const nodeEntries = Object.entries(nodes);
    const lastNode = nodeEntries[nodeEntries.length - 1];
    if (lastNode) {
      const [id, node] = lastNode;
      const newNodes = { ...nodes };
      delete newNodes[id];

      const newOccupied = new Set(get().occupiedCells);
      const [x, y, z] = node.position;
      newOccupied.delete(cellKey(x, y, z));

      set({
        nodes: newNodes,
        occupiedCells: newOccupied,
        undoHistory: newHistory,
        redoHistory: [...get().redoHistory, lastPlacement],
      });
    }
  },

  redo: () => {
    const { redoHistory } = get();
    if (redoHistory.length === 0) return;

    const placement = redoHistory[redoHistory.length - 1];
    const newRedoHistory = redoHistory.slice(0, -1);

    // 直接调用 addNode 的内部逻辑
    const node: BuildingNode = {
      id: generateId(),
      componentType: placement.componentType,
      position: placement.position,
      rotation: placement.rotation,
      placedAt: Date.now(),
    };

    const newNodes = { ...get().nodes, [node.id]: node };
    const newOccupied = new Set(get().occupiedCells);
    const [x, y, z] = node.position;
    newOccupied.add(cellKey(x, y, z));

    set({
      nodes: newNodes,
      occupiedCells: newOccupied,
      redoHistory: newRedoHistory,
      undoHistory: [...get().undoHistory, placement],
    });
  },

  // ----- 序列化 -----

  exportSnapshot: () => ({
    nodes: get().nodes,
    version: 1,
  }),

  importSnapshot: (data) => {
    const occupied = new Set<string>();
    for (const node of Object.values(data.nodes)) {
      const [x, y, z] = node.position;
      occupied.add(cellKey(x, y, z));
    }
    set({
      nodes: data.nodes || {},
      occupiedCells: occupied,
      undoHistory: [],
      redoHistory: [],
    });
  },
}));
