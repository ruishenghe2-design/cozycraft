// 底部导航栏 — 3 个 Tab
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useUIStore, type ActiveTab } from '../../stores';

const tabs: { id: ActiveTab; icon: string; key: string }[] = [
  { id: 'timer', icon: '⏱', key: 'nav.timer' },
  { id: 'build', icon: '🏠', key: 'nav.build' },
  { id: 'collection', icon: '🏆', key: 'nav.collection' },
];

const BottomNav: React.FC = () => {
  const { t } = useTranslation();
  const activeTab = useUIStore((s) => s.activeTab);
  const setActiveTab = useUIStore((s) => s.setActiveTab);

  return (
    <nav
      className="flex items-center justify-around bg-white/80 backdrop-blur-sm
                 border-t border-cozy-peach/30 safe-area-bottom shrink-0"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.25rem)' }}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex flex-col items-center justify-center py-2 px-4 min-h-[44px] min-w-[44px]
              transition-all duration-200 rounded-xl
              ${isActive
                ? 'text-cozy-warmBrown scale-105'
                : 'text-cozy-warmBrown/50 hover:text-cozy-warmBrown/70'
              }
            `}
          >
            <span className={`text-2xl transition-transform ${isActive ? 'scale-110' : ''}`}>
              {tab.icon}
            </span>
            <span className={`text-xs mt-0.5 font-medium ${isActive ? 'opacity-100' : 'opacity-60'}`}>
              {t(tab.key, tab.id === 'timer' ? '专注' : tab.id === 'build' ? '建造' : '成就')}
            </span>
            {isActive && (
              <div className="absolute -bottom-1 w-8 h-1 bg-cozy-gold rounded-full" />
            )}
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNav;
