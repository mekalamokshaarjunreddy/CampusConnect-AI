import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Calendar as CalendarIcon,
  MapPin,
  UserCheck,
  Search,
  Users,
  Info,
  X,
  Bot
} from 'lucide-react';
import { getTimetable, Timetable as TimetableData, PeriodSlot } from '../data/timetables';

interface TimetableProps {
  onAskAi?: (prompt: string) => void;
}

type DayKey = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

const DAYS: { key: DayKey; label: string; full: string }[] = [
  { key: 'Monday', label: 'Mon', full: 'Monday' },
  { key: 'Tuesday', label: 'Tue', full: 'Tuesday' },
  { key: 'Wednesday', label: 'Wed', full: 'Wednesday' },
  { key: 'Thursday', label: 'Thu', full: 'Thursday' },
  { key: 'Friday', label: 'Fri', full: 'Friday' },
  { key: 'Saturday', label: 'Sat', full: 'Saturday' }
];

export const Timetable: React.FC<TimetableProps> = ({ onAskAi }) => {
  const { user, currentInstitution } = useAuth();

  // STEP 4: Auto-select Branch/Year/Semester/Section from student profile
  const defaultBranchCode = user?.branchCode || '42';
  const defaultYear = user?.academicYearNumber || 2;
  const defaultSemester = user?.semester || 1;
  const defaultSection = (user?.section || 'A').toUpperCase();

  const [selectedBranch, setSelectedBranch] = useState<string>(defaultBranchCode);
  const [selectedYear, setSelectedYear] = useState<number>(defaultYear);
  const [selectedSemester, setSelectedSemester] = useState<number>(defaultSemester);
  const [selectedSection, setSelectedSection] = useState<string>(defaultSection);

  const [selectedDayTab, setSelectedDayTab] = useState<DayKey | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCellModal, setSelectedCellModal] = useState<{
    day: DayKey;
    slot: PeriodSlot;
  } | null>(null);

  // STEP 3: Simple direct lookup function execution on every dropdown change
  const activeTimetable = useMemo<TimetableData | undefined>(() => {
    return getTimetable(selectedBranch, selectedYear, selectedSemester, selectedSection);
  }, [selectedBranch, selectedYear, selectedSemester, selectedSection]);

  return (
    <div className="space-y-6 pb-20">
      {/* Top Banner & Dropdowns */}
      <div className="p-6 rounded-2xl rb-editorial-card transition-all">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Header & Badges */}
          <div>
            <div className="flex items-center space-x-2.5">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs"
                style={{
                  backgroundColor: `${currentInstitution.accentColor || '#1E3A8A'}15`,
                  color: currentInstitution.accentColor || '#1E3A8A'
                }}
              >
                <CalendarIcon className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                  Timetable
                </h1>
                <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted, #64748b)' }}>
                  {activeTimetable
                    ? `${activeTimetable.branchName} • Section ${activeTimetable.section}`
                    : currentInstitution.name}
                </p>
              </div>
            </div>

            {/* Incharge & Room Info Pill */}
            {activeTimetable && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium">
                <span className="inline-flex items-center px-3 py-1 rounded-xl bg-slate-100 dark-theme:bg-slate-800 text-slate-700 dark-theme:text-slate-300 border border-slate-200 dark-theme:border-slate-700">
                  <UserCheck className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                  Class Incharge: <strong className="ml-1 font-bold">{activeTimetable.classIncharge}</strong>
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-xl bg-slate-100 dark-theme:bg-slate-800 text-slate-700 dark-theme:text-slate-300 border border-slate-200 dark-theme:border-slate-700">
                  <MapPin className="w-3.5 h-3.5 mr-1.5 text-blue-500" />
                  Room: <strong className="ml-1 font-bold">{activeTimetable.roomNo}</strong>
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-xl bg-amber-500/10 text-amber-700 dark-theme:text-amber-300 border border-amber-500/20 font-semibold">
                  {activeTimetable.branchName} ({activeTimetable.academicYearLabel} - {activeTimetable.semesterLabel})
                </span>
              </div>
            )}
          </div>

          {/* AI Assistant button */}
          {onAskAi && (
            <div className="flex items-center">
              <button
                type="button"
                onClick={() =>
                  onAskAi(
                    `Analyze my timetable for ${activeTimetable?.branchName || 'AI & ML'} Section ${selectedSection} and summarize my subjects and labs.`
                  )
                }
                className="px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center space-x-2 transition-all border bg-amber-500/10 text-amber-800 dark-theme:text-amber-300 border-amber-500/30 hover:bg-amber-500/20"
              >
                <Bot className="w-4 h-4 text-amber-500" />
                <span>Ask AI Schedule Advisor</span>
              </button>
            </div>
          )}
        </div>

        {/* STEP 4: Direct Dropdown Filter Controls */}
        <div className="mt-5 pt-4 border-t border-slate-200/60 dark-theme:border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* Branch Code Dropdown */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Branch / Discipline
            </label>
            <select
              value={selectedBranch}
              onChange={e => setSelectedBranch(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs font-bold border bg-slate-50 dark-theme:bg-slate-900 border-slate-200 dark-theme:border-slate-700 text-slate-800 dark-theme:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="42">AI & ML (Code 42)</option>
              <option value="45">AI & DS (Code 45)</option>
            </select>
          </div>

          {/* Year Dropdown */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Academic Year
            </label>
            <select
              value={selectedYear}
              onChange={e => setSelectedYear(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl text-xs font-bold border bg-slate-50 dark-theme:bg-slate-900 border-slate-200 dark-theme:border-slate-700 text-slate-800 dark-theme:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value={1}>I B.Tech (1st Year)</option>
              <option value={2}>II B.Tech (2nd Year)</option>
              <option value={3}>III B.Tech (3rd Year)</option>
              <option value={4}>IV B.Tech (4th Year)</option>
            </select>
          </div>

          {/* Semester Dropdown */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Semester
            </label>
            <select
              value={selectedSemester}
              onChange={e => setSelectedSemester(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl text-xs font-bold border bg-slate-50 dark-theme:bg-slate-900 border-slate-200 dark-theme:border-slate-700 text-slate-800 dark-theme:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value={1}>Semester I</option>
              <option value={2}>Semester II</option>
            </select>
          </div>

          {/* Section Selector */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Section
            </label>
            <div className="flex items-center space-x-1.5">
              {['A', 'B'].map(sec => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSelectedSection(sec)}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-black transition-all ${
                    selectedSection === sec
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-slate-100 dark-theme:bg-slate-800 text-slate-600 dark-theme:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  Sec {sec}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Day Filter Pills & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => setSelectedDayTab('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all whitespace-nowrap ${
              selectedDayTab === 'ALL'
                ? 'bg-slate-900 dark-theme:bg-white text-white dark-theme:text-slate-900 shadow-xs'
                : 'bg-white dark-theme:bg-slate-900 text-slate-600 dark-theme:text-slate-300 border border-slate-200 dark-theme:border-slate-800 hover:bg-slate-50'
            }`}
          >
            Full Week Grid
          </button>
          {DAYS.map(day => (
            <button
              key={day.key}
              onClick={() => setSelectedDayTab(day.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all whitespace-nowrap ${
                selectedDayTab === day.key
                  ? 'bg-slate-900 dark-theme:bg-white text-white dark-theme:text-slate-900 shadow-xs'
                  : 'bg-white dark-theme:bg-slate-900 text-slate-600 dark-theme:text-slate-300 border border-slate-200 dark-theme:border-slate-800 hover:bg-slate-50'
              }`}
            >
              {day.full}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search subject or instructor..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-white dark-theme:bg-slate-900 border border-slate-200 dark-theme:border-slate-800 text-slate-800 dark-theme:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Main Timetable Grid */}
      {activeTimetable ? (
        <div className="rounded-3xl border shadow-sm overflow-hidden bg-slate-900 border-slate-700/80">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left min-w-[900px]">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-700/80">
                  <th className="p-3 text-[11px] font-black uppercase tracking-wider text-slate-300 w-28 text-center sticky left-0 z-10 bg-slate-950 border-r border-slate-700/80">
                    Day / Period
                  </th>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(pNum => (
                    <th
                      key={pNum}
                      className="p-2.5 text-center border-l border-slate-700/60 min-w-[105px] bg-slate-950"
                    >
                      <div className="text-[11px] font-black text-white">
                        Period {pNum}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {DAYS.filter(d => selectedDayTab === 'ALL' || d.key === selectedDayTab).map(day => {
                  const daySlots = activeTimetable.schedule[day.key] || [];

                  return (
                    <tr key={day.key} className="hover:bg-slate-800/40 transition-colors">
                      {/* Sticky Day Label */}
                      <td className="p-3 text-center sticky left-0 z-10 bg-slate-900 border-r border-slate-800">
                        <div className="text-xs font-black text-white uppercase tracking-wider">
                          {day.label}
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium">{day.full}</div>
                      </td>

                      {/* 8 Periods */}
                      {daySlots.map(slot => {
                        const isLab = slot.subject.includes('LAB');
                        const isSpecial = ['Mentoring', 'Library', 'Sports', 'CRT', 'Seminar'].includes(slot.subject);

                        const isMatched =
                          searchQuery &&
                          (slot.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (slot.faculty && slot.faculty.toLowerCase().includes(searchQuery.toLowerCase())));

                        return (
                          <td
                            key={slot.period}
                            className={`p-2 border-l border-slate-800 align-top ${
                              isMatched ? 'ring-2 ring-amber-400' : ''
                            }`}
                          >
                            <div
                              onClick={() => setSelectedCellModal({ day: day.key, slot })}
                              className={`h-full min-h-[88px] p-2.5 rounded-2xl cursor-pointer transition-all flex flex-col justify-between group border ${
                                isLab
                                  ? 'bg-purple-950/40 hover:bg-purple-900/50 border-purple-500/30 text-purple-200'
                                  : isSpecial
                                  ? 'bg-emerald-950/40 hover:bg-emerald-900/50 border-emerald-500/30 text-emerald-200'
                                  : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60 text-slate-100'
                              }`}
                            >
                              <div>
                                <div className="text-[11px] font-black tracking-tight truncate text-white">
                                  {slot.subject}
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                                  {slot.time}
                                </div>
                              </div>

                              <div className="mt-2 pt-1.5 border-t border-slate-700/50 flex items-center justify-between text-[10px]">
                                <span className="truncate text-slate-300 font-semibold">
                                  {slot.faculty || 'Staff'}
                                </span>
                                <Info className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-1" />
                              </div>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center rounded-3xl bg-white dark-theme:bg-slate-900 border border-slate-200 dark-theme:border-slate-800 text-slate-500">
          No timetable data found for Branch Code "{selectedBranch}", Year {selectedYear}, Sem {selectedSemester}, Section {selectedSection}.
        </div>
      )}

      {/* Course & Faculty Mapping Table */}
      {activeTimetable && (
        <div
          className="p-6 rounded-3xl border shadow-sm backdrop-blur-xl"
          style={{
            backgroundColor: 'var(--theme-surface, #ffffff)',
            borderColor: 'var(--theme-border, #e2e8f0)',
            color: 'var(--theme-text-main, #0f172a)'
          }}
        >
          <div className="flex items-center space-x-2.5 mb-4">
            <Users className="w-5 h-5 text-amber-500" />
            <div>
              <h3 className="text-base font-bold tracking-tight">
                Instructional Faculty Mapping ({activeTimetable.branchName} - Section {activeTimetable.section})
              </h3>
              <p className="text-xs text-slate-400">
                Official assigned faculty for each course and laboratory module
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeTimetable.facultyMappings.map((map, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl border bg-white dark-theme:bg-slate-900 border-slate-200 dark-theme:border-slate-800 shadow-xs flex items-start justify-between gap-3 hover:border-slate-300 dark-theme:hover:border-slate-700 transition-all"
              >
                <div className="space-y-1.5 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-slate-100 dark-theme:bg-slate-800 text-slate-900 dark-theme:text-white border border-slate-200 dark-theme:border-slate-700">
                      {map.subjectCode}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg border ${
                        map.type === 'LAB'
                          ? 'bg-purple-100 text-purple-900 border-purple-300 dark-theme:bg-purple-950/80 dark-theme:text-purple-200 dark-theme:border-purple-800'
                          : map.type === 'SPECIAL'
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-300 dark-theme:bg-emerald-950/80 dark-theme:text-emerald-200 dark-theme:border-emerald-800'
                          : 'bg-blue-100 text-blue-900 border-blue-300 dark-theme:bg-blue-950/80 dark-theme:text-blue-200 dark-theme:border-blue-800'
                      }`}
                    >
                      {map.type}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-black text-slate-900 dark-theme:text-white pt-1 leading-snug">
                    {map.subjectName}
                  </div>
                  <div className="text-xs text-slate-900 dark-theme:text-slate-100 font-bold pt-1.5 flex items-center space-x-1.5 border-t border-slate-100 dark-theme:border-slate-800">
                    <UserCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="font-bold text-slate-900 dark-theme:text-slate-100">
                      {map.facultyName}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Period Details Modal */}
      {selectedCellModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div
            className="w-full max-w-md rounded-3xl border shadow-2xl p-6 transition-all bg-white dark-theme:bg-slate-900 border-slate-200 dark-theme:border-slate-800 text-slate-900 dark-theme:text-white"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-2.5">
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark-theme:text-amber-300 border border-amber-500/30">
                  {selectedCellModal.slot.subject}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {selectedCellModal.day} • Period {selectedCellModal.slot.period}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCellModal(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark-theme:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 className="text-lg font-black mt-3">{selectedCellModal.slot.subject}</h2>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark-theme:bg-slate-800/60 border border-slate-200 dark-theme:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    Faculty Instructor
                  </span>
                  <span className="font-bold text-slate-800 dark-theme:text-slate-200">
                    {selectedCellModal.slot.faculty || 'Assigned Instructor'}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark-theme:border-slate-700/60">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    Timing
                  </span>
                  <span className="font-mono font-bold text-slate-800 dark-theme:text-slate-200">
                    {selectedCellModal.slot.time}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark-theme:border-slate-700/60">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    Location / Room
                  </span>
                  <span className="font-bold text-slate-800 dark-theme:text-slate-200">
                    {selectedCellModal.slot.room || activeTimetable?.roomNo}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
