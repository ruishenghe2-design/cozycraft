// 番茄钟控制按钮
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { SessionType, TimerStatus } from '../../types';
import { SESSION_CONFIG } from '../../config/constants';
import { useTimerStore } from '../../stores';

interface Props {
  status: TimerStatus;
  sessionType: SessionType;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSessionTypeChange: (type: SessionType) => void;
}

const sessionTypes: { type: SessionType; key: string; icon: string }[] = [
  { type: 'focus', key: 'timer.focus', icon: '🎯' },
  { type: 'shortBreak', key: 'timer.shortBreak', icon: '☕' },
  { type: 'longBreak', key: 'timer.longBreak', icon: '🌿' },
];

const TimerControls: React.FC<Props> = ({
  status,
  sessionType,
  onStart,
  onPause,
  onResume,
  onReset,
  onSessionTypeChange,
}) => {
  const { t } = useTranslation();
  const isIdle = status === 'idle';
  const isRunning = status === 'running';
  const isPaused = status === 'paused';

  // 测试用：2分钟快速番茄钟
  const testModeDuration = 120;

  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-sm">
      {/* 会话类型选择 */}
      {isIdle && (
        <div className="flex gap-2 p-1 bg-white/60 rounded-2xl backdrop-blur-sm">
          {sessionTypes.map(({ type, key, icon }) => (
            <button
              key={type}
              onClick={() => onSessionTypeChange(type)}
              className={`
                flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium
                transition-all duration-200
                ${sessionType === type
                  ? 'bg-cozy-peach text-cozy-warmBrown shadow-sm'
                  : 'text-cozy-warmBrown/50 hover:text-cozy-warmBrown/70'
                }
              `}
            >
              <span>{icon}</span>
              <span>
                {t(key)}{' '}
                {Math.floor((SESSION_CONFIG[type] ?? testModeDuration) / 60)}min
              </span>
            </button>
          ))}
        </div>
      )}

      {/* 主控制按钮 */}
      <div className="flex items-center gap-4">
        {/* 重置 */}
        {!isIdle && (
          <button
            onClick={onReset}
            className="px-5 py-3 rounded-2xl text-sm font-medium
                     bg-white/70 text-cozy-warmBrown/70
                     hover:bg-white hover:text-cozy-warmBrown
                     transition-all duration-200 shadow-sm"
          >
            {t('timer.reset')}
          </button>
        )}

        {/* 开始/暂停/继续 */}
        <button
          onClick={() => {
            if (isIdle) onStart();
            else if (isRunning) onPause();
            else if (isPaused) onResume();
          }}
          className={`
            px-10 py-4 rounded-3xl text-lg font-bold
            transition-all duration-300 shadow-lg
            active:scale-95
            ${isIdle
              ? 'bg-cozy-gold text-white hover:bg-cozy-gold/90'
              : isRunning
                ? 'bg-cozy-blush text-white hover:bg-cozy-blush/90'
                : 'bg-cozy-softGreen text-white hover:bg-cozy-softGreen/90'
            }
          `}
        >
          {isIdle
            ? `🎯 ${t('timer.start')}`
            : isRunning
              ? `⏸ ${t('timer.pause')}`
              : `▶ ${t('timer.resume')}`
          }
        </button>

        {/* 测试用快速完成 */}
        {isRunning && (
          <button
            onClick={() => {
              // 快速跳转到最后 3 秒
              useTimerStore.setState({ remainingSeconds: 3 });
            }}
            className="px-5 py-3 rounded-2xl text-xs font-medium
                     bg-white/50 text-cozy-warmBrown/40
                     hover:bg-white/70 hover:text-cozy-warmBrown/60
                     transition-all duration-200"
            title="快速完成（测试用）"
          >
            ⏩
          </button>
        )}
      </div>
    </div>
  );
};

export default TimerControls;
