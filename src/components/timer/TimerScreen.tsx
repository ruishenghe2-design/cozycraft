// 番茄钟主屏
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useTimerStore, useResourceStore } from '../../stores';
import { eventBus } from '../../utils/eventBus';
import { FOCUS_REWARD, SHORT_BREAK_REWARD, LONG_BREAK_REWARD, CYCLE_BONUS, SESSION_CONFIG } from '../../config/constants';
import type { SessionType, ResourceType } from '../../types';
import TimerCircle from './TimerCircle';
import TimerControls from './TimerControls';

const TimerScreen: React.FC = () => {
  const { t } = useTranslation();
  const {
    status, sessionType, remainingSeconds, totalSeconds,
    completedSessions, stats,
    setSessionType, start, pause, resume, reset,
  } = useTimerStore();
  const addResources = useResourceStore((s) => s.addResources);

  // 番茄钟完成处理
  const handleComplete = useCallback(() => {
    const state = useTimerStore.getState();

    // 根据会话类型给予奖励
    let rewards: Partial<Record<ResourceType, number>> = {};
    let source = '';

    if (state.sessionType === 'focus') {
      rewards = { ...FOCUS_REWARD };
      source = 'focus_complete';

      // 连击加成
      const streakMult = Math.min(1 + stats.currentStreak * 0.1, 2.0);
      rewards = Object.fromEntries(
        Object.entries(rewards).map(([k, v]) => [k, Math.floor((v as number) * streakMult)])
      ) as typeof rewards;

      // 每轮 (4个番茄钟) 额外奖励
      if ((completedSessions + 1) % SESSION_CONFIG.longBreakInterval === 0) {
        rewards = { ...rewards, ...CYCLE_BONUS };
      }
    } else if (state.sessionType === 'shortBreak') {
      rewards = { ...SHORT_BREAK_REWARD };
      source = 'short_break_complete';
    } else if (state.sessionType === 'longBreak') {
      rewards = { ...LONG_BREAK_REWARD };
      source = 'long_break_complete';
    }

    addResources(rewards);
    eventBus.emit('resource:earned', { amounts: rewards, source });

    // 更新统计
    const store = useTimerStore.getState();
    const today = new Date().toISOString().split('T')[0];
    const wasYesterday = store.stats.lastCompletedDate ===
      new Date(Date.now() - 86400000).toISOString().split('T')[0];

    useTimerStore.setState((s) => ({
      completedSessions: s.completedSessions + 1,
      stats: {
        ...s.stats,
        totalSessions: s.stats.totalSessions + 1,
        totalFocusMinutes: s.stats.totalFocusMinutes + (state.totalSeconds / 60),
        currentStreak: wasYesterday ? s.stats.currentStreak + 1 : 1,
        bestStreak: Math.max(s.stats.bestStreak, wasYesterday ? s.stats.currentStreak + 1 : 1),
        lastCompletedDate: today,
      },
    }));
  }, [completedSessions, stats.currentStreak, addResources]);

  return (
    <div className="flex flex-col items-center justify-center h-full px-6 gap-8">
      {/* 标题 */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-cozy-warmBrown mb-1">
          {status === 'completed'
            ? t('timer.completed')
            : status === 'idle'
              ? t('timer.ready')
              : t(`timer.${sessionType}`)
          }
        </h1>
        {stats.currentStreak > 0 && (
          <p className="text-sm text-cozy-gold font-medium">
            {t('timer.streak', { days: stats.currentStreak })}
          </p>
        )}
      </div>

      {/* 圆形倒计时 */}
      <TimerCircle
        remainingSeconds={remainingSeconds}
        totalSeconds={totalSeconds}
        isRunning={status === 'running'}
        sessionType={sessionType}
        onComplete={handleComplete}
      />

      {/* 控制按钮 */}
      <TimerControls
        status={status}
        sessionType={sessionType}
        onStart={start}
        onPause={pause}
        onResume={resume}
        onReset={reset}
        onSessionTypeChange={setSessionType}
      />

      {/* 今日统计 */}
      <div className="text-center text-sm text-cozy-warmBrown/60">
        {t('timer.sessionsToday', { count: completedSessions })}
      </div>
    </div>
  );
};

export default TimerScreen;
