import React, { useState, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { Header } from './components/Header';
import { Navigation, NavTab } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { LoginModal } from './components/LoginModal';
import { CommandPalette } from './components/CommandPalette';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ShieldAlert, LogOut, MailQuestion, RefreshCw } from 'lucide-react';

// Lazy-load secondary modules & modals so initial bundle stays lean and fast
const CampusPortal = lazy(() => import('./components/CampusPortal').then(m => ({ default: m.CampusPortal })));
const Timetable = lazy(() => import('./components/Timetable').then(m => ({ default: m.Timetable })));
const Attendance = lazy(() => import('./components/Attendance').then(m => ({ default: m.Attendance })));
const AcademicPerformance = lazy(() => import('./components/AcademicPerformance').then(m => ({ default: m.AcademicPerformance })));
const LostAndFound = lazy(() => import('./components/LostAndFound').then(m => ({ default: m.LostAndFound })));
const Transport = lazy(() => import('./components/Transport').then(m => ({ default: m.Transport })));
const BorrowAndLend = lazy(() => import('./components/BorrowAndLend').then(m => ({ default: m.BorrowAndLend })));
const CampusMap = lazy(() => import('./components/CampusMap').then(m => ({ default: m.CampusMap })));
const AiChatbot = lazy(() => import('./components/AiChatbot').then(m => ({ default: m.AiChatbot })));
const AdminPanel = lazy(() => import('./components/AdminPanel').then(m => ({ default: m.AdminPanel })));
const StudentIdModal = lazy(() => import('./components/StudentIdModal').then(m => ({ default: m.StudentIdModal })));
const PortalModal = lazy(() => import('./components/PortalModal').then(m => ({ default: m.PortalModal })));

const TabLoadingFallback: React.FC = () => (
  <div className="space-y-4 py-4">
    <div className="h-32 rounded-2xl bg-slate-900/70 border border-white/[0.07] animate-pulse" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="h-28 rounded-2xl bg-slate-900/60 border border-white/[0.06] animate-pulse" />
      <div className="h-28 rounded-2xl bg-slate-900/60 border border-white/[0.06] animate-pulse" />
      <div className="h-28 rounded-2xl bg-slate-900/60 border border-white/[0.06] animate-pulse" />
    </div>
  </div>
);

function MainAppContent() {
  const { user, announcements, hasInstitutionError, logout, isRedirectProcessing } = useAuth();
  const { currentTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [aiPrompt, setAiPrompt] = useState<string>('');

  const [showIdModal, setShowIdModal] = useState(false);
  const [showPortalModal, setShowPortalModal] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);

  // Global Ctrl+K / Cmd+K shortcut for Quick Jump Command Palette
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const handleAskAi = (promptText: string) => {
    setAiPrompt(promptText);
    setActiveTab('aichatbot');
  };

  if (isRedirectProcessing) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-[#06080E] text-slate-100 select-none">
        <div className="flex flex-col items-center space-y-4 max-w-sm text-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center shadow-xl">
            <RefreshCw className="w-8 h-8 text-blue-400 animate-spin" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-white tracking-tight">Signing you in...</h2>
            <p className="text-xs text-slate-400">Verifying credentials...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginModal />;
  }

  if (hasInstitutionError) {
    return (
      <div
        data-theme={currentTheme}
        className="min-h-screen bg-[#06080E] flex items-center justify-center p-4"
      >
        <div
          className="max-w-md w-full p-8 rounded-3xl border shadow-2xl text-center space-y-5 rb-editorial-card"
          style={{ color: 'var(--theme-text-main, #F8FAFC)' }}
        >
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto ring-4 ring-red-500/20">
            <ShieldAlert className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-black text-white">Campus Verification Error</h1>
            <p className="text-xs leading-relaxed text-slate-400">
              Your account record (<span className="font-mono font-bold text-slate-200">{user.email}</span>) does not have a verified permanent campus institution assignment.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl border border-white/10 bg-slate-900/60 text-xs text-left space-y-1.5">
            <div className="flex items-center space-x-2 font-bold text-red-400">
              <MailQuestion className="w-4 h-4 shrink-0" />
              <span>Institutional Policy Locked</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Manual institution selection is disabled. Please contact your college IT support desk or sign in using your official collegiate email.
            </p>
          </div>

          <button
            onClick={logout}
            className="w-full py-3 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-bold text-xs flex items-center justify-center space-x-2 transition-colors shadow-md cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out &amp; Re-authenticate</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-theme={currentTheme}
      className="min-h-screen bg-[#06080E] text-slate-100 flex flex-col font-sans relative overflow-x-hidden"
    >
      {/* Static Lightweight Obsidian Radial Backdrop + Architectural Dot Grid (Zero GPU Blur Repaint) */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 45% at 14% 0%, rgba(30, 58, 138, 0.22), transparent 70%), radial-gradient(ellipse 55% 45% at 88% 28%, rgba(49, 46, 129, 0.16), transparent 70%), radial-gradient(ellipse 40% 30% at 72% 8%, rgba(245, 158, 11, 0.05), transparent 65%)'
        }}
      >
        <div className="absolute inset-0 rb-dot-grid opacity-75" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Header */}
        <Header
          onOpenIdModal={() => setShowIdModal(true)}
          onOpenPortalModal={() => setShowPortalModal(true)}
          onOpenCommandPalette={() => setShowCommandPalette(true)}
        />

        {/* Primary Navigation Tabs */}
        <Navigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          announcementsCount={announcements.length}
        />

        {/* Main View Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-8">
          <Suspense fallback={<TabLoadingFallback />}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === 'dashboard' && (
                  <Dashboard
                    onNavigate={setActiveTab}
                    onOpenIdModal={() => setShowIdModal(true)}
                    onOpenPortalModal={() => setShowPortalModal(true)}
                    onAskAi={handleAskAi}
                  />
                )}

                {activeTab === 'portal' && <CampusPortal onAskAi={handleAskAi} />}

                {activeTab === 'timetable' && <Timetable onAskAi={handleAskAi} />}

                {activeTab === 'attendance' && <Attendance onAskAi={handleAskAi} />}

                {activeTab === 'academics' && <AcademicPerformance onAskAi={handleAskAi} />}

                {activeTab === 'lostfound' && <LostAndFound onAskAi={handleAskAi} />}

                {activeTab === 'transport' && <Transport onAskAi={handleAskAi} />}

                {activeTab === 'borrowlend' && <BorrowAndLend onAskAi={handleAskAi} />}

                {activeTab === 'campusmap' && <CampusMap onAskAi={handleAskAi} />}

                {activeTab === 'aichatbot' && (
                  <AiChatbot
                    initialPrompt={aiPrompt}
                    onClearInitialPrompt={() => setAiPrompt('')}
                    onNavigate={setActiveTab}
                  />
                )}

                {activeTab === 'admin' && (
                  user?.role === 'ADMIN' ? (
                    <AdminPanel />
                  ) : (
                    <div className="rb-editorial-card p-8 rounded-3xl border border-red-500/30 shadow-xl text-center space-y-4 max-w-xl mx-auto my-12">
                      <div className="w-16 h-16 rounded-2xl bg-red-500/15 text-red-400 flex items-center justify-center mx-auto">
                        <ShieldAlert className="w-9 h-9" />
                      </div>
                      <h2 className="text-xl font-black text-white">Access Denied</h2>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        The Admin Portal is restricted to administrative accounts (<span className="font-mono font-bold text-red-400">role = &quot;ADMIN&quot;</span>). Your account is logged in as <strong className="uppercase font-bold text-white">{user?.role || 'GUEST'}</strong>.
                      </p>
                      <button
                        onClick={() => setActiveTab('dashboard')}
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md inline-flex items-center space-x-2 cursor-pointer"
                      >
                        <span>Return to Dashboard</span>
                      </button>
                    </div>
                  )
                )}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </main>

        {/* Footer (Desktop/Tablet) */}
        <footer className="hidden md:block bg-[#070A12]/90 backdrop-blur-xl border-t border-white/[0.08] py-4 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
            <span className="font-semibold text-slate-300">CampusConnect</span>
            <span className="text-slate-500">Student &amp; Faculty Portal</span>
          </div>
        </footer>

        {/* Modals & Quick Jump Palette */}
        <Suspense fallback={null}>
          {showIdModal && <StudentIdModal onClose={() => setShowIdModal(false)} />}
          {showPortalModal && <PortalModal onClose={() => setShowPortalModal(false)} onAskAi={handleAskAi} />}
        </Suspense>
        <CommandPalette
          isOpen={showCommandPalette}
          onClose={() => setShowCommandPalette(false)}
          onNavigate={setActiveTab}
          onOpenIdModal={() => setShowIdModal(true)}
          onOpenPortalModal={() => setShowPortalModal(true)}
          onAskAi={handleAskAi}
        />
        <OfflineIndicator />
        {!user && <LoginModal />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainAppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
