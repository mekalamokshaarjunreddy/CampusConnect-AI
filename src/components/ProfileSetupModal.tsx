import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  UserCheck,
  Sparkles,
  Building,
  Calendar,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Hash,
  RefreshCw
} from 'lucide-react';
import { BRANCH_CODES, parseStudentRollNumber } from '../utils/rollParser';

const SAMPLE_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80'
];

interface ProfileSetupModalProps {
  onCompleted?: () => void;
  isEditing?: boolean;
}

export const ProfileSetupModal: React.FC<ProfileSetupModalProps> = ({ onCompleted, isEditing = false }) => {
  const { user, currentInstitution, updateUserProfile, syncRollNumberDetails } = useAuth();
  const { themeConfig } = useTheme();

  // Try parsing roll number from user's email or rollNumber
  const rollParsed = user?.email ? parseStudentRollNumber(user.email) : null;

  const [fullName, setFullName] = useState(user?.name && user.name !== 'Campus Member' ? user.name : '');
  const [department, setDepartment] = useState(user?.department || rollParsed?.branchFullName || 'Artificial Intelligence & Machine Learning');
  const [yearOrDesignation, setYearOrDesignation] = useState(user?.yearOrDesignation || rollParsed?.yearLabel || 'B.Tech / 2nd Year');
  const [section, setSection] = useState(user?.section || 'A');
  const [semester, setSemester] = useState(user?.semester || 1);
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatarUrl || SAMPLE_AVATARS[0]);
  const [errorMsg, setErrorMsg] = useState('');
  const [syncSuccessMsg, setSyncSuccessMsg] = useState('');

  // Update pre-filled values if rollParsed becomes available
  useEffect(() => {
    if (rollParsed) {
      if (!department || department === 'Computer Science & Engineering') {
        setDepartment(rollParsed.branchFullName);
      }
      if (!yearOrDesignation || yearOrDesignation === 'B.Tech / 3rd Year') {
        setYearOrDesignation(rollParsed.yearLabel);
      }
    }
  }, [rollParsed]);

  const handleManualSync = () => {
    const res = syncRollNumberDetails();
    if (res.success && res.user) {
      setDepartment(res.user.department);
      setYearOrDesignation(res.user.yearOrDesignation || 'B.Tech / 1st Year');
      setSyncSuccessMsg(res.message);
      setTimeout(() => setSyncSuccessMsg(''), 4000);
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name to complete your profile.');
      return;
    }

    updateUserProfile({
      name: fullName.trim(),
      department: department.trim(),
      yearOrDesignation: yearOrDesignation.trim(),
      section: section.trim().toUpperCase(),
      semester: Number(semester) || 1,
      avatarUrl: selectedAvatar,
      isProfileCompleted: true
    });

    if (onCompleted) {
      onCompleted();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-950">
      {/* Background Glow */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div
          className="absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl opacity-30 animate-pulse"
          style={{ backgroundColor: themeConfig.primaryColor }}
        />
        <div
          className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full blur-3xl opacity-30 animate-pulse"
          style={{ backgroundColor: themeConfig.accentColor }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />
      </div>

      <div className="w-full max-w-lg relative z-10">
        <div
          className="rounded-3xl border shadow-2xl p-6 sm:p-8 backdrop-blur-xl transition-all"
          style={{
            backgroundColor: 'var(--theme-surface, #ffffff)',
            borderColor: 'var(--theme-border, #e2e8f0)',
            color: 'var(--theme-text-main, #0f172a)'
          }}
        >
          {/* Header Banner */}
          <div className="text-center mb-6">
            <div
              className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center shadow-lg mb-3"
              style={{
                backgroundColor: currentInstitution.accentColor || '#1E3A8A'
              }}
            >
              <UserCheck className="w-9 h-9 text-amber-400" />
            </div>

            <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark-theme:text-emerald-400 border border-emerald-500/20 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-500" />
              Verified Institutional Account
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
              {isEditing ? 'Update Campus Profile' : 'Complete Your Profile'}
            </h1>
            <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--theme-text-muted, #64748b)' }}>
              Enter your real name and confirm your academic branch & year details
            </p>
          </div>

          {/* Roll Number & Parsed Branch Status Card */}
          {user?.email && (
            <div className="p-3.5 rounded-2xl border bg-slate-50 dark-theme:bg-slate-900 border-slate-200 dark-theme:border-slate-800 mb-5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-bold uppercase tracking-wider">Email / Roll No</span>
                <span className="font-mono font-bold text-slate-800 dark-theme:text-slate-200">{user.email}</span>
              </div>

              {rollParsed ? (
                <div className="pt-2 border-t border-slate-200/60 dark-theme:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-500/15 text-blue-700 dark-theme:text-blue-300">
                      Branch Code {rollParsed.branchCode}: {rollParsed.branchShortName}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-700 dark-theme:text-amber-300">
                      {rollParsed.shortYearLabel} ({rollParsed.admissionYear})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleManualSync}
                    className="text-[11px] font-semibold text-amber-600 dark-theme:text-amber-400 hover:underline flex items-center space-x-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Re-parse</span>
                  </button>
                </div>
              ) : (
                <div className="pt-2 border-t border-slate-200/60 dark-theme:border-slate-800 text-[11px] text-slate-500">
                  <span>Custom institution email detected. Please select your branch and academic year below.</span>
                </div>
              )}
            </div>
          )}

          {/* Sync Success Feedback */}
          {syncSuccessMsg && (
            <div className="p-3 mb-4 bg-emerald-500/15 text-emerald-700 dark-theme:text-emerald-300 rounded-2xl text-xs font-medium border border-emerald-500/30 flex items-center space-x-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>{syncSuccessMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name Input (Required) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Praneeth Kumar"
                  value={fullName}
                  onChange={e => {
                    setFullName(e.target.value);
                    setErrorMsg('');
                  }}
                  className="w-full px-4 py-3 rounded-2xl text-sm font-semibold border transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
                  style={{
                    backgroundColor: 'var(--theme-surface-subtle, #f8fafc)',
                    borderColor: errorMsg ? '#ef4444' : 'var(--theme-border, #e2e8f0)',
                    color: 'var(--theme-text-main, #0f172a)'
                  }}
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Your real name as it should appear on your Digital ID, Peer Handoffs, and Lost & Found posts.
              </p>
            </div>

            {/* Department / Branch Field */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                Branch / Academic Department
              </label>
              <div className="relative">
                <select
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl text-xs font-semibold border transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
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
            </div>

            {/* Academic Year, Semester & Section Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                  Year
                </label>
                <select
                  value={yearOrDesignation}
                  onChange={e => setYearOrDesignation(e.target.value)}
                  className="w-full px-3 py-3 rounded-2xl text-xs font-semibold border transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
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

              <div className="sm:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                  Semester
                </label>
                <select
                  value={semester}
                  onChange={e => setSemester(Number(e.target.value))}
                  className="w-full px-3 py-3 rounded-2xl text-xs font-semibold border transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
                  style={{
                    backgroundColor: 'var(--theme-surface-subtle, #f8fafc)',
                    borderColor: 'var(--theme-border, #e2e8f0)',
                    color: 'var(--theme-text-main, #0f172a)'
                  }}
                >
                  <option value={1}>Semester I</option>
                  <option value={2}>Semester II</option>
                </select>
              </div>

              <div className="sm:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                  Section
                </label>
                <select
                  value={section}
                  onChange={e => setSection(e.target.value)}
                  className="w-full px-3 py-3 rounded-2xl text-xs font-bold border transition-all focus:outline-none focus:ring-2 focus:ring-amber-500 text-center"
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

            {/* Avatar Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--theme-text-main, #0f172a)' }}>
                Select Profile Avatar
              </label>
              <div className="flex items-center space-x-3 overflow-x-auto py-1">
                {SAMPLE_AVATARS.map((avatar, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedAvatar(avatar)}
                    className={`relative rounded-full p-0.5 transition-all shrink-0 ${
                      selectedAvatar === avatar
                        ? 'ring-3 ring-amber-500 scale-110 shadow-md'
                        : 'opacity-70 hover:opacity-100 hover:scale-105'
                    }`}
                  >
                    <img
                      src={avatar}
                      alt={`Avatar ${idx + 1}`}
                      className="w-11 h-11 rounded-full object-cover"
                    />
                    {selectedAvatar === avatar && (
                      <div className="absolute -bottom-1 -right-1 bg-amber-500 text-slate-950 rounded-full p-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="p-3 bg-red-500/15 text-red-700 dark-theme:text-red-300 rounded-2xl text-xs font-medium border border-red-500/30 flex items-center space-x-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl font-black text-sm text-white shadow-lg transition-all flex items-center justify-center space-x-2 hover:opacity-95 active:scale-[0.99]"
              style={{
                backgroundColor: currentInstitution.accentColor || '#1E3A8A'
              }}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{isEditing ? 'Save Profile Changes' : 'Save Profile & Enter CampusConnect'}</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
