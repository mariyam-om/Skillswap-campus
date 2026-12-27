import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { NavTab } from '../types';

interface TopNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onLogout: () => void;
  pendingIncomingCount: number;
  unscheduledAcceptedCount: number;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'matches', label: 'Matches' },
  { id: 'requests', label: 'Requests' },
  { id: 'sessions', label: 'Sessions' },
  { id: 'points', label: 'Points' },
  { id: 'profile', label: 'Profile' },
];

export function TopNav({
  activeTab,
  onSelectTab,
  onLogout,
  pendingIncomingCount,
  unscheduledAcceptedCount,
}: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const getCount = (id: NavTab): number => {
    if (id === 'requests') return pendingIncomingCount;
    if (id === 'sessions') return unscheduledAcceptedCount;
    return 0;
  };

  const handleSelect = (id: NavTab) => {
    onSelectTab(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur border-b border-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleSelect('matches')}
          className="font-display text-xl font-semibold tracking-tight text-maroon-900 hover:text-maroon-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          SkillSwap Campus
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const count = getCount(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-maroon-900'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <span>{item.label}</span>
                {count > 0 && (
                  <span className="ml-1.5 text-xs font-mono tabular-nums text-maroon-800">
                    ({count})
                  </span>
                )}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-maroon-800"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onLogout}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-maroon-900 border border-maroon-200 rounded-md hover:bg-maroon-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Log out
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-ink border border-line hover:bg-surface transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-line bg-canvas px-4 py-3 animate-settle">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              const count = getCount(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-medium text-left transition-colors ${
                    isActive
                      ? 'bg-maroon-50 text-maroon-900'
                      : 'text-ink-muted hover:bg-surface hover:text-ink'
                  }`}
                >
                  <span>{item.label}</span>
                  {count > 0 && (
                    <span className="text-xs font-mono tabular-nums text-maroon-800">
                      ({count})
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onLogout}
              className="mt-2 px-3 py-2.5 rounded-md text-sm font-medium text-maroon-900 border border-maroon-200 hover:bg-maroon-50 transition-colors text-center"
            >
              Log out
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
