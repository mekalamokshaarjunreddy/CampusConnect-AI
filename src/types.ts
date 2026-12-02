export type UserRole = 'STUDENT' | 'FACULTY' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  institutionId: string;
  department: string;
  rollNumber?: string; // Student Roll No or Employee ID
  branchCode?: string; // e.g. "42", "45", "05", etc.
  branchShortName?: string; // e.g. "AI & ML", "AI & DS", "CSE"
  admissionYear?: number; // e.g. 2025
  academicYearNumber?: number; // 1, 2, 3, 4
  yearOrDesignation?: string; // e.g. "B.Tech / 2nd Year" or "Associate Professor"
  section?: string; // 'A', 'B', 'C', etc.
  semester?: number; // 1 or 2
  avatarUrl?: string;
  isVerified: boolean;
  isProfileCompleted?: boolean; // Whether real name and profile have been explicitly completed
  creditScore?: number; // Base 100 points
  totalLends?: number; // Total completed lends
  totalBorrows?: number; // Total completed borrows
  penaltyCount?: number; // Overdue / reported count
  createdAt: string;
}

export interface Institution {
  id: string;
  name: string;
  shortName: string;
  domain: string; // e.g. "stanford.edu" or "andhrauniversity.edu.in"
  region?: string; // e.g. "Andhra Pradesh" or "Global"
  logoUrl?: string;
  accentColor: string; // e.g. "#1E3A8A" or custom hex
  officialPortalUrl: string;
  address: string;
  knowledgeBaseDocs: KnowledgeBaseDoc[];
}

export interface KnowledgeBaseDoc {
  id: string;
  title: string;
  category: 'Academics' | 'Logistics' | 'Facilities' | 'Policies' | 'General';
  content: string;
  updatedAt: string;
}

export interface Announcement {
  id: string;
  institutionId: string;
  title: string;
  content: string;
  authorName: string;
  authorRole: UserRole;
  category: 'Academic' | 'Event' | 'Emergency' | 'General';
  isPinned?: boolean;
  createdAt: string;
}

export interface PeriodDefinition {
  periodNumber: number; // 1 to 8
  label: string;        // "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"
  startTime: string;    // "09:00"
  endTime: string;      // "09:50"
  timeRange: string;    // "9:00-9:50"
}

export interface TimetableCell {
  subjectCode: string;   // e.g. "JAVA", "ADSA LAB", "DMGT", "LIBRARY"
  subjectName: string;   // e.g. "Object Oriented Programming Through Java"
  facultyName?: string;  // e.g. "Mr. G. Kiran Varma"
  roomNumber?: string;   // e.g. "Room 204" or "Lab 2"
  isCancelled?: boolean; // Faculty cancellation flag
  cancellationNotice?: string;
  span?: number;         // number of periods spanned (e.g. 4 for Python 1-4, 3 for Labs 2-4 or 5-7, 2 for Labs 6-7)
  isCoveredBySpan?: boolean; // true if this cell is consumed by an earlier period's span
  type?: 'THEORY' | 'LAB' | 'SPECIAL' | 'BREAK';
}

export interface FacultySubjectMapping {
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  facultyDesignation?: string;
  contactEmail?: string;
  type: 'THEORY' | 'LAB' | 'SPECIAL';
}

export type DayOfWeekKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export interface InstitutionalTimetable {
  id: string; // e.g. "inst-vishnu_45_2_1_A"
  institutionId: string; // "inst-vishnu"
  institutionName: string; // "Vishnu Institute of Technology (VITB, Bhimavaram)"
  branchCode: string;      // "45" (AI & DS), "42" (AI & ML), etc.
  branchName: string;      // "Artificial Intelligence & Data Science"
  academicYear: number;    // 2 (II B.Tech)
  academicYearLabel: string; // "II B.Tech"
  semester: number;        // 1 (I Semester)
  semesterLabel: string;   // "I Semester"
  section: string;         // "A" or "B"
  roomNumber: string;      // "R-204" / "Block A - 201"
  classIncharge: string;   // "Mrs. M Uma Devi" / "Mrs. E. Shalini"
  wefDate: string;         // "20-07-2026"
  lastUpdated: string;
  periodDefinitions: PeriodDefinition[];
  scheduleGrid: {
    Mon: TimetableCell[];
    Tue: TimetableCell[];
    Wed: TimetableCell[];
    Thu: TimetableCell[];
    Fri: TimetableCell[];
    Sat: TimetableCell[];
  };
  facultyMappings: FacultySubjectMapping[];
}

export interface AttendanceRecord {
  id: string;                    // e.g. "inst-vishnu_45_A_JAVA_2026-08-17_student123"
  institutionId: string;         // e.g. "inst-vishnu"
  branchCode: string;            // e.g. "45"
  academicYear: number;          // e.g. 2
  semester: number;              // e.g. 1
  section: string;               // e.g. "A"
  subjectCode: string;           // e.g. "JAVA"
  subjectName: string;           // e.g. "Object Oriented Programming Through Java"
  date: string;                  // e.g. "2026-08-17"
  periodNumber?: number;         // e.g. 1
  studentId: string;             // e.g. "user-123"
  studentName: string;           // e.g. "Rahul Sharma"
  rollNumber: string;            // e.g. "25pa1a4285"
  status: 'PRESENT' | 'ABSENT';  // attendance status
  markedByFacultyId: string;     // e.g. "faculty-1"
  markedByFacultyName: string;   // e.g. "Mr. G. Kiran Varma"
  updatedAt: string;             // ISO timestamp
}

export interface AcademicRecord {
  id: string;                    // e.g. "inst-vishnu_45_A_JAVA_Mid 1_student123"
  institutionId: string;         // e.g. "inst-vishnu"
  branchCode: string;            // e.g. "45"
  academicYear: string | number; // e.g. "II B.Tech"
  semester: string | number;     // e.g. "Semester I"
  section: string;               // e.g. "A"
  subjectCode: string;           // e.g. "JAVA"
  subjectName: string;           // e.g. "Object Oriented Programming Through Java"
  examType: string;              // e.g. "Mid Exam 1", "Mid Exam 2", "Semester Exam"
  studentId: string;             // e.g. "user-123"
  studentName: string;           // e.g. "Rahul Sharma"
  rollNumber: string;            // e.g. "25pa1a4285"
  marksObtained: number;         // e.g. 24
  maxMarks: number;              // e.g. 30
  enteredByFacultyId: string;    // e.g. "faculty-1"
  enteredByFacultyName: string;  // e.g. "Mr. G. Kiran Varma"
  updatedAt: string;             // ISO timestamp
}

export interface TimetableSlot {
  id: string;
  institutionId: string;
  courseCode: string;
  courseName: string;
  instructorName: string;
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string; // "09:00"
  endTime: string;   // "10:30"
  room: string;
  building: string;
  department: string;
  targetYear?: string;
  isCancelled?: boolean;
  cancellationNotice?: string;
}

export interface LostAndFoundItem {
  id: string;
  institutionId: string;
  type: 'LOST' | 'FOUND';
  title: string;
  category: 'Electronics' | 'ID/Cards' | 'Books' | 'Clothing' | 'Keys' | 'Accessories' | 'Other';
  description: string;
  location: string;
  dateTime: string;
  imageUrl?: string;
  reporterId: string;
  reporterName: string;
  reporterEmail: string;
  contactPhone?: string;
  status: 'OPEN' | 'RESOLVED';
  createdAt: string;
}

export interface BorrowItem {
  id: string;
  institutionId: string;
  type: 'REQUEST' | 'OFFER'; // Request = "I need X", Offer = "I am lending X"
  title: string;
  category: 'Textbooks' | 'Electronics' | 'Lab Gear' | 'Sports' | 'Miscellaneous';
  description: string;
  duration: string; // e.g. "3 days", "Exam week"
  condition?: string;
  imageUrl?: string;
  ownerId: string;
  ownerName: string;
  ownerDepartment: string;
  ownerCreditScore?: number; // Base 100 points
  ownerIsNewUser?: boolean;
  status: 'AVAILABLE' | 'REQUESTED' | 'LENT' | 'CLOSED';
  createdAt: string;
}

export type TransactionStatus =
  | 'REQUESTED'       // Borrower requested item; waiting for lender acceptance
  | 'ACCEPTED'        // Lender accepted; ready for in-person handoff
  | 'IN_PROGRESS'     // Borrower scanned Lender's QR; item handed over
  | 'RETURNED'        // Lender scanned Borrower's return QR; exchange completed
  | 'OVERDUE'         // Return date passed without return scan; penalty flagged
  | 'CANCELLED';

export interface BorrowTransaction {
  id: string;
  institutionId: string;
  itemId: string;
  itemTitle: string;
  itemCategory: string;
  imageUrl?: string;

  lenderId: string;
  lenderName: string;
  lenderEmail: string;
  lenderCreditScore?: number;

  borrowerId: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowerCreditScore?: number;

  status: TransactionStatus;

  // Handoff Verification (Step 1: Lender shows QR, Borrower scans)
  handoffQrCode: string;
  handedOverAt?: string;

  // Return Verification (Step 2: Borrower shows QR, Lender scans)
  returnQrCode: string;
  returnedAt?: string;

  agreedDurationDays: number;
  expectedReturnDate: string; // ISO String
  gracePeriodDeadline: string; // expectedReturnDate + 2 days

  creditsAwarded?: {
    lenderPoints?: number;
    borrowerPoints?: number;
    penaltyPoints?: number;
    appliedAt?: string;
  };

  createdAt: string;
  updatedAt: string;
}

export interface ShuttleStop {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface ShuttleRoute {
  id: string;
  institutionId: string;
  routeName: string;
  routeColor: string;
  operatingHours: string;
  frequencyMinutes: number;
  stops: ShuttleStop[];
  nextArrivals: { stopName: string; minutes: number }[];
  currentLocation?: { lat: number; lng: number; lastUpdated: string };
}

export interface CampusBuilding {
  id: string;
  institutionId: string;
  name: string;
  code: string;
  category: 'Academic' | 'Library' | 'Hostel' | 'Dining' | 'Sports' | 'Admin' | 'Transport';
  description: string;
  latitude: number;
  longitude: number;
  floors?: number;
  openingHours?: string;
  xPct: number; // percentage coordinates for vector map rendering (0 - 100)
  yPct: number;
}

export interface ExecutedAction {
  type: 'ADD_TIMETABLE' | 'CANCEL_CLASS' | 'POST_LOST_ITEM' | 'POST_GEAR_ITEM' | 'POST_ANNOUNCEMENT';
  title: string;
  details: string;
  targetTab?: 'timetable' | 'lostfound' | 'borrowlend' | 'dashboard';
  data?: any;
}

export interface EmailDeliveryInfo {
  sent: boolean;
  provider: 'resend' | 'sendgrid' | 'smtp' | 'ethereal' | 'preview';
  messageId?: string;
  previewUrl?: string;
  recipient: string;
  subject: string;
  htmlContent: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  isEscalated?: boolean;
  sources?: string[];
  executedActions?: ExecutedAction[];
}
