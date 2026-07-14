// 圆形倒计时组件 — SVG 进度环
import React, { useEffect, useRef } from 'react';
import type { SessionType } from '../../types';
import { eventBus } from '../../utils/eventBus';

interface Props {
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  sessionType: SessionType;
  onComplete: () => void;
}

const COLORS: Record<SessionType, string> = {
  focus: '#FF9A76',       // 温暖的橙色
  shortBreak: '#A8C5A0',  // 柔和的绿色
  longBreak: '#C3B1E1',   // 轻柔的紫色
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

const TimerCircle: React.FC<Props> = ({
  remainingSeconds,
  totalSeconds,
  isRunning,
  sessionType,
  onComplete,
}) => {
  const radius = 110;
  const circumference = 2 * Math.PI * radius;
  const progress = remainingSeconds / totalSeconds;
  const strokeDashoffset = circumference * (1 - progress);
  const color = COLORS[sessionType];

  const prevRemainingRef = useRef(remainingSeconds);

  useEffect(() => {
    if (prevRemainingRef.current > 0 && remainingSeconds <= 0) {
      onComplete();
    }
    prevRemainingRef.current = remainingSeconds;
  }, [remainingSeconds, onComplete]);

  return (
    <div className="relative flex items-center justify-center">
      {/* SVG 进度环 */}
      <svg
        width="280"
        height="280"
        viewBox="0 0 280 280"
        className="transform -rotate-90"
      >
        {/* 背景圆环 */}
        <circle
          cx="140"
          cy="140"
          r={radius}
          fill="none"
          stroke="#FFE8D6"
          strokeWidth="12"
        />

        {/* 进度圆环 */}
        <circle
          cx="140"
          cy="140"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transition: 'stroke-dashoffset 0.5s ease, stroke 0.3s ease',
          }}
        />

        {/* 渐变装饰 */}
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      {/* 中央时间文字 */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-5xl font-bold tracking-wider tabular-nums"
          style={{ color }}
        >
          {formatTime(remainingSeconds)}
        </span>
        {isRunning && (
          <span className="text-sm mt-2 text-cozy-warmBrown/50 animate-pulse">
            专注中...
          </span>
        )}
      </div>
    </div>
  );
};

export default TimerCircle;
