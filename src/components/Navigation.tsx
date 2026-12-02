import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Globe,
  Calendar,
  UserCheck,
  Award,
  Search,
  Bus,
  Repeat,
  MapPin,
  Bot,
  Settings,
  LayoutGrid,
  X
} from 'lucide-react';

export type NavTab =
  | 'dashboard'
  | 'portal'
  | 'timetable'
  | 'attendance'
  | 'academics'
  | 'lostfound'
  | 'transport'
  | 'borrowlend'
  | 'campusmap'
  | 'aichatbot'
  | 'admin';

interface NavigationProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  announcementsCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  announcementsCount
}) => {
  const { user, currentInstitution } = useAuth();
  const prefersReducedMotion = useReducedMotion();
  const [showMobileMore, setShowMobileMore] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'timetable', label: 'Timetable', icon: Calendar },
    { id: 'attendance', label: 'Attendance', icon: UserCheck },
    { id: 'academics', label: 'Academic Performance', icon: Award },
    { id: 'portal', label: 'Campus Portal', icon: Globe },
    { id: 'transport', label: 'Transportation Availability', icon: Bus },
    { id: 'campusmap', label: 'Campus Map', icon: MapPin },
    { id: 'lostfound', label: 'Lost & Found', icon: Search },
    { id: 'borrowlend', label: 'Borrow & Lend', icon: Repeat },
    { id: 'aichatbot', label: 'AI Assistant', icon: Bot, highlight: true },
    ...(user?.role === 'ADMIN'
      ? [{ id: 'admin', label: 'Admin Portal', icon: Settings }]
      : [])
  ] as const;

  const mobilePrimaryTabs: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'timetable', label: 'Schedule', icon: Calendar },
    { id: 'attendance', label: 'Attend', icon: UserCheck },
    { id: 'campusmap', label: 'Map', icon: MapPin },
    { id: 'aichatbot', label: 'AI', icon: Bot }
  ];

  const mobileSecondaryTabs = navItems.filter(
    (item) => !mobilePrimaryTabs.some((p) => p.id === item.id)
  );
  const isMoreActive = mobileSecondaryTabs.some((item) => item.id === activeTab);

  return (
    <>
      {/* Desktop & Tablet Top Navigation Bar */}
      <nav className="hidden md:block border-b border-white/[0.075] overflow-x-auto no-scrollbar transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-1 sm:space-x-1.5 py-2">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isHighlight = 'highlight' in item && Boolean(item.highlight);

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as NavTab)}
                  className={`relative flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-white font-bold'
                      : isHighlight
                      ? 'text-amber-300 hover:text-amber-200 hover:bg-amber-500/10'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId={prefersReducedMotion ? undefined : 'activeNavTabIndicator'}
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl border border-white/15 shadow-[0_6px_20px_-4px_rgba(37,99,235,0.45)]"
                      style={{
                        background: isHighlight
                          ? 'linear-gradient(135deg, rgba(217, 119, 6, 0.85), rgba(180, 83, 9, 0.9))'
                          : `linear-gradient(135deg, ${currentInstitution.accentColor || '#1E3A8A'}, #2563EB)`
                      }}
                    />
                  )}

                  {!isActive && isHighlight && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl border border-amber-400/25 bg-amber-500/[0.07] pointer-events-none"
                    />
                  )}

                  <Icon
                    className={`relative z-10 w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-white'
                        : isHighlight
                        ? 'text-amber-400'
                        : 'text-slate-400'
                    }`}
                  />
                  <span className="relative z-10">{item.label}</span>

                  {item.id === 'dashboard' && announcementsCount > 0 && (
                    <span
                      className={`relative z-10 ml-0.5 px-1.5 py-0.2 rounded-md text-[10px] font-mono font-bold tabular-nums ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-white/[0.08] text-amber-300'
                      }`}
                    >
                      {announcementsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile App More Modules Bottom Sheet */}
      <AnimatePresence>
        {showMobileMore && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="md:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end"
            onClick={() => setShowMobileMore(false)}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { y: 80, opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-t-3xl bg-[#0B101B] border-t border-white/15 p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">All Campus Modules</h3>
                  <p className="text-[11px] text-slate-400">Jump to any feature</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMobileMore(false)}
                  className="p-2 rounded-xl bg-white/[0.05] text-slate-300 hover:text-white cursor-pointer"
                  aria-label="Close modules menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {mobileSecondaryTabs.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id as NavTab);
                        setShowMobileMore(false);
                      }}
                      className={`flex items-center space-x-2.5 p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-600/20 border-blue-400/40 text-white'
                          : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:bg-white/[0.07]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-amber-300'}`} />
                      <span className="text-xs font-semibold truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Native-Style Fixed Bottom Navigation Bar */}
      <div
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#070A12]/95 backdrop-blur-xl border-t border-white/10 px-1.5 pt-1.5 pb-[calc(0.4rem+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(0,0,0,0.65)]"
        role="navigation"
        aria-label="Mobile Navigation"
      >
        <div className="grid grid-cols-6 gap-1">
          {mobilePrimaryTabs.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isAi = item.id === 'aichatbot';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setShowMobileMore(false);
                }}
                className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? isAi
                      ? 'text-amber-300 bg-amber-500/15'
                      : 'text-blue-400 bg-blue-500/15'
                    : isAi
                    ? 'text-amber-300/80'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[10px] font-semibold mt-0.5 truncate max-w-full">
                  {item.label}
                </span>
                {item.id === 'dashboard' && announcementsCount > 0 && (
                  <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-amber-400" />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setShowMobileMore(prev => !prev)}
            className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
              isMoreActive || showMobileMore
                ? 'text-blue-400 bg-blue-500/15'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-4 h-4 shrink-0" />
            <span className="text-[10px] font-semibold mt-0.5">More</span>
          </button>
        </div>
      </div>
    </>
  );
};
