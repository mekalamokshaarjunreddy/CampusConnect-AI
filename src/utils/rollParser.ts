/**
 * Institutional Student Roll Number & Branch / Academic Year Parser
 * 
 * Pattern format: [YY][2 letters][1a|5a|[a-z0-9]{2}][BRANCH CODE][SERIAL]@vishnu.edu.in
 * Example: 25pa1a4285@vishnu.edu.in
 * - "25" = Admission Year (2025)
 * - "42" = Branch code (AI & ML)
 * - "85" = Serial number
 */

export interface BranchDefinition {
  code: string;
  shortName: string;
  fullName: string;
  departmentCategory: string;
}

export const BRANCH_CODES: Record<string, BranchDefinition> = {
  '42': {
    code: '42',
    shortName: 'AI & ML',
    fullName: 'Artificial Intelligence & Machine Learning',
    departmentCategory: 'Computer Science & AI'
  },
  '45': {
    code: '45',
    shortName: 'AI & DS',
    fullName: 'Artificial Intelligence & Data Science',
    departmentCategory: 'Computer Science & Data'
  },
  '05': {
    code: '05',
    shortName: 'CSE',
    fullName: 'Computer Science & Engineering',
    departmentCategory: 'Computer Science'
  },
  '04': {
    code: '04',
    shortName: 'ECE',
    fullName: 'Electronics & Communication Engineering',
    departmentCategory: 'Electronics & Communication'
  },
  '01': {
    code: '01',
    shortName: 'Civil',
    fullName: 'Civil Engineering',
    departmentCategory: 'Civil Engineering'
  },
  '02': {
    code: '02',
    shortName: 'EEE',
    fullName: 'Electrical & Electronics Engineering',
    departmentCategory: 'Electrical Engineering'
  },
  '03': {
    code: '03',
    shortName: 'Mechanical',
    fullName: 'Mechanical Engineering',
    departmentCategory: 'Mechanical Engineering'
  },
  '12': {
    code: '12',
    shortName: 'IT',
    fullName: 'Information Technology',
    departmentCategory: 'Information Technology'
  },
  '57': {
    code: '57',
    shortName: 'CSBS',
    fullName: 'Computer Science & Business Systems',
    departmentCategory: 'Computer Science & Business'
  }
};

export interface ParsedStudentRollInfo {
  isValidPattern: boolean;
  rollNumber: string;
  admissionYear: number;
  academicYear: number; // 1, 2, 3, 4
  yearLabel: string; // e.g. "B.Tech / 2nd Year"
  shortYearLabel: string; // e.g. "2nd Year"
  branchCode: string;
  branchShortName: string; // e.g. "AI & ML"
  branchFullName: string;  // e.g. "Artificial Intelligence & Machine Learning"
  serialNumber: string;
  collegeCode: string;     // e.g. "PA"
}

/**
 * Calculates dynamic academic year based on admission year and reference date.
 * Assumes university academic year starts in July/August (month >= 7).
 */
export function calculateAcademicYear(admissionYear: number, referenceDate: Date = new Date()): {
  yearNumber: number;
  yearLabel: string;
  shortYearLabel: string;
} {
  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth() + 1; // 1 to 12

  // In Indian technical universities, academic year advances in July (Month 7)
  const isSecondSemesterOrNewTerm = currentMonth >= 7;
  const yearsDiff = currentYear - admissionYear;
  const yearNumber = yearsDiff + (isSecondSemesterOrNewTerm ? 1 : 0);

  if (yearNumber <= 1) {
    return { yearNumber: 1, yearLabel: 'B.Tech / 1st Year', shortYearLabel: '1st Year' };
  } else if (yearNumber === 2) {
    return { yearNumber: 2, yearLabel: 'B.Tech / 2nd Year', shortYearLabel: '2nd Year' };
  } else if (yearNumber === 3) {
    return { yearNumber: 3, yearLabel: 'B.Tech / 3rd Year', shortYearLabel: '3rd Year' };
  } else if (yearNumber === 4) {
    return { yearNumber: 4, yearLabel: 'B.Tech / 4th Year', shortYearLabel: '4th Year' };
  } else {
    return { yearNumber: Math.max(1, Math.min(4, yearNumber)), yearLabel: 'B.Tech Alumni / Graduated', shortYearLabel: 'Alumni' };
  }
}

/**
 * Parses email or roll number input into structured student branch and academic year information.
 * Gracefully returns null if the pattern is not matched so the user is prompted manually.
 */
export function parseStudentRollNumber(
  input: string,
  referenceDate: Date = new Date()
): ParsedStudentRollInfo | null {
  if (!input || typeof input !== 'string') return null;

  // Extract username before '@' if full email passed
  const localPart = input.includes('@') ? input.split('@')[0].trim().toLowerCase() : input.trim().toLowerCase();

  // Pattern: [YY (2 digits)][College Code (2 letters)][Entry (1a/5a/etc.)][Branch (2 digits)][Serial (2 alphanumeric)]
  // Example: 25pa1a4285
  const rollRegex = /^(\d{2})([a-z]{2})(?:1a|5a|[0-9a-z]{2})(\d{2})([0-9a-z]{2})$/i;
  const match = localPart.match(rollRegex);

  if (!match) {
    return null;
  }

  const [, yyStr, collegeCodeStr, branchCodeStr, serialStr] = match;
  const admissionYear = 2000 + parseInt(yyStr, 10);
  const branchInfo = BRANCH_CODES[branchCodeStr];

  if (!branchInfo) {
    // Unrecognized branch code -> fallback gracefully
    return null;
  }

  const yearCalc = calculateAcademicYear(admissionYear, referenceDate);

  return {
    isValidPattern: true,
    rollNumber: localPart.toUpperCase(),
    admissionYear,
    academicYear: yearCalc.yearNumber,
    yearLabel: yearCalc.yearLabel,
    shortYearLabel: yearCalc.shortYearLabel,
    branchCode: branchCodeStr,
    branchShortName: branchInfo.shortName,
    branchFullName: branchInfo.fullName,
    serialNumber: serialStr.toUpperCase(),
    collegeCode: collegeCodeStr.toUpperCase()
  };
}
