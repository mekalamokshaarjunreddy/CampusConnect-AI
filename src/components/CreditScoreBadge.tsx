import React, { useState } from 'react';
import { ShieldCheck, Info, Award, AlertTriangle } from 'lucide-react';

interface CreditScoreBadgeProps {
  score?: number;
  totalLends?: number;
  totalBorrows?: number;
  isNewUser?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
}

export const CreditScoreBadge: React.FC<CreditScoreBadgeProps> = ({
  score = 100,
  totalLends = 0,
  totalBorrows = 0,
  isNewUser,
  size = 'md',
  showDetails = false
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  // If user has 0 lends & 0 borrows and hasn't changed from 100 base score
  const isNew = isNewUser !== undefined ? isNewUser : (totalLends === 0 && totalBorrows === 0 && score === 100);

  let badgeColor = 'bg-blue-50 text-blue-800 border-blue-200';
  let badgeIconColor = 'text-blue-600';
  let tierLabel = 'Verified Member';

  if (isNew) {
    badgeColor = 'bg-slate-100 text-slate-700 border-slate-200';
    badgeIconColor = 'text-slate-500';
    tierLabel = 'New Member';
  } else if (score >= 120) {
    badgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-300';
    badgeIconColor = 'text-emerald-600';
    tierLabel = 'High Trust Peer';
  } else if (score >= 100) {
    badgeColor = 'bg-sky-50 text-sky-800 border-sky-200';
    badgeIconColor = 'text-sky-600';
    tierLabel = 'Good Standing';
  } else if (score >= 80) {
    badgeColor = 'bg-amber-50 text-amber-800 border-amber-300';
    badgeIconColor = 'text-amber-600';
    tierLabel = 'Fair Standing';
  } else {
    badgeColor = 'bg-rose-50 text-rose-800 border-rose-300';
    badgeIconColor = 'text-rose-600';
    tierLabel = 'Caution / Low Score';
  }

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2'
  }[size];

  return (
    <div className="relative inline-flex items-center">
      <div
        id="credit-score-badge"
        className={`inline-flex items-center font-bold rounded-lg border shadow-2xs transition-all ${badgeColor} ${sizeClasses}`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {score < 80 && !isNew ? (
          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
        ) : (
          <ShieldCheck className={`w-3.5 h-3.5 ${badgeIconColor}`} />
        )}
        
        <span>{tierLabel}</span>
        <span className="font-extrabold px-1.5 py-0.2 bg-white/80 rounded-md text-[11px] shadow-2xs">
          {score} pts
        </span>

        {showDetails && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowTooltip(!showTooltip);
            }}
            className="text-slate-400 hover:text-slate-600 ml-0.5 focus:outline-none"
            title="View credit score breakdown"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {showTooltip && (
        <div
          id="credit-score-tooltip"
          className="absolute bottom-full left-0 mb-2 w-64 p-3 bg-slate-900 text-white rounded-xl shadow-xl text-xs z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-center space-x-1.5 font-bold text-slate-100 border-b border-slate-800 pb-1.5 mb-1.5">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Campus Trust & Credit System</span>
          </div>
          <div className="space-y-1 text-[11px] text-slate-300">
            <div className="flex justify-between">
              <span>Base Starting Score:</span>
              <strong className="text-white">100 pts</strong>
            </div>
            <div className="flex justify-between text-emerald-400">
              <span>Successful Lending Return:</span>
              <strong>+10 pts</strong>
            </div>
            <div className="flex justify-between text-sky-400">
              <span>On-Time Borrow Return:</span>
              <strong>+5 pts</strong>
            </div>
            <div className="flex justify-between text-rose-400">
              <span>Overdue / Problem Report:</span>
              <strong>-15 pts</strong>
            </div>
          </div>
          <div className="mt-2 pt-1.5 border-t border-slate-800 text-[10px] text-slate-400">
            Handoffs and returns are verified via dynamic in-person QR scans.
          </div>
        </div>
      )}
    </div>
  );
};
