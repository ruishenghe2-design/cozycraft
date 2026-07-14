// 番茄钟状态管理
import { create } from 'zustand';
import type { TimerState, SessionType, TimerStats } from '../types';
import { SESSION_CONFIG } from '../config/constants';

interface TimerStore extends TimerState {
  stats: TimerStats;

  // Actions
  setSessionType: (type: SessionType) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  tick: (deltaSeconds?: number) => void;

  // Settings
  updateDuration: (type: SessionType, seconds: number) => void;

  // Hydration
  hydrateStats: (stats: Partial<TimerStats>) => void;
}

export const useTimerStore = create<TimerStore>((set, get) => ({
  status: 'idle',
  sessionType: 'focus',
  remainingSeconds: SESSION_CONFIG.focus,
  totalSeconds: SESSION_CONFIG.focus,
  completedSessions: 0,
  startTimestamp: null,

  stats: {
    totalSessions: 0,
    totalFocusMinutes: 0,
    currentStreak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
    dailyHistory: [],
  },

  setSessionType: (type) => {
    const config = { ...SESSION_CONFIG };
    set({
      sessionType: type,
      remainingSeconds: config[type] ?? SESSION_CONFIG.focus,
      totalSeconds: config[type] ?? SESSION_CONFIG.focus,
      status: 'idle',
      startTimestamp: null,
    });
  },

  start: () => {
    const { remainingSeconds } = get();
    set({
      status: 'running',
      startTimestamp: Date.now(),
      remainingSeconds: remainingSeconds > 0 ? remainingSeconds : get().totalSeconds,
    });
  },

  pause: () => {
    set({ status: 'paused' });
  },

  resume: () => {
    set({ status: 'running', startTimestamp: Date.now() });
  },

  reset: () => {
    const { sessionType } = get();
    const config = { ...SESSION_CONFIG };
    set({
      status: 'idle',
      remainingSeconds: config[sessionType] ?? SESSION_CONFIG.focus,
      totalSeconds: config[sessionType] ?? SESSION_CONFIG.focus,
      startTimestamp: null,
    });
  },

  tick: (deltaSeconds = 1) => {
    const { status, remainingSeconds } = get();
    if (status !== 'running') return;

    const newRemaining = Math.max(0, remainingSeconds - deltaSeconds);
    if (newRemaining <= 0) {
      set({ remainingSeconds: 0, status: 'completed' });
    } else {
      set({ remainingSeconds: newRemaining });
    }
  },

  updateDuration: (type, seconds) => {
    // 更新SESSION_CONFIG在内存中的值
    (SESSION_CONFIG as unknown as Record<string, number>)[type] = seconds;
    // 如果当前就是这个类型且空闲，更新显示
    const state = get();
    if (state.sessionType === type && state.status === 'idle') {
      set({ remainingSeconds: seconds, totalSeconds: seconds });
    }
  },

  hydrateStats: (stats) => {
    set((s) => ({
      stats: { ...s.stats, ...stats },
      completedSessions: stats.totalSessions ?? s.completedSessions,
    }));
  },
}));
