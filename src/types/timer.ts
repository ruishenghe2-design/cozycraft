// 番茄钟类型定义

export type SessionType = 'focus' | 'shortBreak' | 'longBreak';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface TimerState {
  status: TimerStatus;
  sessionType: SessionType;
  remainingSeconds: number;
  totalSeconds: number;
  completedSessions: number;      // 当前周期内完成的番茄钟数
  startTimestamp: number | null;  // Date.now() when session started
}

export interface SessionConfig {
  focus: number;       // 默认 25 分钟 = 1500 秒
  shortBreak: number;  // 默认 5 分钟 = 300 秒
  longBreak: number;   // 默认 15 分钟 = 900 秒
  longBreakInterval: number; // 每 N 个番茄钟后一个长休息
}

export interface DailyStats {
  date: string;         // ISO date string YYYY-MM-DD
  sessionsCompleted: number;
  totalFocusMinutes: number;
}

export interface TimerStats {
  totalSessions: number;
  totalFocusMinutes: number;
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  dailyHistory: DailyStats[];
}
