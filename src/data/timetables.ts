export interface PeriodSlot {
  period: number;
  time: string;
  subject: string;
  faculty?: string;
  room?: string;
}

export interface DaySchedule {
  Monday: PeriodSlot[];
  Tuesday: PeriodSlot[];
  Wednesday: PeriodSlot[];
  Thursday: PeriodSlot[];
  Friday: PeriodSlot[];
  Saturday: PeriodSlot[];
}

export interface FacultyMapping {
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  type: 'THEORY' | 'LAB' | 'SPECIAL';
}

export interface TimetableCellCompat {
  periodNumber: number;
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  roomNumber: string;
  type: 'THEORY' | 'LAB' | 'SPECIAL';
  isCancelled?: boolean;
}

export interface Timetable {
  id: string;               // e.g. "inst-vishnu_42_2_1_A"
  branchCode: string;       // e.g. "42", "45"
  branchName: string;       // e.g. "AI & ML", "AI & DS"
  year: number;             // e.g. 2
  semester: number;         // e.g. 1
  section: string;          // e.g. "A", "B"
  classIncharge: string;
  roomNo: string;
  roomNumber: string;
  academicYear: number;
  academicYearLabel: string;
  semesterLabel: string;
  schedule: DaySchedule;
  facultyMappings: FacultyMapping[];
  scheduleGrid: {
    Mon: TimetableCellCompat[];
    Tue: TimetableCellCompat[];
    Wed: TimetableCellCompat[];
    Thu: TimetableCellCompat[];
    Fri: TimetableCellCompat[];
    Sat: TimetableCellCompat[];
  };
}

// Subject catalog helper
const SUBJECT_NAMES: Record<string, string> = {
  'JAVA': 'Object Oriented Programming Through Java',
  'DBMS': 'Database Management Systems',
  'DMGT': 'Discrete Mathematics & Graph Theory',
  'AI': 'Artificial Intelligence',
  'ADSA': 'Advanced Data Structures & Algorithms',
  'ES': 'Environmental Science',
  'UHV': 'Universal Human Values',
  'JAVA LAB': 'Java Programming Lab',
  'DBMS LAB': 'Database Management Systems Lab',
  'AI LAB': 'AI Center Laboratory',
  'ADSA LAB': 'Advanced Data Structures Lab',
  'PYTHON LAB': 'Python Programming Lab',
  'Mentoring': 'Student Mentoring Hour',
  'Library': 'Library Reference Hour',
  'Sports': 'Physical Education & Sports',
  'CRT': 'Campus Recruitment Training',
  'Seminar': 'Seminar & Technical Presentation'
};

function buildScheduleGridAndFaculty(
  roomNo: string,
  schedule: DaySchedule
): {
  facultyMappings: FacultyMapping[];
  scheduleGrid: Timetable['scheduleGrid'];
} {
  const mapKeyToShort = {
    Monday: 'Mon',
    Tuesday: 'Tue',
    Wednesday: 'Wed',
    Thursday: 'Thu',
    Friday: 'Fri',
    Saturday: 'Sat'
  } as const;

  const facultyMap = new Map<string, FacultyMapping>();

  const scheduleGrid: Timetable['scheduleGrid'] = {
    Mon: [], Tue: [], Wed: [], Thu: [], Fri: [], Sat: []
  };

  (Object.keys(schedule) as Array<keyof DaySchedule>).forEach(dayName => {
    const shortDay = mapKeyToShort[dayName];
    const slots = schedule[dayName];

    scheduleGrid[shortDay] = slots.map(slot => {
      const code = slot.subject;
      const fullName = SUBJECT_NAMES[code] || code;
      const facName = slot.faculty || 'Assigned Faculty';
      const slotRoom = slot.room || roomNo;
      const isLab = code.includes('LAB');
      const isSpecial = ['Mentoring', 'Library', 'Sports', 'CRT', 'Seminar'].includes(code);
      const type: 'THEORY' | 'LAB' | 'SPECIAL' = isLab ? 'LAB' : isSpecial ? 'SPECIAL' : 'THEORY';

      if (!facultyMap.has(code) && !isSpecial) {
        facultyMap.set(code, {
          subjectCode: code,
          subjectName: fullName,
          facultyName: facName,
          type
        });
      }

      return {
        periodNumber: slot.period,
        subjectCode: code,
        subjectName: fullName,
        facultyName: facName,
        roomNumber: slotRoom,
        type,
        isCancelled: false
      };
    });
  });

  return {
    facultyMappings: Array.from(facultyMap.values()),
    scheduleGrid
  };
}

// 1. AI & ML (42) - Sec A Schedule
const scheduleAIML_A: DaySchedule = {
  Monday: [
    { period: 1, time: "9:00-9:50", subject: "JAVA", faculty: "Mrs. M. Sreedevi", room: "Block C - Room 301" },
    { period: 2, time: "9:50-10:40", subject: "DBMS", faculty: "Dr. K. Saroja Devi", room: "Block C - Room 301" },
    { period: 3, time: "11:00-11:50", subject: "DMGT", faculty: "Mr. V. Krishna", room: "Block C - Room 301" },
    { period: 4, time: "11:50-12:40", subject: "AI", faculty: "Dr. P. V. Rao", room: "Block C - Room 301" },
    { period: 5, time: "1:40-2:30", subject: "ES", faculty: "Mrs. S. L. Prasanna", room: "Block C - Room 301" },
    { period: 6, time: "2:30-3:20", subject: "UHV", faculty: "Mr. O. Subrahmanyam", room: "Block C - Room 301" },
    { period: 7, time: "3:20-4:10", subject: "Mentoring", faculty: "Mrs. M. Sreedevi", room: "Block C - Room 301" },
    { period: 8, time: "4:10-5:00", subject: "Library", faculty: "Central Library Staff", room: "Library" }
  ],
  Tuesday: [
    { period: 1, time: "9:00-9:50", subject: "DBMS", faculty: "Dr. K. Saroja Devi", room: "Block C - Room 301" },
    { period: 2, time: "9:50-10:40", subject: "AI", faculty: "Dr. P. V. Rao", room: "Block C - Room 301" },
    { period: 3, time: "11:00-11:50", subject: "JAVA", faculty: "Mrs. M. Sreedevi", room: "Block C - Room 301" },
    { period: 4, time: "11:50-12:40", subject: "DMGT", faculty: "Mr. V. Krishna", room: "Block C - Room 301" },
    { period: 5, time: "1:40-2:30", subject: "JAVA LAB", faculty: "Mrs. M. Sreedevi", room: "IT Lab 2" },
    { period: 6, time: "2:30-3:20", subject: "JAVA LAB", faculty: "Mrs. M. Sreedevi", room: "IT Lab 2" },
    { period: 7, time: "3:20-4:10", subject: "JAVA LAB", faculty: "Mrs. M. Sreedevi", room: "IT Lab 2" },
    { period: 8, time: "4:10-5:00", subject: "Sports", faculty: "Physical Director", room: "Grounds" }
  ],
  Wednesday: [
    { period: 1, time: "9:00-9:50", subject: "DMGT", faculty: "Mr. V. Krishna", room: "Block C - Room 301" },
    { period: 2, time: "9:50-10:40", subject: "ES", faculty: "Mrs. S. L. Prasanna", room: "Block C - Room 301" },
    { period: 3, time: "11:00-11:50", subject: "AI", faculty: "Dr. P. V. Rao", room: "Block C - Room 301" },
    { period: 4, time: "11:50-12:40", subject: "JAVA", faculty: "Mrs. M. Sreedevi", room: "Block C - Room 301" },
    { period: 5, time: "1:40-2:30", subject: "DBMS LAB", faculty: "Dr. K. Saroja Devi", room: "Computer Lab 4" },
    { period: 6, time: "2:30-3:20", subject: "DBMS LAB", faculty: "Dr. K. Saroja Devi", room: "Computer Lab 4" },
    { period: 7, time: "3:20-4:10", subject: "DBMS LAB", faculty: "Dr. K. Saroja Devi", room: "Computer Lab 4" },
    { period: 8, time: "4:10-5:00", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" }
  ],
  Thursday: [
    { period: 1, time: "9:00-9:50", subject: "AI", faculty: "Dr. P. V. Rao", room: "Block C - Room 301" },
    { period: 2, time: "9:50-10:40", subject: "JAVA", faculty: "Mrs. M. Sreedevi", room: "Block C - Room 301" },
    { period: 3, time: "11:00-11:50", subject: "DBMS", faculty: "Dr. K. Saroja Devi", room: "Block C - Room 301" },
    { period: 4, time: "11:50-12:40", subject: "UHV", faculty: "Mr. O. Subrahmanyam", room: "Block C - Room 301" },
    { period: 5, time: "1:40-2:30", subject: "AI LAB", faculty: "Dr. P. V. Rao", room: "AI Center Lab" },
    { period: 6, time: "2:30-3:20", subject: "AI LAB", faculty: "Dr. P. V. Rao", room: "AI Center Lab" },
    { period: 7, time: "3:20-4:10", subject: "AI LAB", faculty: "Dr. P. V. Rao", room: "AI Center Lab" },
    { period: 8, time: "4:10-5:00", subject: "Mentoring", faculty: "Mrs. M. Sreedevi", room: "Block C - Room 301" }
  ],
  Friday: [
    { period: 1, time: "9:00-9:50", subject: "UHV", faculty: "Mr. O. Subrahmanyam", room: "Block C - Room 301" },
    { period: 2, time: "9:50-10:40", subject: "DMGT", faculty: "Mr. V. Krishna", room: "Block C - Room 301" },
    { period: 3, time: "11:00-11:50", subject: "DBMS", faculty: "Dr. K. Saroja Devi", room: "Block C - Room 301" },
    { period: 4, time: "11:50-12:40", subject: "ES", faculty: "Mrs. S. L. Prasanna", room: "Block C - Room 301" },
    { period: 5, time: "1:40-2:30", subject: "JAVA", faculty: "Mrs. M. Sreedevi", room: "Block C - Room 301" },
    { period: 6, time: "2:30-3:20", subject: "AI", faculty: "Dr. P. V. Rao", room: "Block C - Room 301" },
    { period: 7, time: "3:20-4:10", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" },
    { period: 8, time: "4:10-5:00", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" }
  ],
  Saturday: [
    { period: 1, time: "9:00-9:50", subject: "ES", faculty: "Mrs. S. L. Prasanna", room: "Block C - Room 301" },
    { period: 2, time: "9:50-10:40", subject: "JAVA", faculty: "Mrs. M. Sreedevi", room: "Block C - Room 301" },
    { period: 3, time: "11:00-11:50", subject: "DMGT", faculty: "Mr. V. Krishna", room: "Block C - Room 301" },
    { period: 4, time: "11:50-12:40", subject: "DBMS", faculty: "Dr. K. Saroja Devi", room: "Block C - Room 301" },
    { period: 5, time: "1:40-2:30", subject: "Seminar", faculty: "Mrs. M. Sreedevi", room: "Seminar Hall" },
    { period: 6, time: "2:30-3:20", subject: "Library", faculty: "Central Library Staff", room: "Library" },
    { period: 7, time: "3:20-4:10", subject: "Sports", faculty: "Physical Director", room: "Grounds" },
    { period: 8, time: "4:10-5:00", subject: "Mentoring", faculty: "Mrs. M. Sreedevi", room: "Block C - Room 301" }
  ]
};

// 2. AI & ML (42) - Sec B Schedule
const scheduleAIML_B: DaySchedule = {
  Monday: [
    { period: 1, time: "9:00-9:50", subject: "DBMS", faculty: "Dr. K. Saroja Devi", room: "Block C - Room 302" },
    { period: 2, time: "9:50-10:40", subject: "JAVA", faculty: "Dr. B. Ramesh", room: "Block C - Room 302" },
    { period: 3, time: "11:00-11:50", subject: "AI", faculty: "Dr. P. V. Rao", room: "Block C - Room 302" },
    { period: 4, time: "11:50-12:40", subject: "DMGT", faculty: "Mr. V. Krishna", room: "Block C - Room 302" },
    { period: 5, time: "1:40-2:30", subject: "JAVA LAB", faculty: "Dr. B. Ramesh", room: "IT Lab 1" },
    { period: 6, time: "2:30-3:20", subject: "JAVA LAB", faculty: "Dr. B. Ramesh", room: "IT Lab 1" },
    { period: 7, time: "3:20-4:10", subject: "JAVA LAB", faculty: "Dr. B. Ramesh", room: "IT Lab 1" },
    { period: 8, time: "4:10-5:00", subject: "Mentoring", faculty: "Dr. B. Ramesh", room: "Block C - Room 302" }
  ],
  Tuesday: [
    { period: 1, time: "9:00-9:50", subject: "DMGT", faculty: "Mr. V. Krishna", room: "Block C - Room 302" },
    { period: 2, time: "9:50-10:40", subject: "UHV", faculty: "Mr. O. Subrahmanyam", room: "Block C - Room 302" },
    { period: 3, time: "11:00-11:50", subject: "JAVA", faculty: "Dr. B. Ramesh", room: "Block C - Room 302" },
    { period: 4, time: "11:50-12:40", subject: "ES", faculty: "Mrs. S. L. Prasanna", room: "Block C - Room 302" },
    { period: 5, time: "1:40-2:30", subject: "DBMS", faculty: "Dr. K. Saroja Devi", room: "Block C - Room 302" },
    { period: 6, time: "2:30-3:20", subject: "AI", faculty: "Dr. P. V. Rao", room: "Block C - Room 302" },
    { period: 7, time: "3:20-4:10", subject: "Library", faculty: "Central Library Staff", room: "Library" },
    { period: 8, time: "4:10-5:00", subject: "Sports", faculty: "Physical Director", room: "Grounds" }
  ],
  Wednesday: [
    { period: 1, time: "9:00-9:50", subject: "AI", faculty: "Dr. P. V. Rao", room: "Block C - Room 302" },
    { period: 2, time: "9:50-10:40", subject: "DBMS", faculty: "Dr. K. Saroja Devi", room: "Block C - Room 302" },
    { period: 3, time: "11:00-11:50", subject: "ES", faculty: "Mrs. S. L. Prasanna", room: "Block C - Room 302" },
    { period: 4, time: "11:50-12:40", subject: "JAVA", faculty: "Dr. B. Ramesh", room: "Block C - Room 302" },
    { period: 5, time: "1:40-2:30", subject: "AI LAB", faculty: "Dr. P. V. Rao", room: "AI Lab 2" },
    { period: 6, time: "2:30-3:20", subject: "AI LAB", faculty: "Dr. P. V. Rao", room: "AI Lab 2" },
    { period: 7, time: "3:20-4:10", subject: "AI LAB", faculty: "Dr. P. V. Rao", room: "AI Lab 2" },
    { period: 8, time: "4:10-5:00", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" }
  ],
  Thursday: [
    { period: 1, time: "9:00-9:50", subject: "JAVA", faculty: "Dr. B. Ramesh", room: "Block C - Room 302" },
    { period: 2, time: "9:50-10:40", subject: "DMGT", faculty: "Mr. V. Krishna", room: "Block C - Room 302" },
    { period: 3, time: "11:00-11:50", subject: "UHV", faculty: "Mr. O. Subrahmanyam", room: "Block C - Room 302" },
    { period: 4, time: "11:50-12:40", subject: "DBMS", faculty: "Dr. K. Saroja Devi", room: "Block C - Room 302" },
    { period: 5, time: "1:40-2:30", subject: "DBMS LAB", faculty: "Dr. K. Saroja Devi", room: "Computer Lab 3" },
    { period: 6, time: "2:30-3:20", subject: "DBMS LAB", faculty: "Dr. K. Saroja Devi", room: "Computer Lab 3" },
    { period: 7, time: "3:20-4:10", subject: "DBMS LAB", faculty: "Dr. K. Saroja Devi", room: "Computer Lab 3" },
    { period: 8, time: "4:10-5:00", subject: "Mentoring", faculty: "Dr. B. Ramesh", room: "Block C - Room 302" }
  ],
  Friday: [
    { period: 1, time: "9:00-9:50", subject: "ES", faculty: "Mrs. S. L. Prasanna", room: "Block C - Room 302" },
    { period: 2, time: "9:50-10:40", subject: "AI", faculty: "Dr. P. V. Rao", room: "Block C - Room 302" },
    { period: 3, time: "11:00-11:50", subject: "DBMS", faculty: "Dr. K. Saroja Devi", room: "Block C - Room 302" },
    { period: 4, time: "11:50-12:40", subject: "JAVA", faculty: "Dr. B. Ramesh", room: "Block C - Room 302" },
    { period: 5, time: "1:40-2:30", subject: "DMGT", faculty: "Mr. V. Krishna", room: "Block C - Room 302" },
    { period: 6, time: "2:30-3:20", subject: "UHV", faculty: "Mr. O. Subrahmanyam", room: "Block C - Room 302" },
    { period: 7, time: "3:20-4:10", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" },
    { period: 8, time: "4:10-5:00", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" }
  ],
  Saturday: [
    { period: 1, time: "9:00-9:50", subject: "DMGT", faculty: "Mr. V. Krishna", room: "Block C - Room 302" },
    { period: 2, time: "9:50-10:40", subject: "DBMS", faculty: "Dr. K. Saroja Devi", room: "Block C - Room 302" },
    { period: 3, time: "11:00-11:50", subject: "JAVA", faculty: "Dr. B. Ramesh", room: "Block C - Room 302" },
    { period: 4, time: "11:50-12:40", subject: "AI", faculty: "Dr. P. V. Rao", room: "Block C - Room 302" },
    { period: 5, time: "1:40-2:30", subject: "Seminar", faculty: "Dr. B. Ramesh", room: "Seminar Hall" },
    { period: 6, time: "2:30-3:20", subject: "Library", faculty: "Central Library Staff", room: "Library" },
    { period: 7, time: "3:20-4:10", subject: "Sports", faculty: "Physical Director", room: "Grounds" },
    { period: 8, time: "4:10-5:00", subject: "Mentoring", faculty: "Dr. B. Ramesh", room: "Block C - Room 302" }
  ]
};

// 3. AI & DS (45) - Sec A Schedule
const scheduleAIDS_A: DaySchedule = {
  Monday: [
    { period: 1, time: "9:00-9:50", subject: "DMGT", faculty: "Mrs. A. Padma", room: "Block C - Room 303" },
    { period: 2, time: "9:50-10:40", subject: "DBMS", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 303" },
    { period: 3, time: "11:00-11:50", subject: "ADSA", faculty: "Mr. P. Sita Rama Murty", room: "Block C - Room 303" },
    { period: 4, time: "11:50-12:40", subject: "JAVA", faculty: "Mr. G. Kiran Varma", room: "Block C - Room 303" },
    { period: 5, time: "1:40-2:30", subject: "UHV", faculty: "Mr. O. Subrahmanyam", room: "Block C - Room 303" },
    { period: 6, time: "2:30-3:20", subject: "ES", faculty: "Mrs. M. Sakku Bai", room: "Block C - Room 303" },
    { period: 7, time: "3:20-4:10", subject: "Mentoring", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 303" },
    { period: 8, time: "4:10-5:00", subject: "Library", faculty: "Central Library Staff", room: "Library" }
  ],
  Tuesday: [
    { period: 1, time: "9:00-9:50", subject: "JAVA", faculty: "Mr. G. Kiran Varma", room: "Block C - Room 303" },
    { period: 2, time: "9:50-10:40", subject: "ADSA", faculty: "Mr. P. Sita Rama Murty", room: "Block C - Room 303" },
    { period: 3, time: "11:00-11:50", subject: "DBMS", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 303" },
    { period: 4, time: "11:50-12:40", subject: "DMGT", faculty: "Mrs. A. Padma", room: "Block C - Room 303" },
    { period: 5, time: "1:40-2:30", subject: "JAVA LAB", faculty: "Mr. G. Kiran Varma", room: "DS Lab 1" },
    { period: 6, time: "2:30-3:20", subject: "JAVA LAB", faculty: "Mr. G. Kiran Varma", room: "DS Lab 1" },
    { period: 7, time: "3:20-4:10", subject: "JAVA LAB", faculty: "Mr. G. Kiran Varma", room: "DS Lab 1" },
    { period: 8, time: "4:10-5:00", subject: "Sports", faculty: "Physical Director", room: "Grounds" }
  ],
  Wednesday: [
    { period: 1, time: "9:00-9:50", subject: "ADSA", faculty: "Mr. P. Sita Rama Murty", room: "Block C - Room 303" },
    { period: 2, time: "9:50-10:40", subject: "DMGT", faculty: "Mrs. A. Padma", room: "Block C - Room 303" },
    { period: 3, time: "11:00-11:50", subject: "JAVA", faculty: "Mr. G. Kiran Varma", room: "Block C - Room 303" },
    { period: 4, time: "11:50-12:40", subject: "DBMS", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 303" },
    { period: 5, time: "1:40-2:30", subject: "ADSA LAB", faculty: "Mr. P. Sita Rama Murty", room: "DS Lab 2" },
    { period: 6, time: "2:30-3:20", subject: "ADSA LAB", faculty: "Mr. P. Sita Rama Murty", room: "DS Lab 2" },
    { period: 7, time: "3:20-4:10", subject: "ADSA LAB", faculty: "Mr. P. Sita Rama Murty", room: "DS Lab 2" },
    { period: 8, time: "4:10-5:00", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" }
  ],
  Thursday: [
    { period: 1, time: "9:00-9:50", subject: "DBMS", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 303" },
    { period: 2, time: "9:50-10:40", subject: "UHV", faculty: "Mr. O. Subrahmanyam", room: "Block C - Room 303" },
    { period: 3, time: "11:00-11:50", subject: "DMGT", faculty: "Mrs. A. Padma", room: "Block C - Room 303" },
    { period: 4, time: "11:50-12:40", subject: "ES", faculty: "Mrs. M. Sakku Bai", room: "Block C - Room 303" },
    { period: 5, time: "1:40-2:30", subject: "DBMS LAB", faculty: "Mrs. M. Uma Devi", room: "DBMS Lab" },
    { period: 6, time: "2:30-3:20", subject: "DBMS LAB", faculty: "Mrs. M. Uma Devi", room: "DBMS Lab" },
    { period: 7, time: "3:20-4:10", subject: "DBMS LAB", faculty: "Mrs. M. Uma Devi", room: "DBMS Lab" },
    { period: 8, time: "4:10-5:00", subject: "Mentoring", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 303" }
  ],
  Friday: [
    { period: 1, time: "9:00-9:50", subject: "ES", faculty: "Mrs. M. Sakku Bai", room: "Block C - Room 303" },
    { period: 2, time: "9:50-10:40", subject: "JAVA", faculty: "Mr. G. Kiran Varma", room: "Block C - Room 303" },
    { period: 3, time: "11:00-11:50", subject: "ADSA", faculty: "Mr. P. Sita Rama Murty", room: "Block C - Room 303" },
    { period: 4, time: "11:50-12:40", subject: "UHV", faculty: "Mr. O. Subrahmanyam", room: "Block C - Room 303" },
    { period: 5, time: "1:40-2:30", subject: "PYTHON LAB", faculty: "Mrs. D. Mamatha", room: "Python Lab" },
    { period: 6, time: "2:30-3:20", subject: "PYTHON LAB", faculty: "Mrs. D. Mamatha", room: "Python Lab" },
    { period: 7, time: "3:20-4:10", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" },
    { period: 8, time: "4:10-5:00", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" }
  ],
  Saturday: [
    { period: 1, time: "9:00-9:50", subject: "DMGT", faculty: "Mrs. A. Padma", room: "Block C - Room 303" },
    { period: 2, time: "9:50-10:40", subject: "DBMS", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 303" },
    { period: 3, time: "11:00-11:50", subject: "ADSA", faculty: "Mr. P. Sita Rama Murty", room: "Block C - Room 303" },
    { period: 4, time: "11:50-12:40", subject: "JAVA", faculty: "Mr. G. Kiran Varma", room: "Block C - Room 303" },
    { period: 5, time: "1:40-2:30", subject: "Seminar", faculty: "Mrs. M. Uma Devi", room: "Seminar Hall" },
    { period: 6, time: "2:30-3:20", subject: "Library", faculty: "Central Library Staff", room: "Library" },
    { period: 7, time: "3:20-4:10", subject: "Sports", faculty: "Physical Director", room: "Grounds" },
    { period: 8, time: "4:10-5:00", subject: "Mentoring", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 303" }
  ]
};

// 4. AI & DS (45) - Sec B Schedule
const scheduleAIDS_B: DaySchedule = {
  Monday: [
    { period: 1, time: "9:00-9:50", subject: "ADSA", faculty: "Mrs. E. Shalini", room: "Block C - Room 304" },
    { period: 2, time: "9:50-10:40", subject: "DMGT", faculty: "Mrs. K.S. Supriya", room: "Block C - Room 304" },
    { period: 3, time: "11:00-11:50", subject: "JAVA", faculty: "Mr. G. Kiran Varma", room: "Block C - Room 304" },
    { period: 4, time: "11:50-12:40", subject: "DBMS", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 304" },
    { period: 5, time: "1:40-2:30", subject: "UHV", faculty: "Mr. O. Subrahmanyam", room: "Block C - Room 304" },
    { period: 6, time: "2:30-3:20", subject: "ES", faculty: "Mrs. M. Sakku Bai", room: "Block C - Room 304" },
    { period: 7, time: "3:20-4:10", subject: "Mentoring", faculty: "Mrs. E. Shalini", room: "Block C - Room 304" },
    { period: 8, time: "4:10-5:00", subject: "Library", faculty: "Central Library Staff", room: "Library" }
  ],
  Tuesday: [
    { period: 1, time: "9:00-9:50", subject: "DBMS", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 304" },
    { period: 2, time: "9:50-10:40", subject: "JAVA", faculty: "Mr. G. Kiran Varma", room: "Block C - Room 304" },
    { period: 3, time: "11:00-11:50", subject: "ADSA", faculty: "Mrs. E. Shalini", room: "Block C - Room 304" },
    { period: 4, time: "11:50-12:40", subject: "DMGT", faculty: "Mrs. K.S. Supriya", room: "Block C - Room 304" },
    { period: 5, time: "1:40-2:30", subject: "ADSA LAB", faculty: "Mrs. E. Shalini", room: "DS Lab 2" },
    { period: 6, time: "2:30-3:20", subject: "ADSA LAB", faculty: "Mrs. E. Shalini", room: "DS Lab 2" },
    { period: 7, time: "3:20-4:10", subject: "ADSA LAB", faculty: "Mrs. E. Shalini", room: "DS Lab 2" },
    { period: 8, time: "4:10-5:00", subject: "Sports", faculty: "Physical Director", room: "Grounds" }
  ],
  Wednesday: [
    { period: 1, time: "9:00-9:50", subject: "DMGT", faculty: "Mrs. K.S. Supriya", room: "Block C - Room 304" },
    { period: 2, time: "9:50-10:40", subject: "ADSA", faculty: "Mrs. E. Shalini", room: "Block C - Room 304" },
    { period: 3, time: "11:00-11:50", subject: "DBMS", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 304" },
    { period: 4, time: "11:50-12:40", subject: "JAVA", faculty: "Mr. G. Kiran Varma", room: "Block C - Room 304" },
    { period: 5, time: "1:40-2:30", subject: "JAVA LAB", faculty: "Mr. G. Kiran Varma", room: "DS Lab 1" },
    { period: 6, time: "2:30-3:20", subject: "JAVA LAB", faculty: "Mr. G. Kiran Varma", room: "DS Lab 1" },
    { period: 7, time: "3:20-4:10", subject: "JAVA LAB", faculty: "Mr. G. Kiran Varma", room: "DS Lab 1" },
    { period: 8, time: "4:10-5:00", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" }
  ],
  Thursday: [
    { period: 1, time: "9:00-9:50", subject: "JAVA", faculty: "Mr. G. Kiran Varma", room: "Block C - Room 304" },
    { period: 2, time: "9:50-10:40", subject: "DBMS", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 304" },
    { period: 3, time: "11:00-11:50", subject: "UHV", faculty: "Mr. O. Subrahmanyam", room: "Block C - Room 304" },
    { period: 4, time: "11:50-12:40", subject: "ES", faculty: "Mrs. M. Sakku Bai", room: "Block C - Room 304" },
    { period: 5, time: "1:40-2:30", subject: "DBMS LAB", faculty: "Mrs. M. Uma Devi", room: "DBMS Lab" },
    { period: 6, time: "2:30-3:20", subject: "DBMS LAB", faculty: "Mrs. M. Uma Devi", room: "DBMS Lab" },
    { period: 7, time: "3:20-4:10", subject: "DBMS LAB", faculty: "Mrs. M. Uma Devi", room: "DBMS Lab" },
    { period: 8, time: "4:10-5:00", subject: "Mentoring", faculty: "Mrs. E. Shalini", room: "Block C - Room 304" }
  ],
  Friday: [
    { period: 1, time: "9:00-9:50", subject: "ES", faculty: "Mrs. M. Sakku Bai", room: "Block C - Room 304" },
    { period: 2, time: "9:50-10:40", subject: "DMGT", faculty: "Mrs. K.S. Supriya", room: "Block C - Room 304" },
    { period: 3, time: "11:00-11:50", subject: "ADSA", faculty: "Mrs. E. Shalini", room: "Block C - Room 304" },
    { period: 4, time: "11:50-12:40", subject: "JAVA", faculty: "Mr. G. Kiran Varma", room: "Block C - Room 304" },
    { period: 5, time: "1:40-2:30", subject: "PYTHON LAB", faculty: "Mrs. D. Mamatha", room: "Python Lab" },
    { period: 6, time: "2:30-3:20", subject: "PYTHON LAB", faculty: "Mrs. D. Mamatha", room: "Python Lab" },
    { period: 7, time: "3:20-4:10", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" },
    { period: 8, time: "4:10-5:00", subject: "CRT", faculty: "T&P Trainers", room: "Seminar Hall" }
  ],
  Saturday: [
    { period: 1, time: "9:00-9:50", subject: "ADSA", faculty: "Mrs. E. Shalini", room: "Block C - Room 304" },
    { period: 2, time: "9:50-10:40", subject: "JAVA", faculty: "Mr. G. Kiran Varma", room: "Block C - Room 304" },
    { period: 3, time: "11:00-11:50", subject: "DMGT", faculty: "Mrs. K.S. Supriya", room: "Block C - Room 304" },
    { period: 4, time: "11:50-12:40", subject: "DBMS", faculty: "Mrs. M. Uma Devi", room: "Block C - Room 304" },
    { period: 5, time: "1:40-2:30", subject: "Seminar", faculty: "Mrs. E. Shalini", room: "Seminar Hall" },
    { period: 6, time: "2:30-3:20", subject: "Library", faculty: "Central Library Staff", room: "Library" },
    { period: 7, time: "3:20-4:10", subject: "Sports", faculty: "Physical Director", room: "Grounds" },
    { period: 8, time: "4:10-5:00", subject: "Mentoring", faculty: "Mrs. E. Shalini", room: "Block C - Room 304" }
  ]
};

// Builder helper to generate complete objects
function createTimetableObject(
  branchCode: string,
  branchName: string,
  year: number,
  semester: number,
  section: string,
  classIncharge: string,
  roomNo: string,
  schedule: DaySchedule
): Timetable {
  const { facultyMappings, scheduleGrid } = buildScheduleGridAndFaculty(roomNo, schedule);

  return {
    id: `inst-vishnu_${branchCode}_${year}_${semester}_${section}`,
    branchCode,
    branchName,
    year,
    semester,
    section,
    classIncharge,
    roomNo,
    roomNumber: roomNo,
    academicYear: year,
    academicYearLabel: year === 2 ? 'II B.Tech' : year === 1 ? 'I B.Tech' : year === 3 ? 'III B.Tech' : 'IV B.Tech',
    semesterLabel: semester === 1 ? '1st Semester' : '2nd Semester',
    schedule,
    facultyMappings,
    scheduleGrid
  };
}

export const TIMETABLES: Timetable[] = [
  createTimetableObject("42", "AI & ML", 2, 1, "A", "Mrs. M. Sreedevi", "Block C - Room 301", scheduleAIML_A),
  createTimetableObject("42", "AI & ML", 2, 1, "B", "Dr. B. Ramesh", "Block C - Room 302", scheduleAIML_B),
  createTimetableObject("45", "AI & DS", 2, 1, "A", "Mrs. M. Uma Devi", "Block C - Room 303", scheduleAIDS_A),
  createTimetableObject("45", "AI & DS", 2, 1, "B", "Mrs. E. Shalini", "Block C - Room 304", scheduleAIDS_B)
];

/**
 * STEP 3: SIMPLE, DIRECT LOOKUP FUNCTION
 */
export function getTimetable(
  branchCode: string,
  year: number,
  semester: number,
  section: string
): Timetable | undefined {
  const cleanBranch = String(branchCode).trim();
  const cleanYear = Number(year);
  const cleanSem = Number(semester);
  const cleanSection = String(section).trim().toUpperCase();

  console.log(
    `[TimetableLookup] Searching for -> branchCode: "${cleanBranch}", year: ${cleanYear}, semester: ${cleanSem}, section: "${cleanSection}"`
  );

  const found = TIMETABLES.find(t =>
    t.branchCode === cleanBranch &&
    t.year === cleanYear &&
    t.semester === cleanSem &&
    t.section.toUpperCase() === cleanSection
  );

  if (found) {
    console.log(
      `[TimetableLookup] MATCH SUCCESS: ${found.branchName} (${found.branchCode}) Year ${found.year} Sem ${found.semester} Sec ${found.section} -> Room: ${found.roomNo}, Incharge: ${found.classIncharge}`
    );
  } else {
    console.warn(
      `[TimetableLookup] NO MATCH FOUND for branchCode="${cleanBranch}", year=${cleanYear}, semester=${cleanSem}, section="${cleanSection}"`
    );
  }

  return found;
}
