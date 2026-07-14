// 手机布局外壳 — 顶部栏 + 内容区 + 底部导航
import React from 'react';
import { useUIStore } from '../../stores';
import TopBar from './TopBar';
import BottomNav from './BottomNav';
import TimerScreen from '../timer/TimerScreen';
import BuildScreen from '../build/BuildScreen';
import Toast from '../shared/Toast';

const MobileShell: React.FC = () => {
  const activeTab = useUIStore((s) => s.activeTab);

  return (
    <div className="app-shell flex flex-col h-dvh bg-cozy-cream overflow-hidden">
      {/* 顶部状态栏 */}
      <TopBar />

      {/* 主内容区 */}
      <main className="flex-1 relative overflow-hidden">
        {activeTab === 'timer' && <TimerScreen />}
        {activeTab === 'build' && <BuildScreen />}
        {activeTab === 'collection' && (
          <div className="flex items-center justify-center h-full text-cozy-warmBrown text-lg">
            🏆 成就系统即将上线
          </div>
        )}
      </main>

      {/* 底部导航 */}
      <BottomNav />

      {/* 全局 Toast */}
      <Toast />
    </div>
  );
};

export default MobileShell;
