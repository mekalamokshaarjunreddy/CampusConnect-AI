import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Globe,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  Copy,
  Check,
  ArrowLeft,
  Lock,
  Maximize2,
  AlertTriangle,
  Sparkles
} from 'lucide-react';

interface CampusPortalProps {
  onAskAi?: (prompt: string) => void;
  onCloseModal?: () => void;
  isModalView?: boolean;
}

export const CampusPortal: React.FC<CampusPortalProps> = ({
  onAskAi,
  onCloseModal,
  isModalView = false
}) => {
  const { currentInstitution } = useAuth();
  const { currentTheme } = useTheme();

  const portalUrl = currentInstitution.officialPortalUrl || `https://${currentInstitution.domain}`;

  const [iframeKey, setIframeKey] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isBlocked, setIsBlocked] = useState<boolean>(false);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [loadTimedOut, setLoadTimedOut] = useState<boolean>(false);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Reset and start timeout whenever URL or reload key changes
  useEffect(() => {
    setIsLoading(true);
    setIsBlocked(false);
    setLoadTimedOut(false);

    // If iframe doesn't load within 7 seconds, it's typically blocked by X-Frame-Options or CSP headers
    const timer = setTimeout(() => {
      setLoadTimedOut(true);
    }, 7000);

    return () => clearTimeout(timer);
  }, [portalUrl, iframeKey]);

  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setIsBlocked(true);
  };

  const handleReload = () => {
    setIframeKey(prev => prev + 1);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(portalUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className={`flex flex-col w-full ${isModalView ? 'h-[78vh]' : 'h-[calc(100vh-12rem)] min-h-[580px]'} rounded-3xl border shadow-xl overflow-hidden transition-all`}
      style={{
        backgroundColor: 'var(--theme-surface, #ffffff)',
        borderColor: 'var(--theme-border, #e2e8f0)',
        color: 'var(--theme-text-main, #0f172a)'
      }}
    >
      {/* Top Browser / Portal Control Bar */}
      <div
        className="px-4 py-3 border-b flex flex-wrap items-center justify-between gap-3 shrink-0"
        style={{
          backgroundColor: 'var(--theme-surface-subtle, #f8fafc)',
          borderColor: 'var(--theme-border, #e2e8f0)'
        }}
      >
        {/* Left: Institution Branding & SSL Status */}
        <div className="flex items-center space-x-2.5 min-w-0">
          {onCloseModal && isModalView && (
            <button
              type="button"
              onClick={onCloseModal}
              className="p-1.5 rounded-xl hover:bg-black/5 dark-theme:hover:bg-white/5 transition-colors text-slate-500 mr-1"
              title="Return to App"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0 font-bold text-xs shadow-xs"
            style={{ backgroundColor: currentInstitution.accentColor || '#1E3A8A' }}
          >
            <Globe className="w-4 h-4 text-amber-400" />
          </div>

          <div className="truncate">
            <div className="flex items-center space-x-1.5">
              <span className="text-xs sm:text-sm font-black truncate" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                {currentInstitution.name}
              </span>
              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark-theme:text-emerald-400 border border-emerald-500/20 shrink-0">
                <Lock className="w-2.5 h-2.5 mr-0.5" />
                SSL Live
              </span>
            </div>
            <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted, #64748b)' }}>
              Official Institutional Web Services & Student ERP
            </p>
          </div>
        </div>

        {/* Center: Live URL Bar */}
        <div
          className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-xl border text-xs font-mono max-w-md w-full truncate"
          style={{
            backgroundColor: 'var(--theme-surface, #ffffff)',
            borderColor: 'var(--theme-border, #e2e8f0)',
            color: 'var(--theme-text-sub, #475569)'
          }}
        >
          <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
          <span className="truncate flex-1">{portalUrl}</span>
          <button
            type="button"
            onClick={handleCopyUrl}
            className="p-1 hover:text-amber-500 text-slate-400 transition-colors"
            title="Copy URL"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            type="button"
            onClick={handleReload}
            className="p-2 rounded-xl border hover:bg-black/5 dark-theme:hover:bg-white/5 text-xs font-semibold flex items-center space-x-1.5 transition-all"
            style={{
              borderColor: 'var(--theme-border, #e2e8f0)',
              color: 'var(--theme-text-sub, #475569)'
            }}
            title="Reload Portal Frame"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-amber-500' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <a
            href={portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black flex items-center space-x-1.5 shadow-xs transition-transform hover:scale-105"
            title="Open in External Browser Window"
          >
            <span>Open in Tab</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Security Fallback Notice Bar (If frame load is taking long or blocked) */}
      {(isBlocked || loadTimedOut) && (
        <div className="bg-amber-500/15 border-b border-amber-400/40 px-4 py-2.5 flex items-center justify-between text-xs text-amber-900 dark-theme:text-amber-200">
          <div className="flex items-center space-x-2 truncate">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark-theme:text-amber-400 shrink-0" />
            <span className="truncate">
              If the portal appears blank below, your college server prevents iframe embedding via security headers (<code className="font-mono font-bold">X-Frame-Options</code>).
            </span>
          </div>
          <a
            href={portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline shrink-0 ml-3 hover:text-amber-700 dark-theme:hover:text-amber-100 flex items-center space-x-1"
          >
            <span>Launch Directly</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {/* Embedded Live Iframe Viewport Container */}
      <div className="relative flex-1 w-full bg-slate-100 dark-theme:bg-slate-950 overflow-hidden">
        
        {/* Loading Indicator */}
        {isLoading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/90 dark-theme:bg-slate-900/90 backdrop-blur-xs space-y-4 p-6 text-center">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl border-4 border-amber-500/30 border-t-amber-500 animate-spin" />
              <Globe className="w-6 h-6 text-amber-500 absolute inset-0 m-auto animate-pulse" />
            </div>

            <div className="space-y-1 max-w-sm">
              <h3 className="text-sm font-bold" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                Connecting to {currentInstitution.name}
              </h3>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted, #64748b)' }}>
                Loading live institutional website into embedded workspace...
              </p>
              <div className="text-[11px] font-mono text-amber-600 dark-theme:text-amber-400 truncate pt-1">
                {portalUrl}
              </div>
            </div>
          </div>
        )}

        {/* If explicitly errored or blocked */}
        {isBlocked ? (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center space-y-5 bg-slate-50 dark-theme:bg-slate-900">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/15 text-amber-600 flex items-center justify-center ring-4 ring-amber-500/20 shadow-lg">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <div className="space-y-2 max-w-md">
              <h3 className="text-lg font-black" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                Portal Security Restriction Detected
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted, #64748b)' }}>
                This portal cannot be displayed directly inside an iframe due to your college&apos;s strict security policies (<code className="font-mono font-bold">X-Frame-Options: SAMEORIGIN / DENY</code>).
              </p>
            </div>

            <div
              className="p-4 rounded-2xl border max-w-md w-full text-left space-y-2 text-xs"
              style={{
                backgroundColor: 'var(--theme-surface, #ffffff)',
                borderColor: 'var(--theme-border, #e2e8f0)'
              }}
            >
              <div className="font-bold flex items-center space-x-1.5" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Standard Institutional Protection</span>
              </div>
              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--theme-text-muted, #64748b)' }}>
                Most major university ERPs block third-party iframe embedding to prevent clickjacking and protect student grade and payment sessions. You can open the real live website directly in one tap.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <a
                href={portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg transition-transform hover:scale-105 flex items-center justify-center space-x-2"
              >
                <span>Open Official Portal Directly</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={handleReload}
                className="w-full sm:w-auto px-4 py-3 rounded-2xl border text-xs font-bold hover:bg-black/5 dark-theme:hover:bg-white/5 transition-colors"
                style={{
                  borderColor: 'var(--theme-border, #e2e8f0)',
                  color: 'var(--theme-text-sub, #475569)'
                }}
              >
                Retry Embedding
              </button>
            </div>
          </div>
        ) : (
          /* Live Embedded IFrame */
          <iframe
            key={iframeKey}
            ref={iframeRef}
            src={portalUrl}
            title={`${currentInstitution.name} Live Web Portal`}
            className="w-full h-full border-0 bg-white"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            referrerPolicy="no-referrer"
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-downloads"
            allow="fullscreen; clipboard-read; clipboard-write"
          />
        )}
      </div>

      {/* Bottom Footer Bar */}
      <div
        className="px-4 py-2 border-t flex items-center justify-between text-[11px] shrink-0"
        style={{
          backgroundColor: 'var(--theme-surface-subtle, #f8fafc)',
          borderColor: 'var(--theme-border, #e2e8f0)',
          color: 'var(--theme-text-muted, #64748b)'
        }}
      >
        <div className="flex items-center space-x-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Connected to verified domain: <strong>@{currentInstitution.domain}</strong></span>
        </div>

        <div className="flex items-center space-x-3">
          <a
            href={portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline flex items-center space-x-1 text-amber-600 dark-theme:text-amber-400 font-semibold"
          >
            <span>External Window</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
