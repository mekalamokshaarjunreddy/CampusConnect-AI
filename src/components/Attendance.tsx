import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { AttendanceRecord } from '../types';
import { 
  UserCheck, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Award, 
  Users, 
  Save, 
  Clock, 
  BookOpen, 
  ShieldCheck, 
  Check, 
  X, 
  User,
  Sparkles,
  Filter
} from 'lucide-react';
import { SpotlightCard, CountUp } from './reactbits';
import { useAttendanceDemoMode } from '../utils/attendanceMode';

interface AttendanceProps {
  onAskAi: (prompt: string) => void;
}

// ============================================================================
// TEMPORARY DEMO ATTENDANCE DISPLAY DATA
// (Easily removable: set USE_DEMO_ATTENDANCE_DISPLAY = false to use live records)
// ============================================================================
export const USE_DEMO_ATTENDANCE_DISPLAY = true;
export const DEMO_OVERALL_ATTENDANCE_PERCENTAGE = 88;

export interface SubjectAttendanceItem {
  code: string;
  subjectName: string;
  held: number;
  attended: number;
  percentage: number;
  status: 'ELIGIBLE' | 'WARNING' | 'SHORTAGE';
  records?: AttendanceRecord[];
}

export const DEMO_ATTENDANCE_SUBJECTS: SubjectAttendanceItem[] = [
  {
    code: 'CS201',
    subjectName: 'JAVA (Java Programming)',
    held: 40,
    attended: 37,
    percentage: 92, // 37/40 (92%)
    status: 'ELIGIBLE'
  },
  {
    code: 'CS202',
    subjectName: 'DBMS (Database Management Systems)',
    held: 40,
    attended: 35,
    percentage: 87, // 35/40 (87%)
    status: 'ELIGIBLE'
  },
  {
    code: 'BS201',
    subjectName: 'DMGT (Discrete Mathematics & Graph Theory)',
    held: 40,
    attended: 33,
    percentage: 82, // 33/40 (82%)
    status: 'ELIGIBLE'
  },
  {
    code: 'AI201',
    subjectName: 'AI (Artificial Intelligence)',
    held: 40,
    attended: 38,
    percentage: 95, // 38/40 (95%)
    status: 'ELIGIBLE'
  },
  {
    code: 'MC201',
    subjectName: 'ES (Environmental Science)',
    held: 40,
    attended: 36,
    percentage: 90, // 36/40 (90%)
    status: 'ELIGIBLE'
  },
  {
    code: 'MC202',
    subjectName: 'UHV (Universal Human Values)',
    held: 40,
    attended: 34,
    percentage: 85, // 34/40 (85%)
    status: 'ELIGIBLE'
  }
];

export const Attendance: React.FC<AttendanceProps> = ({ onAskAi }) => {
  const { user, institutionalTimetables, attendanceRecords, saveAttendanceRecords } = useAuth();
  const [useDemoAttendance, setUseDemoAttendance] = useAttendanceDemoMode();

  const isFacultyOrAdmin = user?.role === 'FACULTY' || user?.role === 'ADMIN';

  // Faculty state for marking attendance
  const [selectedTimetableId, setSelectedTimetableId] = useState<string>(
    institutionalTimetables[0]?.id || ''
  );
  const [selectedDay, setSelectedDay] = useState<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'>('Mon');
  const [selectedPeriodIndex, setSelectedPeriodIndex] = useState<number>(0);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [studentAttendanceMap, setStudentAttendanceMap] = useState<Record<string, 'PRESENT' | 'ABSENT'>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const activeTimetable = institutionalTimetables.find(t => t.id === selectedTimetableId) || institutionalTimetables[0];

  // Get period and subject for faculty marking
  const daySchedule = activeTimetable?.scheduleGrid[selectedDay] || [];
  const currentCell = daySchedule[selectedPeriodIndex];

  // Sample student roster for the selected section
  const sectionRoster = [
    { id: 'stud-1', name: 'Rahul Sharma', rollNumber: `${activeTimetable?.branchCode || '42'}pa1a4201` },
    { id: 'stud-2', name: 'Praneeth Kumar', rollNumber: '25pa1a4285' },
    { id: 'stud-3', name: 'Priya Reddy', rollNumber: `${activeTimetable?.branchCode || '42'}pa1a4212` },
    { id: 'stud-4', name: 'Kalyan Varma', rollNumber: `${activeTimetable?.branchCode || '42'}pa1a4225` },
    { id: 'stud-5', name: 'Divya Sri', rollNumber: `${activeTimetable?.branchCode || '42'}pa1a4245` },
    { id: 'stud-sai', name: 'Sai Teja', rollNumber: '25pa1a4512' },
    { id: 'stud-7', name: 'Meghana Rao', rollNumber: `${activeTimetable?.branchCode || '42'}pa1a4280` },
    { id: 'stud-8', name: 'Vamsi Krishna', rollNumber: `${activeTimetable?.branchCode || '42'}pa1a4295` }
  ];

  // Initialize roster marks when cell/date changes
  React.useEffect(() => {
    if (!currentCell || !activeTimetable) return;
    const initialMap: Record<string, 'PRESENT' | 'ABSENT'> = {};
    sectionRoster.forEach(student => {
      const existing = attendanceRecords.find(
        r =>
          r.institutionId === activeTimetable.institutionId &&
          r.branchCode === activeTimetable.branchCode &&
          r.section === activeTimetable.section &&
          r.subjectCode === currentCell.subjectCode &&
          r.date === selectedDate &&
          r.studentId === student.id
      );
      initialMap[student.id] = existing ? existing.status : 'PRESENT';
    });
    setStudentAttendanceMap(initialMap);
  }, [selectedTimetableId, selectedDay, selectedPeriodIndex, selectedDate]);

  const handleToggleAttendance = (studentId: string) => {
    setStudentAttendanceMap(prev => ({
      ...prev,
      [studentId]: prev[studentId] === 'PRESENT' ? 'ABSENT' : 'PRESENT'
    }));
  };

  const handleSaveAttendance = () => {
    if (!currentCell || !activeTimetable) return;
    const recordsToSave: AttendanceRecord[] = sectionRoster.map(student => ({
      id: `${activeTimetable.institutionId}_${activeTimetable.branchCode}_${activeTimetable.section}_${currentCell.subjectCode}_${selectedDate}_${student.id}`,
      institutionId: activeTimetable.institutionId,
      branchCode: activeTimetable.branchCode,
      academicYear: activeTimetable.academicYear,
      semester: activeTimetable.semester,
      section: activeTimetable.section,
      subjectCode: currentCell.subjectCode,
      subjectName: currentCell.subjectName,
      date: selectedDate,
      periodNumber: selectedPeriodIndex + 1,
      studentId: student.id,
      studentName: student.name,
      rollNumber: student.rollNumber,
      status: studentAttendanceMap[student.id] || 'PRESENT',
      markedByFacultyId: user?.id || 'fac-1',
      markedByFacultyName: user?.name || currentCell.facultyName || 'Faculty',
      updatedAt: new Date().toISOString()
    }));

    saveAttendanceRecords(recordsToSave);
    setSuccessMessage(`Attendance successfully saved for ${currentCell.subjectName} (${selectedDate}, Period ${selectedPeriodIndex + 1})!`);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // ==========================================================================
  // Student Attendance Calculation
  // ==========================================================================
  let subjectsList: SubjectAttendanceItem[] = [];
  let totalHeld = 0;
  let totalAttended = 0;
  let overallPercentage = DEMO_OVERALL_ATTENDANCE_PERCENTAGE;

  if (useDemoAttendance) {
    // Render the requested realistic demo numbers for the signed-in user
    subjectsList = DEMO_ATTENDANCE_SUBJECTS;
    totalHeld = subjectsList.reduce((acc, s) => acc + s.held, 0); // 240
    totalAttended = subjectsList.reduce((acc, s) => acc + s.attended, 0); // 213
    overallPercentage = DEMO_OVERALL_ATTENDANCE_PERCENTAGE; // Fixed 88% — Eligible for exams
  } else {
    // Standard live attendance records calculation
    const userRoll = (user?.rollNumber || '').toLowerCase();
    const userEmail = (user?.email || '').toLowerCase();
    const userId = (user?.id || '').toLowerCase();

    const studentRecords = attendanceRecords.filter(r => {
      const recordRoll = (r.rollNumber || '').toLowerCase();
      const recordStudentId = (r.studentId || '').toLowerCase();
      return (
        (userRoll && recordRoll === userRoll) ||
        (userEmail && recordRoll === userEmail.split('@')[0]) ||
        (userId && recordStudentId === userId)
      );
    });

    const subjectAttendanceMap: Record<string, { subjectName: string; held: number; attended: number; records: AttendanceRecord[] }> = {};
    studentRecords.forEach(record => {
      if (!subjectAttendanceMap[record.subjectCode]) {
        subjectAttendanceMap[record.subjectCode] = {
          subjectName: record.subjectName,
          held: 0,
          attended: 0,
          records: []
        };
      }
      subjectAttendanceMap[record.subjectCode].held += 1;
      if (record.status === 'PRESENT') {
        subjectAttendanceMap[record.subjectCode].attended += 1;
      }
      subjectAttendanceMap[record.subjectCode].records.push(record);
    });

    subjectsList = Object.entries(subjectAttendanceMap).map(([code, data]) => {
      const percentage = data.held > 0 ? Math.round((data.attended / data.held) * 100) : 0;
      let status: 'ELIGIBLE' | 'WARNING' | 'SHORTAGE' = 'ELIGIBLE';
      if (percentage < 65) status = 'SHORTAGE';
      else if (percentage < 75) status = 'WARNING';

      return {
        code,
        subjectName: data.subjectName,
        held: data.held,
        attended: data.attended,
        percentage,
        status,
        records: data.records
      };
    });

    totalHeld = subjectsList.reduce((acc, s) => acc + s.held, 0);
    totalAttended = subjectsList.reduce((acc, s) => acc + s.attended, 0);
    overallPercentage = totalHeld > 0 ? Math.round((totalAttended / totalHeld) * 100) : 0;
  }

  const activeStudentInfo = {
    name: user?.name || (user?.email ? user.email.split('@')[0] : 'Campus Student'),
    email: user?.email || 'student@campus.edu',
    rollNumber: user?.rollNumber || (user?.email ? user.email.split('@')[0].toUpperCase() : '25PA1A4285'),
    branch: `${user?.department || 'Artificial Intelligence & Machine Learning'}, ${user?.yearOrDesignation || 'Year 2, Sem 1'}`,
    statusText: overallPercentage >= 75 ? 'Eligible for Examinations (≥ 75%)' : overallPercentage >= 65 ? 'Borderline Warning (65-75%)' : 'Attendance Shortage (< 65%)',
    isEligible: overallPercentage >= 75
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner (Unified Obsidian Editorial Glass) */}
      <SpotlightCard
        spotlightColor="rgba(59, 130, 246, 0.14)"
        borderGlowColor="rgba(253, 230, 138, 0.25)"
        className="p-6 sm:p-7 rounded-2xl border border-white/[0.1] text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)]"
        style={{
          background: 'linear-gradient(135deg, rgba(23, 37, 84, 0.85) 0%, rgba(12, 18, 30, 0.96) 65%, rgba(15, 23, 42, 0.94) 100%)'
        }}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {isFacultyOrAdmin ? 'Faculty Attendance Management' : 'My Attendance & Eligibility'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isFacultyOrAdmin
                ? 'Mark and manage student attendance session-by-session based on institutional timetables and faculty mappings.'
                : 'Subject-wise breakdown of classes attended and semester exam eligibility thresholds.'}
            </p>

            {/* Synced Demo vs Live Toggle */}
            <div className="inline-flex items-center p-1 rounded-xl bg-slate-950/70 border border-white/10 text-xs mt-1">
              <button
                type="button"
                onClick={() => setUseDemoAttendance(true)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  useDemoAttendance
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Demo Summary (88%)
              </button>
              <button
                type="button"
                onClick={() => setUseDemoAttendance(false)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  !useDemoAttendance
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Live Session Records
              </button>
            </div>
          </div>

          {!isFacultyOrAdmin && (
            <div className="bg-slate-950/60 border border-white/15 p-5 rounded-2xl flex items-center space-x-4 min-w-[210px]">
              <div className="text-center w-full">
                <span className="text-[11px] uppercase tracking-wider text-slate-300 block font-bold">
                  Overall Attendance
                </span>
                <CountUp
                  to={overallPercentage}
                  suffix="%"
                  className={`text-4xl font-black block mt-0.5 ${
                    overallPercentage >= 75 ? 'text-emerald-400' : overallPercentage >= 65 ? 'text-amber-300' : 'text-rose-400'
                  }`}
                />
                <span className={`inline-block mt-1 text-[11px] font-bold ${
                  overallPercentage >= 75 ? 'text-emerald-300' : overallPercentage >= 65 ? 'text-amber-300' : 'text-rose-300'
                }`}>
                  {overallPercentage >= 75 ? 'Eligible for Exams' : overallPercentage >= 65 ? 'Borderline Warning' : 'Attendance Shortage'}
                </span>
              </div>
            </div>
          )}
        </div>
      </SpotlightCard>

      {/* Success Notification */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 flex items-center space-x-3 text-xs font-bold animate-slideDown">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* FACULTY ATTENDANCE MARKING PANEL */}
      {isFacultyOrAdmin && (
        <div 
          className="p-6 rounded-3xl border shadow-sm space-y-6"
          style={{
            backgroundColor: 'var(--theme-surface, #ffffff)',
            borderColor: 'var(--theme-border, #e2e8f0)',
            color: 'var(--theme-text-main, #0f172a)'
          }}
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold">Mark Class Attendance</h2>
                <p className="text-xs text-slate-500">Select class timetable, date, and period to record attendance</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Select Section / Timetable</label>
              <select
                value={selectedTimetableId}
                onChange={e => setSelectedTimetableId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {institutionalTimetables.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.branchName} ({t.academicYearLabel}, Sec {t.section})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Day of Week</label>
              <select
                value={selectedDay}
                onChange={e => setSelectedDay(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Period & Subject</label>
              <select
                value={selectedPeriodIndex}
                onChange={e => setSelectedPeriodIndex(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {daySchedule.map((cell, idx) => (
                  <option key={idx} value={idx}>
                    Period {idx + 1}: {cell.subjectCode} ({cell.subjectName.substring(0, 24)}...)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Session Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {currentCell && (
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="font-bold text-blue-900 flex items-center space-x-2">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  <span>{currentCell.subjectCode}: {currentCell.subjectName}</span>
                </div>
                <div className="text-blue-700">
                  Room: <span className="font-bold">{activeTimetable.roomNumber}</span> | Faculty: <span className="font-bold">{currentCell.facultyName || activeTimetable.classIncharge}</span>
                </div>
              </div>
              <div className="px-3 py-1 bg-blue-600 text-white rounded-full font-bold text-[11px]">
                {sectionRoster.length} Students Enrolled
              </div>
            </div>
          )}

          {/* Student Roster Marking Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Enrolled Students Roster</h3>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    const allPresent: Record<string, 'PRESENT' | 'ABSENT'> = {};
                    sectionRoster.forEach(s => { allPresent[s.id] = 'PRESENT'; });
                    setStudentAttendanceMap(allPresent);
                  }}
                  className="px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold hover:bg-emerald-200 transition-colors"
                >
                  Mark All Present
                </button>
                <button
                  onClick={() => {
                    const allAbsent: Record<string, 'PRESENT' | 'ABSENT'> = {};
                    sectionRoster.forEach(s => { allAbsent[s.id] = 'ABSENT'; });
                    setStudentAttendanceMap(allAbsent);
                  }}
                  className="px-3 py-1.5 bg-rose-100 text-rose-800 rounded-xl text-xs font-bold hover:bg-rose-200 transition-colors"
                >
                  Mark All Absent
                </button>
              </div>
            </div>

            <div className="border rounded-2xl overflow-hidden border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600">
                    <th className="p-3.5">Roll Number</th>
                    <th className="p-3.5">Student Name</th>
                    <th className="p-3.5 text-center">Status</th>
                    <th className="p-3.5 text-right">Action Toggle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sectionRoster.map(student => {
                    const status = studentAttendanceMap[student.id] || 'PRESENT';
                    const isPresent = status === 'PRESENT';

                    return (
                      <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3.5 font-mono font-bold text-slate-700">{student.rollNumber}</td>
                        <td className="p-3.5 font-bold">{student.name}</td>
                        <td className="p-3.5 text-center">
                          <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            isPresent ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {isPresent ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                            <span>{isPresent ? 'Present' : 'Absent'}</span>
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            onClick={() => handleToggleAttendance(student.id)}
                            className={`px-4 py-1.5 rounded-xl font-bold text-xs transition-all ${
                              isPresent
                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                                : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm'
                            }`}
                          >
                            {isPresent ? 'Mark Absent' : 'Mark Present'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleSaveAttendance}
                className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center space-x-2 shadow-md transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save Attendance Session</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STUDENT ATTENDANCE VIEW */}
      {!isFacultyOrAdmin && (
        <div className="space-y-6">
          {/* Active Student Profile Card */}
          <div className="p-5 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-base font-black text-white">{activeStudentInfo.name}</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/15 text-blue-200">
                  {activeStudentInfo.rollNumber}
                </span>
              </div>
              <p className="text-xs text-slate-300">{activeStudentInfo.branch}</p>
              <p className="text-[11px] text-slate-400">{activeStudentInfo.email}</p>
            </div>

            <div className="text-left sm:text-right">
              <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                activeStudentInfo.isEligible ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              }`}>
                {activeStudentInfo.isEligible ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />}
                <span>{activeStudentInfo.statusText}</span>
              </span>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SpotlightCard
              spotlightColor="rgba(59, 130, 246, 0.14)"
              borderGlowColor="rgba(96, 165, 250, 0.35)"
              className="p-6 rounded-3xl rb-editorial-card shadow-sm space-y-2"
            >
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Classes Conducted</span>
              <div className="text-3xl font-black text-white">
                <CountUp to={totalHeld} />
              </div>
              <p className="text-[11px] text-slate-400">Recorded across 6 enrolled subjects</p>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor={overallPercentage >= 75 ? 'rgba(16, 185, 129, 0.16)' : 'rgba(244, 63, 94, 0.16)'}
              borderGlowColor={overallPercentage >= 75 ? 'rgba(52, 211, 153, 0.35)' : 'rgba(251, 113, 133, 0.35)'}
              className="p-6 rounded-3xl rb-editorial-card shadow-sm space-y-2"
            >
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Classes Attended</span>
              <div className={`text-3xl font-black tabular-nums ${overallPercentage >= 75 ? 'text-emerald-400' : 'text-rose-400'}`}>
                <CountUp to={totalAttended} /> <span className="text-slate-400 font-bold text-xl">/ {totalHeld}</span>
              </div>
              <p className="text-[11px] text-slate-400">Successfully marked present</p>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor={overallPercentage >= 75 ? 'rgba(16, 185, 129, 0.16)' : 'rgba(245, 158, 11, 0.16)'}
              borderGlowColor="rgba(255, 255, 255, 0.2)"
              className="p-6 rounded-3xl rb-editorial-card shadow-sm space-y-2"
            >
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Exam Eligibility Status</span>
              <div className="flex items-center space-x-2 pt-1">
                <ShieldCheck className={`w-6 h-6 ${overallPercentage >= 75 ? 'text-emerald-400' : 'text-rose-400'}`} />
                <span className="text-base font-black text-white">
                  {overallPercentage >= 75 ? 'Eligible (≥ 75%)' : overallPercentage >= 65 ? 'Borderline (65-75%)' : 'Ineligible (< 65%)'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Minimum 75% required for semester finals</p>
            </SpotlightCard>
          </div>

          {/* Subject-Wise Breakdown */}
          <div 
            className="p-6 sm:p-8 rounded-3xl border shadow-sm space-y-6"
            style={{
              backgroundColor: 'var(--theme-surface, #ffffff)',
              borderColor: 'var(--theme-border, #e2e8f0)',
              color: 'var(--theme-text-main, #0f172a)'
            }}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-black">Subject-Wise Attendance Breakdown</h2>
                <p className="text-xs text-slate-500">Detailed logs and percentage per course for {activeStudentInfo.name}</p>
              </div>
              <button
                onClick={() => onAskAi(`Analyze ${activeStudentInfo.name}'s attendance records (${overallPercentage}% overall) and give me recommendations on how to maintain or improve exam eligibility.`)}
                className="px-3.5 py-2 rounded-xl bg-amber-500/10 text-amber-900 border border-amber-300 text-xs font-bold flex items-center space-x-2 hover:bg-amber-500/20 transition-colors"
              >
                <Award className="w-4 h-4 text-amber-600" />
                <span>AI Attendance Advisor</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {subjectsList.map(subject => {
                const isGood = subject.percentage >= 75;
                const isWarning = subject.percentage >= 65 && subject.percentage < 75;

                return (
                  <div 
                    key={subject.code}
                    className="p-5 rounded-2xl border border-slate-200 space-y-4 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-xs font-bold px-2.5 py-1 bg-blue-100 text-blue-800 rounded-lg">
                          {subject.code}
                        </span>
                        <h3 className="text-sm font-black mt-2 text-slate-900">{subject.subjectName}</h3>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`text-2xl font-black ${
                          isGood ? 'text-emerald-600' : isWarning ? 'text-amber-600' : 'text-rose-600'
                        }`}>
                          {subject.percentage}%
                        </span>
                        <span className={`block text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
                          isGood ? 'text-emerald-700' : isWarning ? 'text-amber-700' : 'text-rose-700'
                        }`}>
                          {isGood ? 'Eligible' : isWarning ? 'Warning' : 'Shortage'}
                        </span>
                      </div>
                    </div>

                    {/* Color-Coded Progress Bar */}
                    <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          isGood ? 'bg-emerald-500' : isWarning ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.min(100, subject.percentage)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-200/60 font-semibold">
                      <span>Classes Attended: <strong className="text-slate-800">{subject.attended} / {subject.held}</strong></span>
                      <span className="text-[11px] text-slate-500">Required: ≥ 75%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
