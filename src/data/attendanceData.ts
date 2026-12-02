import { AttendanceRecord } from '../types';

/**
 * ==========================================
 * DEMO DATA FOR HACKATHON DEMO ACCOUNTS
 * ==========================================
 * Contains attendance records for Student 1 (Praneeth Kumar - AI & ML, Sec A)
 * and Student 2 (Sai Teja - AI & DS, Sec B).
 */
export const INITIAL_ATTENDANCE_RECORDS: AttendanceRecord[] = [
  // ==========================================
  // STUDENT 1: Praneeth Kumar (Strong Performer, ~88% overall)
  // Branch: AI & ML (42), Section A
  // ==========================================
  // JAVA: 37 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p1_java_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '42',
    academicYear: 2,
    semester: 1,
    section: 'A',
    subjectCode: 'JAVA',
    subjectName: 'Object Oriented Programming through Java',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 1,
    studentId: 'stud-2',
    studentName: 'Praneeth Kumar',
    rollNumber: '25pa1a4285',
    status: (i < 37 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-1',
    markedByFacultyName: 'Mrs. M Sreedevi',
    updatedAt: new Date().toISOString()
  })),

  // DBMS: 35 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p1_dbms_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '42',
    academicYear: 2,
    semester: 1,
    section: 'A',
    subjectCode: 'DBMS',
    subjectName: 'Database Management Systems',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 2,
    studentId: 'stud-2',
    studentName: 'Praneeth Kumar',
    rollNumber: '25pa1a4285',
    status: (i < 35 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-3',
    markedByFacultyName: 'Dr. P S Murthy',
    updatedAt: new Date().toISOString()
  })),

  // DMGT: 33 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p1_dmgt_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '42',
    academicYear: 2,
    semester: 1,
    section: 'A',
    subjectCode: 'DMGT',
    subjectName: 'Discrete Mathematical Graph Theory',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 3,
    studentId: 'stud-2',
    studentName: 'Praneeth Kumar',
    rollNumber: '25pa1a4285',
    status: (i < 33 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-4',
    markedByFacultyName: 'Prof. N Satyanarayana',
    updatedAt: new Date().toISOString()
  })),

  // AI: 38 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p1_ai_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '42',
    academicYear: 2,
    semester: 1,
    section: 'A',
    subjectCode: 'AI',
    subjectName: 'Artificial Intelligence Foundations',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 4,
    studentId: 'stud-2',
    studentName: 'Praneeth Kumar',
    rollNumber: '25pa1a4285',
    status: (i < 38 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-6',
    markedByFacultyName: 'Dr. V R K Murthy',
    updatedAt: new Date().toISOString()
  })),

  // ES: 36 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p1_es_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '42',
    academicYear: 2,
    semester: 1,
    section: 'A',
    subjectCode: 'ES',
    subjectName: 'Environmental Science',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 5,
    studentId: 'stud-2',
    studentName: 'Praneeth Kumar',
    rollNumber: '25pa1a4285',
    status: (i < 36 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-5',
    markedByFacultyName: 'Mrs. M Sakku Bai',
    updatedAt: new Date().toISOString()
  })),

  // UHV: 34 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p1_uhv_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '42',
    academicYear: 2,
    semester: 1,
    section: 'A',
    subjectCode: 'UHV',
    subjectName: 'Universal Human Values',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 6,
    studentId: 'stud-2',
    studentName: 'Praneeth Kumar',
    rollNumber: '25pa1a4285',
    status: (i < 34 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-7',
    markedByFacultyName: 'Dr. Ramesh Kumar',
    updatedAt: new Date().toISOString()
  })),


  // ==========================================
  // STUDENT 2: Sai Teja (Borderline Performer, ~68% overall)
  // Branch: AI & DS (45), Section B
  // ==========================================
  // JAVA: 28 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p2_java_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '45',
    academicYear: 2,
    semester: 1,
    section: 'B',
    subjectCode: 'JAVA',
    subjectName: 'Object Oriented Programming through Java',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 1,
    studentId: 'stud-sai',
    studentName: 'Sai Teja',
    rollNumber: '25pa1a4512',
    status: (i < 28 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-1',
    markedByFacultyName: 'Mrs. M Uma Devi',
    updatedAt: new Date().toISOString()
  })),

  // DBMS: 26 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p2_dbms_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '45',
    academicYear: 2,
    semester: 1,
    section: 'B',
    subjectCode: 'DBMS',
    subjectName: 'Database Management Systems',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 2,
    studentId: 'stud-sai',
    studentName: 'Sai Teja',
    rollNumber: '25pa1a4512',
    status: (i < 26 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-3',
    markedByFacultyName: 'Dr. P S Murthy',
    updatedAt: new Date().toISOString()
  })),

  // DMGT: 30 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p2_dmgt_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '45',
    academicYear: 2,
    semester: 1,
    section: 'B',
    subjectCode: 'DMGT',
    subjectName: 'Discrete Mathematical Graph Theory',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 3,
    studentId: 'stud-sai',
    studentName: 'Sai Teja',
    rollNumber: '25pa1a4512',
    status: (i < 30 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-4',
    markedByFacultyName: 'Prof. N Satyanarayana',
    updatedAt: new Date().toISOString()
  })),

  // ADSA: 24 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p2_adsa_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '45',
    academicYear: 2,
    semester: 1,
    section: 'B',
    subjectCode: 'ADSA',
    subjectName: 'Advanced Data Structures & Algorithms',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 4,
    studentId: 'stud-sai',
    studentName: 'Sai Teja',
    rollNumber: '25pa1a4512',
    status: (i < 24 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-2',
    markedByFacultyName: 'Dr. K V Raju',
    updatedAt: new Date().toISOString()
  })),

  // UHV: 29 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p2_uhv_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '45',
    academicYear: 2,
    semester: 1,
    section: 'B',
    subjectCode: 'UHV',
    subjectName: 'Universal Human Values',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 5,
    studentId: 'stud-sai',
    studentName: 'Sai Teja',
    rollNumber: '25pa1a4512',
    status: (i < 29 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-7',
    markedByFacultyName: 'Dr. Ramesh Kumar',
    updatedAt: new Date().toISOString()
  })),

  // ES: 27 present out of 40
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `demo_att_p2_es_${i + 1}`,
    institutionId: 'inst-vishnu',
    branchCode: '45',
    academicYear: 2,
    semester: 1,
    section: 'B',
    subjectCode: 'ES',
    subjectName: 'Environmental Science',
    date: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
    periodNumber: 6,
    studentId: 'stud-sai',
    studentName: 'Sai Teja',
    rollNumber: '25pa1a4512',
    status: (i < 27 ? 'PRESENT' : 'ABSENT') as 'PRESENT' | 'ABSENT',
    markedByFacultyId: 'fac-5',
    markedByFacultyName: 'Mrs. M Sakku Bai',
    updatedAt: new Date().toISOString()
  }))
];
