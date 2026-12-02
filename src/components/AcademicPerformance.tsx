import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { AcademicRecord } from '../types';
import { 
  Award, 
  BookOpen, 
  CheckCircle2, 
  Edit3, 
  Save, 
  Users, 
  TrendingUp, 
  AlertCircle,
  Bot,
  User,
  Sparkles,
  Calendar
} from 'lucide-react';
import { SpotlightCard, CountUp } from './reactbits';

interface AcademicPerformanceProps {
  onAskAi: (prompt: string) => void;
}

export const AcademicPerformance: React.FC<AcademicPerformanceProps> = ({ onAskAi }) => {
  const { user, institutionalTimetables, academicRecords, saveAcademicRecords, currentInstitution } = useAuth();
  const { currentTheme } = useTheme();

  const isFacultyOrAdmin = user?.role === 'FACULTY' || user?.role === 'ADMIN';

  // Demo Student Toggle State (allows instant switching between Student 1 & Student 2 during demo)
  const initialStudentSelection = React.useMemo(() => {
    const email = (user?.email || '').toLowerCase();
    const roll = (user?.rollNumber || '').toLowerCase();
    const name = (user?.name || '').toLowerCase();
    if (email.includes('4512') || roll.includes('4512') || name.includes('sai')) {
      return 'SAI_TEJA';
    }
    return 'PRANEETH_KUMAR';
  }, [user]);

  const [selectedDemoStudent, setSelectedDemoStudent] = useState<'PRANEETH_KUMAR' | 'SAI_TEJA'>(initialStudentSelection);

  React.useEffect(() => {
    setSelectedDemoStudent(initialStudentSelection);
  }, [initialStudentSelection]);

  // Faculty state for marking/entering marks
  const [selectedTimetableId, setSelectedTimetableId] = useState<string>(
    institutionalTimetables[0]?.id || ''
  );
  const [selectedExamType, setSelectedExamType] = useState<string>('Mid Exam 1');
  const [examTypesList] = useState<string[]>(['Mid Exam 1', 'Mid Exam 2', 'Semester Exam']);
  const [selectedSubjectCode, setSelectedSubjectCode] = useState<string>('');
  const [maxMarksInput, setMaxMarksInput] = useState<number>(30);
  const [studentMarksMap, setStudentMarksMap] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Selected timetable object
  const currentTimetable = institutionalTimetables.find(t => t.id === selectedTimetableId) || institutionalTimetables[0];

  // Derive subjects for selected timetable
  const subjectsMap: Record<string, string> = {};
  if (currentTimetable) {
    if (currentTimetable.facultyMappings) {
      currentTimetable.facultyMappings.forEach(mapping => {
        if (mapping.subjectCode) {
          subjectsMap[mapping.subjectCode] = mapping.subjectName || mapping.subjectCode;
        }
      });
    }
    if (currentTimetable.scheduleGrid) {
      Object.values(currentTimetable.scheduleGrid).forEach(daySlots => {
        if (Array.isArray(daySlots)) {
          daySlots.forEach(cell => {
            if (
              cell &&
              cell.subjectCode &&
              cell.subjectCode !== 'Lunch' &&
              cell.subjectCode !== 'Mentoring' &&
              cell.subjectCode !== 'Library' &&
              cell.subjectCode !== 'Seminar' &&
              cell.subjectCode !== 'CRT'
            ) {
              subjectsMap[cell.subjectCode] = cell.subjectName || cell.subjectCode;
            }
          });
        }
      });
    }
  }
  const availableSubjects = Object.keys(subjectsMap);

  // Student roster for the selected section
  const rosterStudents = [
    { id: 'stud-1', name: 'Rahul Sharma', rollNumber: `${currentTimetable?.branchCode || '42'}pa1a4201` },
    { id: 'stud-2', name: 'Praneeth Kumar', rollNumber: '25pa1a4285' },
    { id: 'stud-sai', name: 'Sai Teja', rollNumber: '25pa1a4512' },
    { id: 'stud-3', name: 'Divya Reddy', rollNumber: `${currentTimetable?.branchCode || '42'}pa1a4212` },
    { id: 'stud-4', name: 'K. V. Varma', rollNumber: `${currentTimetable?.branchCode || '42'}pa1a4234` },
    { id: 'stud-5', name: 'Ananya Varma', rollNumber: `${currentTimetable?.branchCode || '42'}pa1a4290` },
  ];

  // Load roster marks when subject/exam type changes
  const handleLoadRoster = (subjectCode: string) => {
    setSelectedSubjectCode(subjectCode);
    const existingMap: Record<string, string> = {};
    rosterStudents.forEach(stu => {
      const existing = academicRecords.find(
        r =>
          (r.studentId === stu.id || r.rollNumber === stu.rollNumber) &&
          r.subjectCode === subjectCode &&
          r.examType === selectedExamType &&
          r.section === currentTimetable?.section
      );
      if (existing) {
        existingMap[stu.id] = existing.marksObtained.toString();
        setMaxMarksInput(existing.maxMarks);
      } else {
        existingMap[stu.id] = '';
      }
    });
    setStudentMarksMap(existingMap);
  };

  React.useEffect(() => {
    if (availableSubjects.length > 0) {
      const targetSub = selectedSubjectCode && availableSubjects.includes(selectedSubjectCode)
        ? selectedSubjectCode
        : availableSubjects[0];
      handleLoadRoster(targetSub);
    }
  }, [selectedTimetableId, selectedExamType]);

  const handleSaveMarks = () => {
    if (!currentTimetable || !selectedSubjectCode) return;

    const newRecords: AcademicRecord[] = [];
    const facultyName = user?.name || 'Faculty Member';
    const facultyId = user?.id || 'fac-1';

    rosterStudents.forEach(stu => {
      const val = studentMarksMap[stu.id];
      if (val !== undefined && val !== '') {
        const obtained = parseFloat(val);
        if (!isNaN(obtained)) {
          const recordId = `${currentInstitution.id}_${currentTimetable.branchCode}_${currentTimetable.section}_${selectedSubjectCode}_${selectedExamType}_${stu.id}`;
          newRecords.push({
            id: recordId,
            institutionId: currentInstitution.id,
            branchCode: currentTimetable.branchCode,
            academicYear: currentTimetable.academicYear,
            semester: currentTimetable.semester,
            section: currentTimetable.section,
            subjectCode: selectedSubjectCode,
            subjectName: subjectsMap[selectedSubjectCode] || selectedSubjectCode,
            examType: selectedExamType,
            studentId: stu.id,
            studentName: stu.name,
            rollNumber: stu.rollNumber,
            marksObtained: obtained,
            maxMarks: maxMarksInput,
            enteredByFacultyId: facultyId,
            enteredByFacultyName: facultyName,
            updatedAt: new Date().toISOString()
          });
        }
      }
    });

    if (newRecords.length > 0) {
      saveAcademicRecords(newRecords);
      setSuccessMessage(`Successfully saved marks for ${newRecords.length} students in ${selectedSubjectCode} (${selectedExamType})!`);
      setTimeout(() => setSuccessMessage(null), 4000);
    }
  };

  // Student View Records
  const isSelectedSai = selectedDemoStudent === 'SAI_TEJA';

  const activeStudentInfo = isSelectedSai
    ? {
        name: 'Sai Teja',
        email: '25pa1a4512@vishnu.edu.in',
        rollNumber: '25PA1A4512',
        branch: 'AI & DS (Code 45), Year 2, Sem 1, Sec B',
        standing: 'Satisfactory Performance',
        targetRoll: '25pa1a4512'
      }
    : {
        name: 'Praneeth Kumar',
        email: '25pa1a4285@vishnu.edu.in',
        rollNumber: '25PA1A4285',
        branch: 'AI & ML (Code 42), Year 2, Sem 1, Sec A',
        standing: 'First Class with Distinction',
        targetRoll: '25pa1a4285'
      };

  const studentRecords = academicRecords.filter(r => {
    const recordRoll = (r.rollNumber || '').toLowerCase();
    const recordStudentId = (r.studentId || '').toLowerCase();

    if (isSelectedSai) {
      return recordRoll.includes('4512') || recordStudentId === 'stud-sai';
    } else {
      return recordRoll.includes('4285') || recordStudentId === 'stud-2';
    }
  });

  // Group student records by subject
  const studentSubjectsData: Record<string, { subjectName: string; exams: Record<string, { obtained: number; max: number; percentage: number }> }> = {};

  studentRecords.forEach(rec => {
    if (!studentSubjectsData[rec.subjectCode]) {
      studentSubjectsData[rec.subjectCode] = {
        subjectName: rec.subjectName || rec.subjectCode,
        exams: {}
      };
    }
    const pct = Math.round((rec.marksObtained / rec.maxMarks) * 100);
    studentSubjectsData[rec.subjectCode].exams[rec.examType] = {
      obtained: rec.marksObtained,
      max: rec.maxMarks,
      percentage: pct
    };
  });

  // Overall statistics calculation
  let totalPctSum = 0;
  let totalExamsCount = 0;
  Object.values(studentSubjectsData).forEach(sub => {
    Object.values(sub.exams).forEach(exam => {
      totalPctSum += exam.percentage;
      totalExamsCount++;
    });
  });
  const overallAveragePct = totalExamsCount > 0 ? Math.round(totalPctSum / totalExamsCount) : 0;

  // Threshold Color Function
  // ≥75% green, 50-75% amber, <50% red
  const getStatusBadge = (pct: number) => {
    if (pct >= 75) {
      return {
        style: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        label: 'Distinction (≥75%)'
      };
    }
    if (pct >= 50) {
      return {
        style: 'bg-amber-100 text-amber-800 border-amber-300',
        label: 'Pass (50-75%)'
      };
    }
    return {
      style: 'bg-rose-100 text-rose-800 border-rose-300',
      label: 'Needs Attention (<50%)'
    };
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <SpotlightCard
        spotlightColor="rgba(59, 130, 246, 0.14)"
        borderGlowColor="rgba(253, 230, 138, 0.25)"
        className="p-6 sm:p-7 rounded-2xl border border-white/[0.1] text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)]"
        style={{
          background: 'linear-gradient(135deg, rgba(23, 37, 84, 0.85) 0%, rgba(12, 18, 30, 0.96) 65%, rgba(15, 23, 42, 0.94) 100%)'
        }}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {isFacultyOrAdmin ? 'Faculty Gradebook & Marks Management' : 'Academic Performance'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isFacultyOrAdmin 
                ? 'Enter and update student marks for mid-term and semester examinations.' 
                : 'Detailed subject-wise breakdown of Mid Exam 1, Mid Exam 2, and Semester examination scores.'}
            </p>
          </div>

          {onAskAi && !isFacultyOrAdmin && (
            <button
              onClick={() => onAskAi(`Analyze ${activeStudentInfo.name}'s academic marks (${overallAveragePct}% overall) and provide study tips for improving performance.`)}
              className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-2 shadow-md transition-all shrink-0 cursor-pointer"
            >
              <Bot className="w-4 h-4 text-slate-900" />
              <span>Ask Academic AI Advisor</span>
            </button>
          )}
        </div>
      </SpotlightCard>

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center space-x-2 shadow-sm animate-slideDown">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* FACULTY VIEW — ENTER MARKS */}
      {isFacultyOrAdmin && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-4">
              <Edit3 className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">Enter or Edit Student Examination Marks</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Class & Section</label>
                <select
                  value={selectedTimetableId}
                  onChange={e => {
                    setSelectedTimetableId(e.target.value);
                    setSelectedSubjectCode('');
                  }}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {institutionalTimetables.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.branchName} - {t.academicYearLabel} {t.semesterLabel} (Sec {t.section})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Examination Type</label>
                <select
                  value={selectedExamType}
                  onChange={e => {
                    setSelectedExamType(e.target.value);
                    if (selectedSubjectCode) handleLoadRoster(selectedSubjectCode);
                  }}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {examTypesList.map(et => (
                    <option key={et} value={et}>{et}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Subject</label>
                <select
                  value={selectedSubjectCode}
                  onChange={e => handleLoadRoster(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Select Subject --</option>
                  {availableSubjects.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Maximum Marks</label>
                <input
                  type="number"
                  value={maxMarksInput}
                  onChange={e => setMaxMarksInput(Number(e.target.value))}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {selectedSubjectCode ? (
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">
                    Student Roster for {currentTimetable?.branchName} (Sec {currentTimetable?.section}) — {selectedSubjectCode} [{selectedExamType}]
                  </span>
                  <button
                    onClick={handleSaveMarks}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-md transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save All Marks</span>
                  </button>
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                        <th className="p-3.5">Roll Number</th>
                        <th className="p-3.5">Student Name</th>
                        <th className="p-3.5">Marks Obtained (Out of {maxMarksInput})</th>
                        <th className="p-3.5">Percentage & Category</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rosterStudents.map(stu => {
                        const val = studentMarksMap[stu.id] ?? '';
                        const numVal = parseFloat(val);
                        const pct = !isNaN(numVal) ? Math.round((numVal / maxMarksInput) * 100) : null;
                        const badge = pct !== null ? getStatusBadge(pct) : null;

                        return (
                          <tr key={stu.id} className="hover:bg-slate-50/60">
                            <td className="p-3.5 font-mono font-semibold text-slate-600">{stu.rollNumber}</td>
                            <td className="p-3.5 font-bold text-slate-900">{stu.name}</td>
                            <td className="p-3.5">
                              <div className="flex items-center space-x-2">
                                <input
                                  type="number"
                                  placeholder="e.g. 25"
                                  value={val}
                                  onChange={e => {
                                    setStudentMarksMap({
                                      ...studentMarksMap,
                                      [stu.id]: e.target.value
                                    });
                                  }}
                                  className="w-24 p-2 rounded-xl border border-slate-300 text-xs font-bold bg-white outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <span className="text-slate-400 font-semibold">/ {maxMarksInput}</span>
                              </div>
                            </td>
                            <td className="p-3.5 font-bold">
                              {pct !== null && badge ? (
                                <span className={`px-2.5 py-1 rounded-lg text-xs border font-bold ${badge.style}`}>
                                  {pct}% — {badge.label}
                                </span>
                              ) : (
                                <span className="text-slate-400">Not entered</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleSaveMarks}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-md transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Marks Record</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-slate-500 text-xs">
                Please select a Subject above to view the student roster and enter examination marks.
              </div>
            )}
          </div>
        </div>
      )}

      {/* STUDENT VIEW — VIEW ACADEMIC PERFORMANCE */}
      {!isFacultyOrAdmin && (
        <div className="space-y-6">
          
          {/* DEMO STUDENT SELECTOR BAR */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-blue-600 shrink-0" />
              <div>
                <span className="text-xs font-bold text-slate-900 block">Demo Student Accounts</span>
                <span className="text-[11px] text-slate-500">Switch profile view to compare high vs borderline academic performance</span>
              </div>
            </div>

            <div className="flex items-center bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
              <button
                onClick={() => setSelectedDemoStudent('PRANEETH_KUMAR')}
                className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                  selectedDemoStudent === 'PRANEETH_KUMAR'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Praneeth Kumar (84% Avg)</span>
              </button>

              <button
                onClick={() => setSelectedDemoStudent('SAI_TEJA')}
                className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                  selectedDemoStudent === 'SAI_TEJA'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Sai Teja (60% Avg)</span>
              </button>
            </div>
          </div>

          {/* Active Student Card */}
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
                overallAveragePct >= 75 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}>
                <Award className="w-3.5 h-3.5" />
                <span>{activeStudentInfo.standing}</span>
              </span>
            </div>
          </div>

          {/* Overall Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SpotlightCard
              spotlightColor="rgba(59, 130, 246, 0.16)"
              borderGlowColor="rgba(96, 165, 250, 0.35)"
              className="rb-editorial-card p-5 rounded-2xl shadow-xs"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-2xl bg-blue-500/15 text-blue-300 border border-blue-400/20">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-400 block">Overall Mid Average</span>
                  <CountUp to={overallAveragePct} suffix="%" className="text-2xl font-black text-white" />
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor="rgba(16, 185, 129, 0.16)"
              borderGlowColor="rgba(52, 211, 153, 0.35)"
              className="rb-editorial-card p-5 rounded-2xl shadow-xs"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-2xl bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-400 block">Exams Evaluated</span>
                  <span className="text-2xl font-black text-white">
                    <CountUp to={totalExamsCount} suffix=" Mid Tests" />
                  </span>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor="rgba(245, 158, 11, 0.16)"
              borderGlowColor="rgba(251, 191, 36, 0.35)"
              className="rb-editorial-card p-5 rounded-2xl shadow-xs"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-2xl bg-amber-500/15 text-amber-300 border border-amber-400/20">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-400 block">Semester Status</span>
                  <span className="text-sm font-black text-white">
                    Semester Finals Pending
                  </span>
                </div>
              </div>
            </SpotlightCard>
          </div>

          {/* Subject-Wise Results Breakdown */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Subject-Wise Marks & Performance</h3>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                Roll Number: <span className="font-mono font-bold text-slate-800">{activeStudentInfo.rollNumber}</span>
              </span>
            </div>

            {Object.keys(studentSubjectsData).length > 0 ? (
              <div className="space-y-4">
                {Object.entries(studentSubjectsData).map(([code, data]) => {
                  const examEntries = Object.values(data.exams);
                  const subAvgPct = examEntries.length > 0 
                    ? Math.round(examEntries.reduce((acc, curr) => acc + curr.percentage, 0) / examEntries.length)
                    : 0;
                  const avgBadge = getStatusBadge(subAvgPct);

                  return (
                    <div key={code} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-bold px-2.5 py-1 bg-blue-100 text-blue-800 rounded-md">
                            {code}
                          </span>
                          <h4 className="text-sm font-black text-slate-900 mt-2">{data.subjectName}</h4>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-semibold text-slate-500">Mid Average:</span>
                          <span className={`px-3 py-1 rounded-xl text-xs font-bold border ${avgBadge.style}`}>
                            {subAvgPct}% — {avgBadge.label}
                          </span>
                        </div>
                      </div>

                      {/* Exams sub-grid (Mid 1, Mid 2, Semester) */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {['Mid Exam 1', 'Mid Exam 2', 'Semester Exam'].map(examType => {
                          const examResult = data.exams[examType];

                          return (
                            <div key={examType} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1.5">
                              <span className="text-xs font-bold text-slate-600 block">{examType}</span>
                              {examResult ? (
                                <div className="space-y-1">
                                  <div className="flex items-baseline justify-between">
                                    <span className="text-base font-black text-slate-900">
                                      {examResult.obtained} / {examResult.max}
                                    </span>
                                    <span className="text-xs font-bold text-slate-500">
                                      ({examResult.percentage}%)
                                    </span>
                                  </div>
                                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                    <div 
                                      className={`h-full rounded-full ${
                                        examResult.percentage >= 75 ? 'bg-emerald-500' : examResult.percentage >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                                      }`}
                                      style={{ width: `${Math.min(100, examResult.percentage)}%` }}
                                    />
                                  </div>
                                </div>
                              ) : (
                                <div className="pt-1">
                                  <span className="inline-block px-2.5 py-1 bg-slate-100 text-slate-500 rounded-lg text-xs font-semibold italic">
                                    Not yet conducted
                                  </span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                No academic examination records found for this student.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
