// CozyCraft - 番茄钟 + 3D 房子
// 核心: 选学科 → 专注计时 → 完成奖励 → 3D房子出现在草地上
import React, { useEffect, useState, useRef, useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { SUBJECTS, getHouseLevel } from './config/subjects';
import GrassField from './scene/GrassField';
import type { PlacedHouse } from './scene/GrassField';

// ============ 状态管理 ============

interface GameState {
  houses: PlacedHouse[];
  totalSessions: number;
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  resources: { coins: number };
  selectedSubjectId: string;
}

const uid = () => `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

function loadGame(): GameState {
  try {
    const raw = localStorage.getItem('cozycraft_v3');
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    houses: [],
    totalSessions: 0,
    currentStreak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
    resources: { coins: 100 },
    selectedSubjectId: 'math',
  };
}

// ============ 主组件 ============

const App: React.FC = () => {
  const [game, setGame] = useState<GameState>(loadGame);
  const [timerStatus, setTimerStatus] = useState<'idle' | 'running' | 'paused' | 'completed'>('idle');
  const [remaining, setRemaining] = useState(25 * 60);
  const [selectedHouseId, setSelectedHouseId] = useState<string | null>(null);
  const [newHouseId, setNewHouseId] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const totalSec = 25 * 60;

  // 自动存档
  useEffect(() => { localStorage.setItem('cozycraft_v3', JSON.stringify(game)); }, [game]);

  const currentSubject = useMemo(
    () => SUBJECTS.find((s) => s.id === game.selectedSubjectId) || SUBJECTS[0],
    [game.selectedSubjectId]
  );

  // ===== 计时器 =====
  const startTimer = () => {
    setTimerStatus('running');
    intervalRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) { clearInterval(intervalRef.current!); setTimerStatus('completed'); return 0; }
        return r - 1;
      });
    }, 1000);
  };
  const pauseTimer = () => { setTimerStatus('paused'); if (intervalRef.current) clearInterval(intervalRef.current); };
  const resumeTimer = () => {
    setTimerStatus('running');
    intervalRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) { clearInterval(intervalRef.current!); setTimerStatus('completed'); return 0; }
        return r - 1;
      });
    }, 1000);
  };
  const resetTimer = () => { setTimerStatus('idle'); setRemaining(totalSec); if (intervalRef.current) clearInterval(intervalRef.current); };

  // ===== 完成番茄钟 =====
  const completeSession = () => {
    const today = new Date().toISOString().split('T')[0];
    const wasYesterday = game.lastCompletedDate === new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const newStreak = wasYesterday ? game.currentStreak + 1 : 1;

    // 查找是否有该学科的房子
    const existing = game.houses.find((h) => h.subjectId === game.selectedSubjectId);
    let newHouse: PlacedHouse | null = null;

    if (existing) {
      // 升级
      const updated = game.houses.map((h) =>
        h.id === existing.id ? { ...h, sessions: h.sessions + 1 } : h
      );
      setGame((g) => ({
        ...g, houses: updated, totalSessions: g.totalSessions + 1,
        currentStreak: newStreak, bestStreak: Math.max(g.bestStreak, newStreak),
        lastCompletedDate: today, resources: { coins: g.resources.coins + 30 },
      }));
    } else {
      // 新房子
      const x = (Math.random() - 0.5) * 8;
      const z = (Math.random() - 0.5) * 6 + 1;
      newHouse = {
        id: uid(), subjectId: game.selectedSubjectId, level: 1,
        sessions: 1, position: [x, 0, z], placedAt: Date.now(),
      };
      setGame((g) => ({
        ...g, houses: [...g.houses, newHouse!], totalSessions: g.totalSessions + 1,
        currentStreak: newStreak, bestStreak: Math.max(g.bestStreak, newStreak),
        lastCompletedDate: today, resources: { coins: g.resources.coins + 30 },
      }));
    }

    setTimerStatus('idle');
    setRemaining(totalSec);
    setCelebrate(true);
    if (existing) setNewHouseId(existing.id);
    else if (newHouse) setNewHouseId(newHouse.id);
    setTimeout(() => { setCelebrate(false); setNewHouseId(null); }, 3500);
    if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 200]);
  };

  useEffect(() => { return () => { if (intervalRef.current) clearInterval(intervalRef.current); }; }, []);

  // ===== 格式化 =====
  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const progress = totalSec > 0 ? remaining / totalSec : 0;
  const level = getHouseLevel(game.totalSessions);
  const showScene = game.houses.length > 0 || timerStatus === 'idle';

  // ===== 渲染 =====
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100dvh', maxHeight: '100dvh',
      background: '#FFF5E6', overflow: 'hidden', fontFamily: 'system-ui, sans-serif',
    }}>
      {/* ===== 顶部栏 ===== */}
      <header style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.9)',
        backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,218,185,0.3)',
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.5rem)',
        flexShrink: 0, zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ fontSize: '1.2rem' }}>🏡</span>
          <span style={{ fontWeight: 'bold', color: '#8B7355' }}>温馨工坊</span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: '#8B7355' }}>🪙{game.resources.coins}</span>
          <span style={{ fontSize: '0.8rem', color: '#8B7355' }}>🏠{game.houses.length}</span>
          {game.currentStreak > 0 && <span style={{ fontSize: '0.8rem', color: '#D4A853', fontWeight: 'bold' }}>🔥{game.currentStreak}天</span>}
        </div>
      </header>

      {/* ===== 3D 场景 ===== */}
      <div style={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden' }}>
        <Canvas
          camera={{ position: [8, 6, 8], fov: 45, near: 0.1, far: 50 }}
          shadows="soft"
          dpr={[1, 1.5]}
          gl={{ antialias: true, toneMapping: 1, outputColorSpace: 'srgb' }}
          style={{ width: '100%', height: '100%', touchAction: 'none' }}
        >
          <Suspense fallback={null}>
            <GrassField
              houses={game.houses}
              selectedHouseId={selectedHouseId}
              onSelectHouse={setSelectedHouseId}
              newHouseId={newHouseId}
            />
          </Suspense>
        </Canvas>

        {/* 场景提示 */}
        {game.houses.length === 0 && (
          <div style={{
            position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)',
            textAlign: 'center', color: '#FFF', textShadow: '0 2px 6px rgba(0,0,0,0.2)',
            pointerEvents: 'none',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.3rem' }}>🌱</div>
            <div style={{ fontSize: '1rem', fontWeight: 500 }}>开始你的第一个番茄钟</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>在草地上建造你的温馨小屋</div>
          </div>
        )}
      </div>

      {/* ===== 底部操作区 ===== */}
      <div style={{
        background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)',
        borderTop: '1px solid rgba(255,218,185,0.3)',
        padding: '0.6rem 1rem', flexShrink: 0, position: 'relative', zIndex: 20,
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.6rem)',
        boxShadow: '0 -2px 12px rgba(0,0,0,0.05)',
      }}>
        {/* 学科选择 */}
        {timerStatus === 'idle' && (
          <div style={{
            display: 'flex', gap: '0.4rem', overflowX: 'auto', padding: '0 0 0.6rem',
            justifyContent: 'center',
          }}>
            {SUBJECTS.map((s) => {
              const active = game.selectedSubjectId === s.id;
              const houseCount = game.houses.filter((h) => h.subjectId === s.id).length;
              return (
                <button key={s.id} onClick={() => setGame((g) => ({ ...g, selectedSubjectId: s.id }))}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.15rem',
                    padding: '0.4rem 0.7rem', borderRadius: '0.8rem',
                    border: active ? `2px solid ${s.color}` : '2px solid transparent',
                    background: active ? `${s.color}15` : 'transparent',
                    cursor: 'pointer', flexShrink: 0, transition: 'all 0.2s',
                  }}>
                  <span style={{ fontSize: '1.2rem' }}>{s.icon}</span>
                  <span style={{ fontSize: '0.7rem', color: '#8B7355', fontWeight: active ? 'bold' : 'normal' }}>
                    {s.name}
                  </span>
                  {houseCount > 0 && (
                    <span style={{ fontSize: '0.6rem', color: s.color, fontWeight: 'bold' }}>
                      {['','①','②','③','④','⑤'][Math.min(houseCount, 5)]}
                    </span>
                  )}
                  {active && <div style={{ width: 5, height: 5, borderRadius: '50%', background: s.color }} />}
                </button>
              );
            })}
          </div>
        )}

        {/* 按钮区 */}
        {timerStatus === 'idle' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.8rem', color: '#8B7355', marginBottom: '0.4rem' }}>
              {currentSubject.icon} {currentSubject.name} · 25分钟 · 获得{currentSubject.name}小屋
            </div>
            <button onClick={startTimer}
              style={{
                width: '100%', maxWidth: '300px', padding: '0.75rem', borderRadius: '2rem', border: 'none',
                background: `linear-gradient(135deg, ${currentSubject.color}, ${currentSubject.color}cc)`,
                color: 'white', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
              }}>
              🎯 开始专注
            </button>
          </div>
        )}

        {(timerStatus === 'running' || timerStatus === 'paused') && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: currentSubject.color, marginBottom: '0.4rem', fontWeight: 500 }}>
              {currentSubject.icon} {currentSubject.name} 专注中...
            </div>
            <div style={{
              width: '100px', height: '100px', margin: '0 auto 0.5rem', position: 'relative',
            }}>
              <svg width="100" height="100" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="70" cy="70" r="55" fill="none" stroke="#FFE8D6" strokeWidth="7" />
                <circle cx="70" cy="70" r="55" fill="none" stroke={currentSubject.color} strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 55}
                  strokeDashoffset={2 * Math.PI * 55 * (1 - progress)}
                  style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                />
              </svg>
              <div style={{
                position: 'absolute', inset: 0, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: currentSubject.color, fontVariantNumeric: 'tabular-nums' }}>
                  {fmt(remaining)}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
              {timerStatus === 'running' ? (
                <button onClick={pauseTimer} style={btn('#F4C2C2')}>⏸ 暂停</button>
              ) : (
                <button onClick={resumeTimer} style={btn('#A8C5A0')}>▶ 继续</button>
              )}
              <button onClick={resetTimer} style={btn('#E0D5C9', '#8B7355')}>重置</button>
              <button onClick={() => setRemaining(2)} style={btn('#E8E8E8', '#999', '0.7rem')}>⏩</button>
            </div>
          </div>
        )}

        {timerStatus === 'completed' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.1rem', marginBottom: '0.3rem' }}>🎉</div>
            <div style={{ fontSize: '0.85rem', color: '#8B7355', fontWeight: 'bold', marginBottom: '0.4rem' }}>
              太棒了！获得 {currentSubject.name} 小屋！
            </div>
            <button onClick={completeSession}
              style={{
                width: '100%', maxWidth: '300px', padding: '0.75rem', borderRadius: '2rem', border: 'none',
                background: 'linear-gradient(135deg, #D4A853, #C4953A)', color: 'white',
                fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(212,168,83,0.3)',
              }}>
              🎁 领取房子
            </button>
          </div>
        )}
      </div>

      {/* ===== 庆祝弹窗 ===== */}
      {celebrate && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(3px)',
          animation: 'fadeIn 0.2s ease', pointerEvents: 'none',
        }}>
          <div style={{
            background: 'white', borderRadius: '1.5rem', padding: '1.5rem 2rem',
            textAlign: 'center', maxWidth: '280px',
            boxShadow: '0 16px 48px rgba(0,0,0,0.12)',
            animation: 'popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.3rem' }}>🏠</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#8B7355' }}>
              获得 {currentSubject.name} 小屋！
            </div>
            <div style={{ fontSize: '0.8rem', color: '#D4A853', marginTop: '0.3rem' }}>
              +30 🪙
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes popIn { from{transform:scale(0.5);opacity:0} to{transform:scale(1);opacity:1} }
      `}</style>
    </div>
  );
};

function btn(bg: string, text?: string, fontSize?: string): React.CSSProperties {
  return {
    padding: '0.4rem 1rem', borderRadius: '1.2rem', border: 'none',
    background: bg, color: text || 'white', fontSize: fontSize || '0.8rem',
    fontWeight: 'bold', cursor: 'pointer',
  };
}

export default App;
export type { PlacedHouse };
