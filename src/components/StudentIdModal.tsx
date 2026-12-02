import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  QrCode,
  User as UserIcon,
  Sparkles,
  ShieldCheck,
  Edit3,
  RefreshCw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { CreditScoreBadge } from './CreditScoreBadge';
import { BRANCH_CODES, parseStudentRollNumber } from '../utils/rollParser';

interface StudentIdModalProps {
  onClose: () => void;
}

const SAMPLE_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80'
];

export const StudentIdModal: React.FC<StudentIdModalProps> = ({ onClose }) => {
  const { user, currentInstitution, updateUserProfile, syncRollNumberDetails } = useAuth();
  const [activeView, setActiveView] = useState<'id' | 'edit'>('id');

  // Edit Profile form state
  const rollParsed = user?.email ? parseStudentRollNumber(user.email) : null;
  const [editName, setEditName] = useState(user?.name || '');
  const [editDept, setEditDept] = useState(user?.department || 'Artificial Intelligence & Machine Learning');
  const [editYear, setEditYear] = useState(user?.yearOrDesignation || 'B.Tech / 2nd Year');
  const [editSection, setEditSection] = useState(user?.section || 'A');
  const [editAvatar, setEditAvatar] = useState(user?.avatarUrl || SAMPLE_AVATARS[0]);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      setFeedbackMsg({ type: 'error', text: 'Please enter your name.' });
      return;
    }

    updateUserProfile({
      name: editName.trim(),
      department: editDept.trim(),
      yearOrDesignation: editYear.trim(),
      section: editSection.trim().toUpperCase(),
      avatarUrl: editAvatar,
      isProfileCompleted: true
    });

    setFeedbackMsg({ type: 'success', text: 'Profile updated successfully!' });
    setTimeout(() => {
      setActiveView('id');
      setFeedbackMsg(null);
    }, 1200);
  };

  const handleSyncRoll = () => {
    const res = syncRollNumberDetails();
    if (res.success && res.user) {
      setEditDept(res.user.department);
      setEditYear(res.user.yearOrDesignation || 'B.Tech / 1st Year');
      setFeedbackMsg({ type: 'success', text: res.message });
    } else {
      setFeedbackMsg({ type: 'error', text: res.message });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className="rounded-3xl max-w-lg w-full p-6 shadow-2xl border relative overflow-hidden space-y-4 animate-in fade-in zoom-in-95 transition-colors"
        style={{
          backgroundColor: 'var(--theme-surface, #ffffff)',
          borderColor: 'var(--theme-border, #e2e8f0)',
          color: 'var(--theme-text-main, #0f172a)'
        }}
      >
        {/* Navigation Tabs between ID Card, Edit Profile, and Theme */}
        <div
          className="flex items-center justify-center p-1 rounded-2xl border"
          style={{
            backgroundColor: 'var(--theme-surface-subtle, #f1f5f9)',
            borderColor: 'var(--theme-border, #e2e8f0)'
          }}
        >
          <button
            onClick={() => {
              setActiveView('id');
              setFeedbackMsg(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 ${
              activeView === 'id' ? 'shadow-xs font-black' : 'opacity-70 hover:opacity-100'
            }`}
            style={{
              backgroundColor: activeView === 'id' ? 'var(--theme-surface, #ffffff)' : 'transparent',
              color: 'var(--theme-text-main, #0f172a)'
            }}
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span>ID Card</span>
          </button>

          <button
            onClick={() => {
              setActiveView('edit');
              setFeedbackMsg(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 ${
              activeView === 'edit' ? 'shadow-xs font-black' : 'opacity-70 hover:opacity-100'
            }`}
            style={{
              backgroundColor: activeView === 'edit' ? 'var(--theme-surface, #ffffff)' : 'transparent',
              color: 'var(--theme-text-main, #0f172a)'
            }}
          >
            <Edit3 className="w-3.5 h-3.5 text-blue-500" />
            <span>Edit Profile</span>
          </button>
        </div>

        {/* Feedback Alert */}
        {feedbackMsg && (
          <div
            className={`p-3 rounded-2xl text-xs font-semibold border flex items-center space-x-2 animate-in fade-in ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-500/15 text-emerald-700 dark-theme:text-emerald-300 border-emerald-500/30'
                : 'bg-red-500/15 text-red-700 dark-theme:text-red-300 border-red-500/30'
            }`}
          >
            {feedbackMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* View 1: Digital ID Card */}
        {activeView === 'id' && (
          <>
            {/* Card Header */}
            <div
              className="rounded-2xl p-4 text-white text-center shadow-md relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${currentInstitution.accentColor || '#1E3A8A'} 0%, #0F172A 100%)`
              }}
            >
              <div className="flex items-center justify-center space-x-2">
                <img
                  src="/campusconnect-logo.jpg"
                  alt="CampusConnect logo"
                  className="w-7 h-7 mr-1 object-cover rounded-lg select-none"
                />
                <span className="text-sm font-extrabold uppercase tracking-wider">
                  {currentInstitution.name}
                </span>
              </div>
              <div className="text-[10px] font-semibold tracking-widest text-amber-300 uppercase mt-0.5">
                OFFICIAL DIGITAL IDENTIFICATION
              </div>
            </div>

            {/* User Photo & Info */}
            <div className="text-center space-y-2">
              <img
                src={user?.avatarUrl || SAMPLE_AVATARS[0]}
                alt={user?.name}
                className="w-20 h-20 rounded-full object-cover mx-auto ring-4 ring-amber-400 shadow-md"
              />

              <div>
                <h2 className="text-base font-bold" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                  {user?.name || 'Campus Member'}
                </h2>
                <div className="text-xs font-semibold" style={{ color: 'var(--theme-text-sub, #475569)' }}>
                  {user?.department || 'Department of Artificial Intelligence'}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--theme-text-muted, #64748b)' }}>
                  {user?.yearOrDesignation || 'B.Tech / 2nd Year'}
                </div>
              </div>
            </div>

            {/* ID Specs Grid */}
            <div
              className="p-3 rounded-2xl border text-xs space-y-1.5 font-mono"
              style={{
                backgroundColor: 'var(--theme-surface-subtle, #f8fafc)',
                borderColor: 'var(--theme-border, #e2e8f0)'
              }}
            >
              <div className="flex items-center justify-between">
                <span style={{ color: 'var(--theme-text-muted, #64748b)' }}>ID NUMBER:</span>
                <strong style={{ color: 'var(--theme-text-main, #0f172a)' }}>{user?.rollNumber}</strong>
              </div>
              {user?.branchShortName && (
                <div className="flex items-center justify-between">
                  <span style={{ color: 'var(--theme-text-muted, #64748b)' }}>BRANCH & SECTION:</span>
                  <strong className="text-blue-600 dark-theme:text-blue-400">
                    {user.branchShortName} ({user.branchCode || 'N/A'}) • Sec {user.section || 'A'}
                  </strong>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span style={{ color: 'var(--theme-text-muted, #64748b)' }}>STATUS:</span>
                <span className="text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  VERIFIED ACTIVE
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ color: 'var(--theme-text-muted, #64748b)' }}>ROLE:</span>
                <strong style={{ color: 'var(--theme-text-main, #0f172a)' }}>{user?.role}</strong>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-200/50">
                <span style={{ color: 'var(--theme-text-muted, #64748b)' }}>PEER TRUST:</span>
                <CreditScoreBadge
                  score={user?.creditScore ?? 100}
                  totalLends={user?.totalLends ?? 0}
                  totalBorrows={user?.totalBorrows ?? 0}
                  isNewUser={((user?.totalLends ?? 0) === 0 && (user?.totalBorrows ?? 0) === 0)}
                  size="sm"
                />
              </div>
            </div>

            {/* QR Code */}
            <div
              className="p-3 rounded-2xl border flex flex-col items-center justify-center"
              style={{
                backgroundColor: 'var(--theme-surface, #ffffff)',
                borderColor: 'var(--theme-border, #e2e8f0)'
              }}
            >
              <div className="p-2 bg-white rounded-xl shadow-xs">
                <QrCode className="w-20 h-20 text-slate-900" />
              </div>
              <span className="text-[10px] font-mono mt-1.5" style={{ color: 'var(--theme-text-muted, #64748b)' }}>
                Valid for Library, Gate & Transit Scanner
              </span>
            </div>
          </>
        )}

        {/* View 2: Edit Profile & Roll Sync */}
        {activeView === 'edit' && (
          <form onSubmit={handleSaveProfile} className="space-y-3.5 text-left max-h-[60vh] overflow-y-auto pr-1">
            <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: 'var(--theme-border, #e2e8f0)' }}>
              <div>
                <h3 className="text-sm font-bold" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                  Edit Student Profile
                </h3>
                <p className="text-[11px]" style={{ color: 'var(--theme-text-muted, #64748b)' }}>
                  Update your real name or re-sync branch code from your roll number
                </p>
              </div>

              {rollParsed && (
                <button
                  type="button"
                  onClick={handleSyncRoll}
                  className="px-2.5 py-1 text-[11px] font-bold rounded-xl border bg-amber-500/10 text-amber-600 dark-theme:text-amber-400 border-amber-500/20 hover:bg-amber-500/20 flex items-center space-x-1 transition-colors"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Re-sync Roll</span>
                </button>
              )}
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                Full Name
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={e => setEditName(e.target.value)}
                placeholder="e.g. Praneeth Kumar"
                className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
                style={{
                  backgroundColor: 'var(--theme-surface-subtle, #f8fafc)',
                  borderColor: 'var(--theme-border, #e2e8f0)',
                  color: 'var(--theme-text-main, #0f172a)'
                }}
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                Department / Branch
              </label>
              <select
                value={editDept}
                onChange={e => setEditDept(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
                style={{
                  backgroundColor: 'var(--theme-surface-subtle, #f8fafc)',
                  borderColor: 'var(--theme-border, #e2e8f0)',
                  color: 'var(--theme-text-main, #0f172a)'
                }}
              >
                {Object.values(BRANCH_CODES).map(b => (
                  <option key={b.code} value={b.fullName}>
                    {b.shortName} - {b.fullName} (Code: {b.code})
                  </option>
                ))}
                <option value="School of Business & Management">MBA / Business Management</option>
                <option value="Basic Sciences & Humanities">Sciences & Humanities</option>
                <option value="Other Department">Other Department</option>
              </select>
            </div>

            {/* Academic Year & Section */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                  Academic Year
                </label>
                <select
                  value={editYear}
                  onChange={e => setEditYear(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
                  style={{
                    backgroundColor: 'var(--theme-surface-subtle, #f8fafc)',
                    borderColor: 'var(--theme-border, #e2e8f0)',
                    color: 'var(--theme-text-main, #0f172a)'
                  }}
                >
                  <option value="B.Tech / 1st Year">1st Year</option>
                  <option value="B.Tech / 2nd Year">2nd Year</option>
                  <option value="B.Tech / 3rd Year">3rd Year</option>
                  <option value="B.Tech / 4th Year">4th Year</option>
                  <option value="Faculty / Associate Professor">Faculty</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                  Assigned Section
                </label>
                <select
                  value={editSection}
                  onChange={e => setEditSection(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl text-xs font-bold border transition-all focus:outline-none focus:ring-2 focus:ring-amber-500 text-center"
                  style={{
                    backgroundColor: 'var(--theme-surface-subtle, #f8fafc)',
                    borderColor: 'var(--theme-border, #e2e8f0)',
                    color: 'var(--theme-text-main, #0f172a)'
                  }}
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                  <option value="D">Section D</option>
                </select>
              </div>
            </div>

            {/* Avatar Selection */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                Choose Avatar
              </label>
              <div className="flex items-center space-x-2 py-1 overflow-x-auto">
                {SAMPLE_AVATARS.map((avatar, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setEditAvatar(avatar)}
                    className={`relative rounded-full p-0.5 transition-all shrink-0 ${
                      editAvatar === avatar ? 'ring-2 ring-amber-500 scale-110' : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={avatar} alt={`Avatar ${idx + 1}`} className="w-9 h-9 rounded-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setActiveView('id')}
                className="px-4 py-2 text-xs font-bold rounded-xl border opacity-70 hover:opacity-100"
                style={{
                  borderColor: 'var(--theme-border, #e2e8f0)',
                  color: 'var(--theme-text-main, #0f172a)'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold rounded-xl text-white shadow-md hover:opacity-95"
                style={{ backgroundColor: currentInstitution.accentColor || '#1E3A8A' }}
              >
                Save Changes
              </button>
            </div>
          </form>
        )}

        {/* Footer actions */}
        <div
          className="flex items-center justify-between pt-3 border-t"
          style={{ borderColor: 'var(--theme-border, #e2e8f0)' }}
        >
          <div className="flex items-center space-x-1 text-[11px] font-medium" style={{ color: 'var(--theme-text-muted, #64748b)' }}>
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>
              {activeView === 'id'
                ? 'Official Campus Identification'
                : 'Changes saved to profile & session'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold text-white transition-opacity hover:opacity-90 shadow-sm"
            style={{
              backgroundColor: currentInstitution.accentColor || '#1E3A8A'
            }}
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
