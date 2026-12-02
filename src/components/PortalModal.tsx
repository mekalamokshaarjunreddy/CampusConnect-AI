import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { CampusPortal } from './CampusPortal';
import { Globe, X, ExternalLink } from 'lucide-react';

interface PortalModalProps {
  onClose: () => void;
  onAskAi?: (prompt: string) => void;
}

export const PortalModal: React.FC<PortalModalProps> = ({ onClose, onAskAi }) => {
  const { currentInstitution } = useAuth();
  const { currentTheme } = useTheme();

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-hidden">
      <div
        className="rounded-3xl max-w-5xl w-full p-3 sm:p-5 shadow-2xl border flex flex-col h-[90vh] animate-in fade-in zoom-in-95 transition-colors overflow-hidden"
        style={{
          backgroundColor: 'var(--theme-surface, #ffffff)',
          borderColor: 'var(--theme-border, #e2e8f0)',
          color: 'var(--theme-text-main, #0f172a)'
        }}
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between pb-3 border-b shrink-0" style={{ borderColor: 'var(--theme-border, #e2e8f0)' }}>
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-500/15 text-amber-500 rounded-xl">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black truncate max-w-sm sm:max-w-lg" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                {currentInstitution.name}
              </h2>
              <p className="text-xs truncate" style={{ color: 'var(--theme-text-muted, #64748b)' }}>
                Live Institutional Web Portal & Official Campus ERP
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-black/5 dark-theme:hover:bg-white/5 transition-colors"
              style={{ color: 'var(--theme-text-muted, #64748b)' }}
              title="Close Portal Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Embedded Campus Portal View */}
        <div className="flex-1 min-h-0 pt-3">
          <CampusPortal
            isModalView={true}
            onCloseModal={onClose}
            onAskAi={onAskAi}
          />
        </div>
      </div>
    </div>
  );
};

