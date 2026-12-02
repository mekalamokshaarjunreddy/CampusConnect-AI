import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Calendar,
  MapPin,
  Megaphone,
  Search,
  Bus,
  Repeat,
  Bot,
  ChevronRight,
  Pin,
  Globe
} from 'lucide-react';
import { NavTab } from './Navigation';
import { DEMO_OVERALL_ATTENDANCE_PERCENTAGE } from './Attendance';
import { useAttendanceDemoMode } from '../utils/attendanceMode';
import {
  SpotlightCard,
  BlurText,
  CountUp,
  AnimatedContent,
  ClickSpark
} from './reactbits';

interface DashboardProps {
  onNavigate: (tab: NavTab) => void;
  onOpenIdModal: () => void;
  onOpenPortalModal: () => void;
  onAskAi?: (prompt: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onNavigate,
  onOpenIdModal: _onOpenIdModal,
  onOpenPortalModal: _onOpenPortalModal,
  onAskAi: _onAskAi
}) => {
  const { user, currentInstitution, announcements, timetable, attendanceRecords } = useAuth();
  const [selectedAnnCategory, setSelectedAnnCategory] = useState<string>('ALL');
  const [useDemoAttendance] = useAttendanceDemoMode();

  // Attendance calculation matching Attendance feature
  let overallPercentage: number | null = null;
  let hasAttendanceData = false;

  if (useDemoAttendance) {
    overallPercentage = DEMO_OVERALL_ATTENDANCE_PERCENTAGE;
    hasAttendanceData = true;
  } else {
    const userRoll = (user?.rollNumber || '').toLowerCase().trim();
    const userName = (user?.name || '').toLowerCase().trim();
    const userEmail = (user?.email || '').toLowerCase().trim();
    const userId = (user?.id || '').toLowerCase().trim();

    const studentRecords = attendanceRecords.filter(r => {
      const rRoll = (r.rollNumber || '').toLowerCase().trim();
      const rId = (r.studentId || '').toLowerCase().trim();
      const rName = (r.studentName || '').toLowerCase().trim();

      if (userRoll && rRoll && (userRoll === rRoll || userRoll.includes(rRoll) || rRoll.includes(userRoll))) {
        return true;
      }
      if (userId && rId && userId === rId) {
        return true;
      }
      if (userEmail && rRoll && userEmail.includes(rRoll)) {
        return true;
      }
      if (userRoll.includes('4512') || userEmail.includes('4512') || userName.includes('sai')) {
        return rRoll.includes('4512') || rId === 'stud-sai' || rName.includes('sai');
      }
      if (userRoll.includes('4285') || userEmail.includes('4285') || userName.includes('praneeth') || (!userRoll && !userId)) {
        return rRoll.includes('4285') || rId === 'stud-2' || rName.includes('praneeth') || rId === 'sample-student';
      }
      return false;
    });

    const totalHeld = studentRecords.length;
    const totalAttended = studentRecords.filter(r => r.status === 'PRESENT').length;
    hasAttendanceData = totalHeld > 0;
    overallPercentage = hasAttendanceData ? Math.round((totalAttended / totalHeld) * 100) : null;
  }

  // Filter announcements
  const filteredAnnouncements = announcements.filter(a => {
    if (selectedAnnCategory === 'ALL') return true;
    return a.category.toUpperCase() === selectedAnnCategory;
  });

  // Calculate ongoing / next class
  const daysMap = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = daysMap[new Date().getDay()];
  const todayClasses = timetable.filter(t => t.dayOfWeek === todayName);

  const quickModules = [
    {
      id: 'portal' as NavTab,
      title: 'Campus Portal',
      subtitle: 'Attendance, Marks & ERP',
      icon: Globe,
      iconClass: 'bg-amber-500/15 text-amber-300 border border-amber-400/20',
      spotlight: 'rgba(245, 158, 11, 0.16)',
      borderGlow: 'rgba(251, 191, 36, 0.4)'
    },
    {
      id: 'timetable' as NavTab,
      title: 'Timetable',
      subtitle: 'Classes & Rooms',
      icon: Calendar,
      iconClass: 'bg-blue-500/15 text-blue-300 border border-blue-400/20',
      spotlight: 'rgba(59, 130, 246, 0.16)',
      borderGlow: 'rgba(96, 165, 250, 0.4)'
    },
    {
      id: 'lostfound' as NavTab,
      title: 'Lost & Found',
      subtitle: 'Claim or Report',
      icon: Search,
      iconClass: 'bg-rose-500/15 text-rose-300 border border-rose-400/20',
      spotlight: 'rgba(244, 63, 94, 0.16)',
      borderGlow: 'rgba(251, 113, 133, 0.4)'
    },
    {
      id: 'transport' as NavTab,
      title: 'Transportation Availability',
      subtitle: 'Bus Timings & Routes',
      icon: Bus,
      iconClass: 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/20',
      spotlight: 'rgba(16, 185, 129, 0.16)',
      borderGlow: 'rgba(52, 211, 153, 0.4)'
    },
    {
      id: 'borrowlend' as NavTab,
      title: 'Borrow & Lend',
      subtitle: 'Peer Sharing',
      icon: Repeat,
      iconClass: 'bg-purple-500/15 text-purple-300 border border-purple-400/20',
      spotlight: 'rgba(168, 85, 247, 0.16)',
      borderGlow: 'rgba(192, 132, 252, 0.4)'
    },
    {
      id: 'campusmap' as NavTab,
      title: 'Campus Map',
      subtitle: 'Buildings & Paths',
      icon: MapPin,
      iconClass: 'bg-teal-500/15 text-teal-300 border border-teal-400/20',
      spotlight: 'rgba(20, 184, 166, 0.16)',
      borderGlow: 'rgba(45, 212, 191, 0.4)'
    }
  ];

  const attendanceSpotlight =
    overallPercentage === null || overallPercentage >= 75
      ? 'rgba(16, 185, 129, 0.18)'
      : overallPercentage >= 65
      ? 'rgba(245, 158, 11, 0.18)'
      : 'rgba(239, 68, 68, 0.18)';

  return (
    <div className="space-y-6 pb-8">
      {/* Hero Welcome Banner */}
      <SpotlightCard
        spotlightColor="rgba(59, 130, 246, 0.14)"
        borderGlowColor="rgba(253, 230, 138, 0.28)"
        className="rounded-2xl p-6 sm:p-7 text-white border border-white/[0.1] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)]"
        style={{
          background: `linear-gradient(135deg, rgba(23, 37, 84, 0.85) 0%, rgba(12, 18, 30, 0.96) 62%, rgba(15, 23, 42, 0.94) 100%)`
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <BlurText
              as="h1"
              text={`Welcome back, ${user?.name || 'Student'}`}
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight"
            />

            <p className="text-xs sm:text-sm text-slate-300 font-normal flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{user?.department || 'Academic Workspace'}</span>
              <span className="text-slate-600">·</span>
              <span>{user?.yearOrDesignation || 'Enrolled Student'}</span>
              {user?.rollNumber && (
                <>
                  <span className="text-slate-600">·</span>
                  <span>
                    Roll ID:{' '}
                    <span className="font-mono text-amber-300 font-semibold">
                      {user.rollNumber}
                    </span>
                  </span>
                </>
              )}
            </p>
          </div>

          {/* Live Attendance Percentage Stat Block */}
          <SpotlightCard
            as="button"
            onClick={() => onNavigate('attendance')}
            spotlightColor={attendanceSpotlight}
            borderGlowColor="rgba(255, 255, 255, 0.28)"
            className="shrink-0 bg-slate-950/60 hover:bg-slate-950/75 cursor-pointer backdrop-blur-md border border-white/15 rounded-2xl px-5 py-3.5 min-w-[190px] text-left shadow-sm"
            title="View detailed attendance"
          >
            {hasAttendanceData && overallPercentage !== null ? (
              <>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                    Overall Attendance
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      overallPercentage >= 75
                        ? 'bg-emerald-400'
                        : overallPercentage >= 65
                        ? 'bg-amber-400'
                        : 'bg-red-400'
                    }`}
                  />
                </div>
                <div className="flex items-baseline gap-2.5">
                  <CountUp
                    to={overallPercentage}
                    suffix="%"
                    className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                      overallPercentage >= 75
                        ? 'text-emerald-400'
                        : overallPercentage >= 65
                        ? 'text-amber-300'
                        : 'text-red-400'
                    }`}
                  />
                  <span className="text-xs text-slate-300 font-medium">
                    {overallPercentage >= 75
                      ? 'Eligible'
                      : overallPercentage >= 65
                      ? 'Warning'
                      : 'Shortage'}
                  </span>
                </div>
              </>
            ) : (
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 block mb-0.5">
                  Overall Attendance
                </span>
                <p className="text-xs text-slate-400 font-normal">
                  No attendance data yet
                </p>
              </div>
            )}
          </SpotlightCard>
        </div>
      </SpotlightCard>

      {/* Today's Schedule */}
      <AnimatedContent delay={0.04}>
        <div className="rb-editorial-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
              <h2 className="text-xs sm:text-sm font-bold text-slate-100 uppercase tracking-wider">
                Today&apos;s Schedule · {todayName}
              </h2>
            </div>
            <button
              onClick={() => onNavigate('timetable')}
              className="text-xs font-bold text-amber-300 hover:text-amber-200 flex items-center space-x-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <span>Full Timetable</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {todayClasses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {todayClasses.map(slot => (
                <SpotlightCard
                  key={slot.id}
                  spotlightColor={
                    slot.isCancelled ? 'rgba(239, 68, 68, 0.14)' : 'rgba(16, 185, 129, 0.12)'
                  }
                  borderGlowColor={
                    slot.isCancelled ? 'rgba(248, 113, 113, 0.35)' : 'rgba(255, 255, 255, 0.18)'
                  }
                  className={`p-4 rounded-xl border ${
                    slot.isCancelled
                      ? 'bg-red-950/35 border-red-500/30 text-red-100'
                      : 'bg-slate-900/60 border-white/[0.08] text-slate-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold font-mono text-amber-300">
                        {slot.courseCode}
                      </span>
                      <h3 className="text-sm font-bold text-white mt-0.5 truncate">
                        {slot.courseName}
                      </h3>
                    </div>
                    {slot.isCancelled ? (
                      <span className="text-[10px] text-red-300 font-bold uppercase tracking-wider shrink-0">
                        Cancelled
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono font-semibold text-emerald-300 shrink-0 tabular-nums">
                        {slot.startTime} - {slot.endTime}
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 text-xs text-slate-300 space-y-1">
                    <div className="flex items-center space-x-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {slot.building} ({slot.room})
                      </span>
                    </div>
                    <div className="text-slate-400 truncate">
                      Instructor: {slot.instructorName}
                    </div>
                  </div>

                  {slot.isCancelled && slot.cancellationNotice && (
                    <div className="mt-2 text-xs font-semibold text-red-200 bg-red-950/60 p-2 rounded-lg border border-red-500/25">
                      Notice: {slot.cancellationNotice}
                    </div>
                  )}
                </SpotlightCard>
              ))}
            </div>
          ) : (
            <div className="bg-slate-900/55 border border-white/[0.06] rounded-xl p-4 text-center text-slate-300 text-xs">
              No scheduled lectures for today ({todayName}). View full weekly schedule or explore campus tools below.
            </div>
          )}
        </div>
      </AnimatedContent>

      {/* Quick Access Modules Grid (with subtle React Bits Spotlight + tactile ClickSpark) */}
      <AnimatedContent delay={0.08}>
        <div>
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Campus Logistics &amp; Tools
          </h2>
          <ClickSpark sparkColor="#FDE68A" sparkRadius={16} sparkSize={6} sparkCount={7}>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
              {quickModules.map(mod => {
                const Icon = mod.icon;
                return (
                  <SpotlightCard
                    key={mod.id}
                    as="button"
                    onClick={() => onNavigate(mod.id)}
                    spotlightColor={mod.spotlight}
                    borderGlowColor={mod.borderGlow}
                    className="p-4 rb-editorial-card rounded-2xl text-left group cursor-pointer hover:-translate-y-0.5"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl ${mod.iconClass} flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-150`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-sm font-bold text-white leading-snug">
                      {mod.title}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {mod.subtitle}
                    </div>
                  </SpotlightCard>
                );
              })}

              {/* Featured AI Assistant Spotlight Card */}
              <SpotlightCard
                as="button"
                onClick={() => onNavigate('aichatbot')}
                spotlightColor="rgba(255, 255, 255, 0.24)"
                borderGlowColor="rgba(254, 243, 199, 0.7)"
                className="p-4 bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-slate-950 rounded-2xl text-left group shadow-lg border border-amber-300/60 cursor-pointer hover:-translate-y-0.5"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-950 text-amber-300 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-150 shadow-sm">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="text-sm font-extrabold text-slate-950 leading-snug">
                  AI Assistant
                </div>
                <div className="text-[11px] text-slate-900/85 font-semibold mt-0.5">
                  24/7 Campus Q&amp;A
                </div>
              </SpotlightCard>
            </div>
          </ClickSpark>
        </div>
      </AnimatedContent>

      {/* Official Campus Bulletins & Announcements */}
      <AnimatedContent delay={0.12}>
        <div className="rb-editorial-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-white/[0.08]">
            <div className="flex items-center space-x-2">
              <Megaphone className="w-5 h-5 text-amber-400 shrink-0" />
              <h2 className="text-base font-bold text-white">
                Official Campus Bulletins &amp; Announcements
              </h2>
            </div>

            {/* Category Filter */}
            <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar">
              {['ALL', 'ACADEMIC', 'EVENT', 'EMERGENCY', 'GENERAL'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedAnnCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedAnnCategory === cat
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredAnnouncements.length > 0 ? (
              filteredAnnouncements.map(ann => (
                <SpotlightCard
                  key={ann.id}
                  spotlightColor={
                    ann.isPinned ? 'rgba(245, 158, 11, 0.14)' : 'rgba(59, 130, 246, 0.11)'
                  }
                  borderGlowColor={
                    ann.isPinned ? 'rgba(251, 191, 36, 0.35)' : 'rgba(255, 255, 255, 0.18)'
                  }
                  className={`p-4 rounded-xl border ${
                    ann.isPinned
                      ? 'bg-amber-950/25 border-amber-500/30'
                      : 'bg-slate-900/55 border-white/[0.08]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center space-x-2">
                      {ann.isPinned && (
                        <span className="inline-flex items-center space-x-1 font-bold text-amber-300 uppercase tracking-wider">
                          <Pin className="w-3 h-3" />
                          <span>Pinned</span>
                        </span>
                      )}
                      {ann.isPinned && <span className="text-slate-600">·</span>}
                      <span className="font-bold uppercase tracking-wider text-blue-300">
                        {ann.category}
                      </span>
                    </div>
                    <span className="text-slate-400 font-mono tabular-nums">
                      {new Date(ann.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white mt-2">
                    {ann.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {ann.content}
                  </p>

                  <div className="mt-3 text-[11px] text-slate-400 font-medium">
                    Posted by <strong className="text-slate-200">{ann.authorName}</strong> · {ann.authorRole}
                  </div>
                </SpotlightCard>
              ))
            ) : (
              <div className="col-span-full p-8 text-center text-slate-400 text-xs">
                No announcements match the selected category.
              </div>
            )}
          </div>
        </div>
      </AnimatedContent>
    </div>
  );
};
