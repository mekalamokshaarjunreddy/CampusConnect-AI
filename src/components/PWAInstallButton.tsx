import React, { useState } from 'react';
import { Smartphone, Download, Share, MoreVertical, X, CheckCircle2, FolderGit2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Hide when already running as an installed standalone phone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 hover:text-emerald-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 hover:text-emerald-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
        title="Install CampusConnect as a Phone App"
      >
        {isInstallable ? (
          <Download className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
        ) : (
          <Smartphone className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
        )}
        <span className={compact ? 'hidden sm:inline' : ''}>
          {isInstallable ? 'Install App' : 'Phone App'}
        </span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0C121E] border border-white/15 p-6 shadow-2xl text-white space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center space-x-3">
                <img
                  src="/pwa-192x192.png"
                  alt="CampusConnect app icon"
                  className="w-11 h-11 rounded-xl border border-white/15 shrink-0"
                />
                <div>
                  <h3 className="text-base font-bold text-white">Install CampusConnect on Your Phone</h3>
                  <p className="text-xs text-slate-400">Works like a native app with offline support</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close install guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-3 text-xs text-slate-200">
                <div className="font-bold text-amber-300 flex items-center space-x-2">
                  <Share className="w-4 h-4" />
                  <span>iPhone / iPad (Safari)</span>
                </div>
                <ol className="space-y-2 list-decimal list-inside text-slate-300 leading-relaxed">
                  <li>Open this app link in <strong className="text-white">Safari</strong>.</li>
                  <li>Tap the <strong className="text-white">Share</strong> button at the bottom of Safari.</li>
                  <li>Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.</li>
                </ol>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-2 text-xs text-slate-200">
                  <div className="font-bold text-emerald-300 flex items-center space-x-2">
                    <MoreVertical className="w-4 h-4" />
                    <span>Android (Google Chrome / Edge)</span>
                  </div>
                  <ol className="space-y-1.5 list-decimal list-inside text-slate-300 leading-relaxed">
                    <li>Open this app in <strong className="text-white">Chrome</strong> on your phone.</li>
                    <li>Tap the <strong className="text-white">⋮ menu</strong> in the top-right corner.</li>
                    <li>Tap <strong className="text-white">Install app</strong> (or <strong className="text-white">Add to Home screen</strong>).</li>
                  </ol>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-2 text-xs text-slate-200">
                  <div className="font-bold text-blue-300 flex items-center space-x-2">
                    <Share className="w-4 h-4" />
                    <span>iPhone (Safari)</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Tap <strong className="text-white">Share</strong> → <strong className="text-white">Add to Home Screen</strong>.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center space-x-2 text-[11px] text-emerald-300/90 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Includes full-screen launch, app icon, and offline caching.</span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5 min-w-0">
                <FolderGit2 className="w-4 h-4 text-amber-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">Upload to GitHub</div>
                  <div className="text-[10px] text-slate-400 truncate">Ready-to-push Git repository (.zip)</div>
                </div>
              </div>
              <a
                href="/api/export-repository"
                download="campusconnect-repo.zip"
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-bold flex items-center space-x-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-950" />
                <span>Download ZIP</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
