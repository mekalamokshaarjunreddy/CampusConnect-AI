import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ExternalLink,
  ChevronDown,
  QrCode,
  LogOut,
  ShieldCheck,
  Search
} from 'lucide-react';
import { CreditScoreBadge } from './CreditScoreBadge';
import { ShinyText } from './reactbits';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  onOpenIdModal: () => void;
  onOpenPortalModal: () => void;
  onOpenCommandPalette: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenIdModal, onOpenPortalModal, onOpenCommandPalette }) => {
  const {
    user,
    currentInstitution,
    logout
  } = useAuth();

  const [showUserDropdown, setShowUserDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#070A12]/85 backdrop-blur-xl border-b border-white/[0.08] shadow-md transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* Left: Brand & Permanently Locked Verified Institution */}
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center shrink-0 border border-white/15 shadow-xs bg-[#070B14]">
              <img
                src="/campusconnect-logo.jpg"
                alt="CampusConnect logo"
                className="w-full h-full object-cover select-none pointer-events-none"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-baseline">
                <ShinyText
                  text="CampusConnect"
                  variant="platinum"
                  className="text-base font-extrabold tracking-tight"
                />
              </div>

              {/* Clean Verified Institution Subtitle (unboxed) */}
              <div className="flex items-center space-x-1.5 mt-0.5 min-w-0">
                <ShieldCheck
                  className="w-3.5 h-3.5 text-emerald-400 shrink-0"
                  aria-label="Verified institution"
                />
                <span
                  className="text-xs font-medium truncate max-w-[150px] sm:max-w-[260px] text-left text-slate-300"
                  title={currentInstitution.name}
                >
                  {currentInstitution.name}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Quick Search, Tools, Digital ID & User Profile */}
          <div className="flex items-center space-x-2 sm:space-x-2.5 shrink-0">
            {/* Quick Jump Search (Ctrl+K / Cmd+K) */}
            <button
              onClick={onOpenCommandPalette}
              className="inline-flex items-center space-x-2 px-2.5 sm:px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium transition-colors text-slate-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              title="Quick Jump (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="hidden md:inline">Quick Jump</span>
              <kbd className="hidden xl:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white/[0.07] border border-white/10 rounded text-slate-400">
                ⌘K
              </kbd>
            </button>

            {/* Install Phone App Button */}
            <PWAInstallButton compact />

            {/* College Portal Link */}
            <button
              onClick={onOpenPortalModal}
              className="hidden lg:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold transition-colors text-slate-200 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              title="Open Official College Web Portal"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>College Portal</span>
            </button>

            {/* Digital ID Card Launcher */}
            <button
              onClick={onOpenIdModal}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] hover:from-[#1D4ED8] hover:to-[#3B82F6] text-white text-xs font-semibold transition-all shadow-xs border border-blue-400/30 whitespace-nowrap shrink-0 cursor-pointer"
              title="View Digital Student/Faculty ID Card & Profile"
            >
              <QrCode className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="hidden sm:inline">Digital ID</span>
            </button>

            {/* User Profile Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center space-x-2 pl-1.5 pr-2.5 py-1 rounded-full border border-white/10 hover:border-white/20 bg-white/[0.04] hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
                >
                  <img
                    src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-amber-400/50"
                  />
                  <div className="hidden sm:block text-left pr-1">
                    <span
                      className="text-xs font-bold block leading-tight max-w-[110px] truncate text-white"
                    >
                      {user.name}
                    </span>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider block ${
                        user.role === 'ADMIN'
                          ? 'text-amber-400'
                          : user.role === 'FACULTY'
                          ? 'text-purple-400'
                          : 'text-indigo-400'
                      }`}
                    >
                      {user.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showUserDropdown && (
                  <div
                    className="absolute right-0 mt-2 w-72 rounded-2xl shadow-[0_16px_36px_rgba(0,0,0,0.65)] border border-white/10 p-3.5 z-50 animate-in fade-in slide-in-from-top-2 bg-[#0E131F]/95 backdrop-blur-xl text-white"
                    onMouseLeave={() => setShowUserDropdown(false)}
                  >
                    {/* User Info Header */}
                    <div className="flex items-center space-x-3 pb-3 border-b border-white/10">
                      <img
                        src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-amber-400/50 shrink-0"
                      />
                      <div className="truncate">
                        <div className="text-sm font-bold text-white truncate">{user.name}</div>
                        <div className="text-xs font-mono text-slate-400 truncate">{user.email}</div>
                        <div className="text-[11px] font-semibold text-indigo-400 truncate mt-0.5">
                          {user.branchShortName ? `${user.branchShortName} (${user.branchCode || ''}) • ${user.yearOrDesignation || ''}` : (user.department || user.yearOrDesignation || '')}
                        </div>
                        <div className="mt-1">
                          <CreditScoreBadge
                            score={user.creditScore ?? 100}
                            totalLends={user.totalLends ?? 0}
                            totalBorrows={user.totalBorrows ?? 0}
                            isNewUser={((user.totalLends ?? 0) === 0 && (user.totalBorrows ?? 0) === 0)}
                            size="sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Profile Menu Actions */}
                    <div className="pt-2 space-y-1">
                      <button
                        onClick={() => {
                          onOpenIdModal();
                          setShowUserDropdown(false);
                        }}
                        className="w-full text-left px-2.5 py-2 text-xs hover:bg-white/10 rounded-xl flex items-center space-x-2 transition-colors font-medium text-slate-200 hover:text-white cursor-pointer"
                      >
                        <QrCode className="w-4 h-4 text-amber-400" />
                        <span>View Profile & Digital ID</span>
                      </button>

                      <button
                        onClick={() => {
                          logout();
                          setShowUserDropdown(false);
                        }}
                        className="w-full text-left px-2.5 py-2 text-xs hover:bg-red-500/15 text-red-400 hover:text-red-300 rounded-xl flex items-center space-x-2 transition-colors font-medium cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-red-400" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : null}

          </div>

        </div>
      </div>
    </header>
  );
};
