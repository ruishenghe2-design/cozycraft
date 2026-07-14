// 资源状态管理
import { create } from 'zustand';
import type { ResourceType, ResourceBag } from '../types';

interface ResourceStore {
  resources: ResourceBag;
  totalEarned: ResourceBag;
  totalSpent: ResourceBag;

  // Actions
  addResources: (bag: Partial<ResourceBag>) => void;
  spendResources: (bag: Partial<ResourceBag>) => boolean; // returns false if can't afford
  canAfford: (bag: Partial<ResourceBag>) => boolean;

  // Hydration
  hydrate: (data: {
    resources: ResourceBag;
    totalEarned: ResourceBag;
    totalSpent: ResourceBag;
  }) => void;

  // Reset
  reset: () => void;
}

const INITIAL_RESOURCES: ResourceBag = {
  coins: 0,
  gems: 0,
  wood: 0,
  stone: 0,
  flowerPetals: 0,
};

// 新玩家初始资源
const STARTING_RESOURCES: ResourceBag = {
  coins: 100,
  gems: 2,
  wood: 30,
  stone: 10,
  flowerPetals: 5,
};

export const useResourceStore = create<ResourceStore>((set, get) => ({
  resources: { ...STARTING_RESOURCES },
  totalEarned: { ...INITIAL_RESOURCES },
  totalSpent: { ...INITIAL_RESOURCES },

  addResources: (bag) => {
    set((state) => {
      const newResources = { ...state.resources };
      const newTotalEarned = { ...state.totalEarned };
      for (const [key, amount] of Object.entries(bag)) {
        if (amount && amount > 0) {
          const k = key as ResourceType;
          newResources[k] = (newResources[k] || 0) + amount;
          newTotalEarned[k] = (newTotalEarned[k] || 0) + amount;
        }
      }
      return { resources: newResources, totalEarned: newTotalEarned };
    });
  },

  spendResources: (bag) => {
    const state = get();
    if (!state.canAfford(bag)) return false;

    set((state) => {
      const newResources = { ...state.resources };
      const newTotalSpent = { ...state.totalSpent };
      for (const [key, amount] of Object.entries(bag)) {
        if (amount && amount > 0) {
          const k = key as ResourceType;
          newResources[k] = Math.max(0, (newResources[k] || 0) - amount);
          newTotalSpent[k] = (newTotalSpent[k] || 0) + amount;
        }
      }
      return { resources: newResources, totalSpent: newTotalSpent };
    });
    return true;
  },

  canAfford: (bag) => {
    const { resources } = get();
    for (const [key, amount] of Object.entries(bag)) {
      if (amount && (resources[key as ResourceType] || 0) < amount) {
        return false;
      }
    }
    return true;
  },

  hydrate: (data) => {
    set({
      resources: data.resources,
      totalEarned: data.totalEarned,
      totalSpent: data.totalSpent,
    });
  },

  reset: () => {
    set({
      resources: { ...STARTING_RESOURCES },
      totalEarned: { ...INITIAL_RESOURCES },
      totalSpent: { ...INITIAL_RESOURCES },
    });
  },
}));
