// UI 状态管理
import { create } from 'zustand';

export type ActiveTab = 'timer' | 'build' | 'collection';
export type BuildMode = 'build' | 'inspect' | 'demolish';
export type ActivePanel = 'none' | 'componentDetail' | 'settings' | 'achievements' | 'saveManager';

interface UIStore {
  // 导航
  activeTab: ActiveTab;

  // 建造相关
  buildMode: BuildMode;
  selectedComponentType: string | null;
  selectedCategoryFilter: string;

  // 面板
  activePanel: ActivePanel;

  // 显示选项
  showGrid: boolean;
  showGhostPreview: boolean;
  cameraOrbitEnabled: boolean;

  // 新手引导
  onboardingStep: number | null;
  isFirstVisit: boolean;

  // 通知
  toastMessage: string | null;
  toastType: 'success' | 'error' | 'info';

  // Actions
  setActiveTab: (tab: ActiveTab) => void;
  setBuildMode: (mode: BuildMode) => void;
  selectComponentType: (type: string | null) => void;
  setCategoryFilter: (cat: string) => void;
  setActivePanel: (panel: ActivePanel) => void;
  toggleGrid: () => void;
  toggleGhostPreview: () => void;
  setCameraOrbitEnabled: (v: boolean) => void;
  completeOnboardingStep: () => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
  hydrate: (data: { onboardingStep: number | null; isFirstVisit: boolean }) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  activeTab: 'timer',
  buildMode: 'build',
  selectedComponentType: null,
  selectedCategoryFilter: 'all',
  activePanel: 'none',
  showGrid: true,
  showGhostPreview: true,
  cameraOrbitEnabled: true,
  onboardingStep: 0,
  isFirstVisit: true,
  toastMessage: null,
  toastType: 'info',

  setActiveTab: (tab) => set({ activeTab: tab }),
  setBuildMode: (mode) => set({ buildMode: mode }),
  selectComponentType: (type) => set({ selectedComponentType: type }),
  setCategoryFilter: (cat) => set({ selectedCategoryFilter: cat }),
  setActivePanel: (panel) => set({ activePanel: panel }),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  toggleGhostPreview: () => set((s) => ({ showGhostPreview: !s.showGhostPreview })),
  setCameraOrbitEnabled: (v) => set({ cameraOrbitEnabled: v }),
  completeOnboardingStep: () => set((s) => ({
    onboardingStep: s.onboardingStep !== null ? s.onboardingStep + 1 : null,
    isFirstVisit: false,
  })),
  showToast: (message, type = 'info') => set({ toastMessage: message, toastType: type }),
  clearToast: () => set({ toastMessage: null }),
  hydrate: (data) => set({
    onboardingStep: data.onboardingStep,
    isFirstVisit: data.isFirstVisit,
  }),
}));
