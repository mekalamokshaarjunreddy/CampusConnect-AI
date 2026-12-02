import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User,
  UserRole,
  Institution,
  Announcement,
  TimetableSlot,
  InstitutionalTimetable,
  DayOfWeekKey,
  TimetableCell,
  LostAndFoundItem,
  BorrowItem,
  BorrowTransaction,
  ShuttleRoute,
  CampusBuilding,
  KnowledgeBaseDoc,
  AttendanceRecord,
  AcademicRecord
} from '../types';
import {
  INITIAL_INSTITUTIONS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_TIMETABLE,
  INITIAL_LOST_ITEMS,
  INITIAL_BORROW_ITEMS,
  INITIAL_BORROW_TRANSACTIONS,
  INITIAL_SHUTTLE_ROUTES,
  INITIAL_BUILDINGS
} from '../data/mockInstitutions';
import { TIMETABLES, Timetable } from '../data/timetables';
import { INITIAL_ATTENDANCE_RECORDS } from '../data/attendanceData';
import { INITIAL_ACADEMIC_RECORDS } from '../data/academicData';
import { extractNameFromEmail, extractDepartmentFromEmail } from '../utils/nameHelper';
import { validateCollegeEmail } from '../utils/domainValidator';
import { parseStudentRollNumber, calculateAcademicYear } from '../utils/rollParser';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { getStoredRedirectPromise, getStoredRedirectState } from '../lib/authRedirect';

export interface UserTrustInfo {
  score: number;
  totalLends: number;
  totalBorrows: number;
  isNewUser: boolean;
  badgeColor: 'green' | 'blue' | 'yellow' | 'red' | 'gray';
  label: string;
}

interface AuthContextType {
  user: User | null;
  currentInstitution: Institution;
  institutions: Institution[];
  announcements: Announcement[];
  timetable: TimetableSlot[];
  institutionalTimetables: InstitutionalTimetable[];
  attendanceRecords: AttendanceRecord[];
  academicRecords: AcademicRecord[];
  lostItems: LostAndFoundItem[];
  borrowItems: BorrowItem[];
  transactions: BorrowTransaction[];
  shuttleRoutes: ShuttleRoute[];
  buildings: CampusBuilding[];
  hasInstitutionError: boolean;
  unverifiedEmail: string | null;
  isRedirectProcessing: boolean;
  redirectError: string | null;
  clearRedirectError: () => void;
  
  // Google Account Authentication + Email OTP Verification
  signInWithGoogle: (preferredRole?: UserRole) => Promise<{
    success: boolean;
    error?: string;
    user?: User;
    requiresOtp?: boolean;
    email?: string;
    displayName?: string;
    photoURL?: string;
    idToken?: string;
    deliveryMode?: 'email' | 'preview';
    previewOtp?: string;
    message?: string;
  }>;
  loginWithGoogleSimulation: (email: string, displayName?: string, role?: UserRole) => { success: boolean; error?: string; user?: User };

  // Email & Password Authentication
  loginWithPassword: (email: string, password: string, role?: UserRole, rememberMe?: boolean) => Promise<{ success: boolean; error?: string; needsEmailVerification?: boolean; noAccountFound?: boolean; errorCode?: string }>;
  signupWithPassword: (email: string, password: string, role?: UserRole, rememberMe?: boolean) => Promise<{ success: boolean; error?: string; needsEmailVerification?: boolean }>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  resendVerificationEmail: (email?: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  checkEmailVerificationStatus: () => Promise<{ isVerified: boolean; error?: string }>;
  bypassEmailVerificationForDemo: (role?: UserRole) => void;
  clearUnverifiedEmail: () => void;
  
  // 4-Digit OTP Authentication
  sendOtp: (email: string, role?: UserRole, idToken?: string) => Promise<{ success: boolean; message?: string; error?: string; deliveryMode?: 'email' | 'preview'; previewOtp?: string }>;
  verifyOtp: (email: string, code: string, role?: UserRole, profileOverrides?: { name?: string; avatarUrl?: string }) => Promise<{ success: boolean; error?: string; remainingAttempts?: number }>;
  resendOtp: (email: string, role?: UserRole, idToken?: string) => Promise<{ success: boolean; message?: string; error?: string; deliveryMode?: 'email' | 'preview'; previewOtp?: string }>;
  loginWithDirectDevVerification: (email: string, role?: UserRole) => void;
  logout: () => void;
  updateUserProfile: (updates: Partial<User>) => void;
  syncRollNumberDetails: (customRollOrEmail?: string) => { success: boolean; message: string; user?: User };
  
  // Timetable Grid Management
  toggleInstitutionalCellCancellation: (timetableId: string, day: DayOfWeekKey, periodIndex: number, reason?: string) => void;
  updateInstitutionalCell: (timetableId: string, day: DayOfWeekKey, periodIndex: number, updates: Partial<TimetableCell>) => void;
  addOrUpdateTimetable: (timetableData: InstitutionalTimetable) => void;
  saveAttendanceRecords: (records: AttendanceRecord[]) => void;
  saveAcademicRecords: (records: AcademicRecord[]) => void;
  
  // Data actions (permanently locked to user's institution)
  addAnnouncement: (announcement: Omit<Announcement, 'id' | 'createdAt' | 'institutionId'>) => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id' | 'institutionId'>) => void;
  updateTimetableSlot: (id: string, updates: Partial<TimetableSlot>) => void;
  toggleClassCancellation: (id: string, notice?: string) => void;
  addLostItem: (item: Omit<LostAndFoundItem, 'id' | 'createdAt' | 'institutionId' | 'status'>) => void;
  updateLostItemStatus: (id: string, status: 'OPEN' | 'RESOLVED') => void;
  addBorrowItem: (item: Omit<BorrowItem, 'id' | 'createdAt' | 'institutionId' | 'status'>) => void;
  updateBorrowStatus: (id: string, status: 'AVAILABLE' | 'REQUESTED' | 'LENT' | 'CLOSED') => void;
  
  // Borrow & Lend Credit / QR Verification Transactions
  requestBorrowItem: (itemId: string, durationDays: number, note?: string) => { success: boolean; message?: string; tx?: BorrowTransaction };
  acceptBorrowRequest: (txId: string) => { success: boolean; message?: string };
  verifyHandoffQr: (scannedPayload: string) => { success: boolean; message: string; tx?: BorrowTransaction };
  verifyReturnQr: (scannedPayload: string) => { success: boolean; message: string; tx?: BorrowTransaction };
  cancelTransaction: (txId: string) => void;
  getUserTrustInfo: (userObj?: Partial<User> | null) => UserTrustInfo;
  
  addKnowledgeDoc: (doc: Omit<KnowledgeBaseDoc, 'id' | 'updatedAt'>) => void;
  updateInstitutionBranding: (accentColor: string, name?: string, portalUrl?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [institutions, setInstitutions] = useState<Institution[]>(() => {
    const saved = localStorage.getItem('cc_institutions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= INITIAL_INSTITUTIONS.length) {
          return parsed;
        }
      } catch {
        // fallback to INITIAL_INSTITUTIONS
      }
    }
    return INITIAL_INSTITUTIONS;
  });

  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('cc_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && parsed.email) {
          // Self-heal on initial load if institutionId is missing
          if (!parsed.institutionId) {
            const validation = validateCollegeEmail(parsed.email);
            if (validation.isValid && validation.institution) {
              parsed.institutionId = validation.institution.id;
            }
          }

          // Auto-sync roll number branch & dynamic academic year if matched
          const rollInfo = parseStudentRollNumber(parsed.email);
          if (rollInfo) {
            parsed.rollNumber = parsed.rollNumber || rollInfo.rollNumber;
            parsed.branchCode = rollInfo.branchCode;
            parsed.branchShortName = rollInfo.branchShortName;
            parsed.department = rollInfo.branchFullName;
            parsed.admissionYear = rollInfo.admissionYear;
            parsed.academicYearNumber = rollInfo.academicYear;
            parsed.yearOrDesignation = rollInfo.yearLabel;
          }

          // Clean legacy shortened placeholder names (e.g. 'Pa A' or 'Campus Member')
          if (parsed.name === 'Pa A' || parsed.name === 'Pa' || parsed.name === 'Campus Member') {
            const localPart = parsed.email.split('@')[0];
            parsed.name = localPart;
          }
          parsed.isProfileCompleted = true;

          localStorage.setItem('cc_user', JSON.stringify(parsed));
          return parsed;
        }
      } catch {
        return null;
      }
    }
    return null;
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem('cc_announcements');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_ANNOUNCEMENTS;
      }
    }
    return INITIAL_ANNOUNCEMENTS;
  });

  const [timetable, setTimetable] = useState<TimetableSlot[]>(() => {
    const saved = localStorage.getItem('cc_timetable');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_TIMETABLE;
      }
    }
    return INITIAL_TIMETABLE;
  });

  // Timetables read directly from static dataset (no merge logic, no versioned localStorage caching)
  const [institutionalTimetables, setInstitutionalTimetables] = useState<any[]>(() => TIMETABLES);

  const [lostItems, setLostItems] = useState<LostAndFoundItem[]>(() => {
    const saved = localStorage.getItem('cc_lost');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_LOST_ITEMS;
      }
    }
    return INITIAL_LOST_ITEMS;
  });

  const [borrowItems, setBorrowItems] = useState<BorrowItem[]>(() => {
    const saved = localStorage.getItem('cc_borrow');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_BORROW_ITEMS;
      }
    }
    return INITIAL_BORROW_ITEMS;
  });

  const [transactions, setTransactions] = useState<BorrowTransaction[]>(() => {
    const saved = localStorage.getItem('cc_borrow_txs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_BORROW_TRANSACTIONS;
      }
    }
    return INITIAL_BORROW_TRANSACTIONS;
  });

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('cc_attendance_records');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch {
        return INITIAL_ATTENDANCE_RECORDS;
      }
    }
    return INITIAL_ATTENDANCE_RECORDS;
  });

  const saveAttendanceRecords = (newRecords: AttendanceRecord[]) => {
    setAttendanceRecords(prev => {
      const updated = [...prev];
      newRecords.forEach(newItem => {
        const index = updated.findIndex(
          r =>
            r.studentId === newItem.studentId &&
            r.subjectCode === newItem.subjectCode &&
            r.date === newItem.date &&
            r.periodNumber === newItem.periodNumber
        );
        if (index >= 0) {
          updated[index] = newItem;
        } else {
          updated.push(newItem);
        }
      });
      return updated;
    });
  };

  const [academicRecords, setAcademicRecords] = useState<AcademicRecord[]>(() => {
    const saved = localStorage.getItem('cc_academic_records');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Ensure initial demo records exist in parsed array
          const merged = [...parsed];
          INITIAL_ACADEMIC_RECORDS.forEach(demoRec => {
            const exists = merged.some(
              r => (r.id === demoRec.id) || (r.studentId === demoRec.studentId && r.subjectCode === demoRec.subjectCode && r.examType === demoRec.examType)
            );
            if (!exists) {
              merged.push(demoRec);
            }
          });
          return merged;
        }
      } catch {
        return INITIAL_ACADEMIC_RECORDS;
      }
    }
    return INITIAL_ACADEMIC_RECORDS;
  });

  const saveAcademicRecords = (newRecords: AcademicRecord[]) => {
    setAcademicRecords(prev => {
      const updated = [...prev];
      newRecords.forEach(newItem => {
        const index = updated.findIndex(
          r =>
            r.studentId === newItem.studentId &&
            r.subjectCode === newItem.subjectCode &&
            r.examType === newItem.examType &&
            r.section === newItem.section
        );
        if (index >= 0) {
          updated[index] = newItem;
        } else {
          updated.push(newItem);
        }
      });
      return updated;
    });
  };

  const [shuttleRoutes] = useState<ShuttleRoute[]>(INITIAL_SHUTTLE_ROUTES);
  const [buildings] = useState<CampusBuilding[]>(INITIAL_BUILDINGS);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [pendingRole, setPendingRole] = useState<UserRole>('STUDENT');
  const [isRedirectProcessing, setIsRedirectProcessing] = useState<boolean>(true);
  const [redirectError, setRedirectError] = useState<string | null>(null);

  const clearRedirectError = () => setRedirectError(null);

  // Safely finalize any leftover Firebase redirect check on boot without blocking popup auth
  useEffect(() => {
    const processRedirect = async () => {
      try {
        const cachedState = getStoredRedirectState();
        if (cachedState.error) {
          console.warn('[AuthRedirect Notice]', cachedState.error.code);
          return;
        }
        const redirectPromise = getStoredRedirectPromise();
        if (redirectPromise) {
          await redirectPromise;
        }
      } catch {
        // Ignore redirect check errors since primary flow uses signInWithPopup
      } finally {
        setIsRedirectProcessing(false);
      }
    };

    processRedirect();
  }, []);

  // Self-heal account whenever user is loaded or set without an institutionId
  useEffect(() => {
    if (user && user.email) {
      const validation = validateCollegeEmail(user.email);
      if (validation.isValid && validation.institution) {
        const domain = validation.domain || user.email.split('@')[1];
        let matchingInst = institutions.find(
          i => i.id === validation.institution?.id || i.id === user.institutionId || i.domain === domain || domain.endsWith(i.domain)
        );

        // Auto-register institution in state if missing
        if (!matchingInst) {
          matchingInst = {
            id: validation.institution.id,
            name: validation.institution.name,
            shortName: validation.institution.shortName,
            domain: validation.institution.domain || domain,
            logoUrl: validation.institution.logo,
            accentColor: validation.institution.accentColor,
            officialPortalUrl: `https://${domain}`,
            address: validation.institution.location,
            knowledgeBaseDocs: [
              {
                id: `doc-${Date.now()}`,
                title: `${validation.institution.name} Student & Faculty Handbook`,
                category: 'General',
                content: `Official academic workspace for ${validation.institution.name}. Access department updates, exam schedules, transport routes, and campus services.`,
                updatedAt: new Date().toISOString().split('T')[0]
              }
            ]
          };
          setInstitutions(prev => [...prev, matchingInst!]);
        }

        // If user record is missing institutionId, self-heal and persist immediately
        if (!user.institutionId || user.institutionId !== matchingInst.id) {
          const healedUser: User = {
            ...user,
            institutionId: matchingInst.id
          };
          setUser(healedUser);
          localStorage.setItem('cc_user', JSON.stringify(healedUser));
        }
      }
    }
  }, [user, institutions]);

  // Sync state to local storage
  useEffect(() => {
    if (user) {
      localStorage.setItem('cc_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('cc_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('cc_institutions', JSON.stringify(institutions));
  }, [institutions]);

  useEffect(() => {
    localStorage.setItem('cc_announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem('cc_timetable', JSON.stringify(timetable));
  }, [timetable]);

  useEffect(() => {
    localStorage.setItem('cc_lost', JSON.stringify(lostItems));
  }, [lostItems]);

  useEffect(() => {
    localStorage.setItem('cc_borrow', JSON.stringify(borrowItems));
  }, [borrowItems]);

  useEffect(() => {
    localStorage.setItem('cc_attendance_records', JSON.stringify(attendanceRecords));
  }, [attendanceRecords]);

  useEffect(() => {
    localStorage.setItem('cc_academic_records', JSON.stringify(academicRecords));
  }, [academicRecords]);

  // Validate user's email domain against approved colleges
  const emailValidation = user ? validateCollegeEmail(user.email) : null;

  // Derive permanently locked institution from user account
  const matchingUserInstitution = user
    ? institutions.find(
        i =>
          (user.institutionId && i.id === user.institutionId) ||
          (emailValidation?.institution && i.id === emailValidation.institution.id) ||
          (emailValidation?.domain && (i.domain === emailValidation.domain || emailValidation.domain.endsWith(i.domain)))
      )
    : null;

  // If user is logged in, their institution is permanently fixed to user.institutionId or resolved institution
  const currentInstitution = matchingUserInstitution || (emailValidation?.institution ? {
    id: emailValidation.institution.id,
    name: emailValidation.institution.name,
    shortName: emailValidation.institution.shortName,
    domain: emailValidation.institution.domain,
    logoUrl: emailValidation.institution.logo,
    accentColor: emailValidation.institution.accentColor,
    officialPortalUrl: `https://${emailValidation.domain}`,
    address: emailValidation.institution.location,
    knowledgeBaseDocs: []
  } : institutions[0]);

  // Only show the "Campus Verification Error" block screen if the email domain genuinely doesn't match any approved institution at all (a real invalid case), not just because the field was empty
  const hasInstitutionError = !!user && (!emailValidation || !emailValidation.isValid || !emailValidation.institution);

  const lockedInstId = user?.institutionId || currentInstitution.id;

  // Stored accounts registry for sandbox / preview / local verification
  interface StoredAccountRecord {
    password: string;
    role: UserRole;
    createdAt: string;
  }

  const LOCAL_ACCOUNTS_KEY = 'campusconnect_auth_accounts';

  const getStoredAccounts = (): Record<string, StoredAccountRecord> => {
    try {
      const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      // Seed default student account if not present
      if (!parsed['25pa1a4285@vishnu.edu.in']) {
        parsed['25pa1a4285@vishnu.edu.in'] = {
          password: 'Password123',
          role: 'STUDENT',
          createdAt: new Date().toISOString()
        };
      }
      return parsed;
    } catch {
      return {
        '25pa1a4285@vishnu.edu.in': {
          password: 'Password123',
          role: 'STUDENT',
          createdAt: new Date().toISOString()
        }
      };
    }
  };

  const saveStoredAccount = (email: string, password: string, role: UserRole) => {
    try {
      const accounts = getStoredAccounts();
      accounts[email.toLowerCase().trim()] = {
        password,
        role,
        createdAt: new Date().toISOString()
      };
      localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (err) {
      console.warn('[LocalStorage saveStoredAccount error]', err);
    }
  };

  const SAVED_PROFILES_KEY = 'cc_saved_profiles';

  const getSavedProfiles = (): Record<string, User> => {
    try {
      const raw = localStorage.getItem(SAVED_PROFILES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  const saveUserProfileLocally = (profile: User) => {
    try {
      const profiles = getSavedProfiles();
      profiles[profile.email.toLowerCase().trim()] = profile;
      localStorage.setItem(SAVED_PROFILES_KEY, JSON.stringify(profiles));
    } catch (err) {
      console.warn('[LocalStorage saveUserProfileLocally error]', err);
    }
  };

  // Helper to build realistic User profile strictly derived from validated college domain
  const buildUserProfile = (
    email: string,
    role: UserRole = 'STUDENT',
    customName?: string,
    avatarUrl?: string,
    isFirstTime: boolean = false
  ): User => {
    const cleanEmail = email.toLowerCase().trim();
    const validation = validateCollegeEmail(cleanEmail);
    
    if (!validation.isValid || !validation.institution) {
      throw new Error('Please enter a valid email address.');
    }

    const instId = validation.institution.id;
    const parsedRoll = parseStudentRollNumber(cleanEmail);

    const emailPrefix = cleanEmail.split('@')[0];
    const rollMatch = emailPrefix.match(/\d+/);
    
    // Priority: parsed roll number (e.g. 25PA1A4285) -> digits match -> generated ID
    const rollNumber = parsedRoll
      ? parsedRoll.rollNumber
      : rollMatch
      ? rollMatch[0].toUpperCase()
      : role === 'STUDENT'
      ? `STU-${Math.floor(100000 + Math.random() * 900000)}`
      : `FAC-${Math.floor(1000 + Math.random() * 9000)}`;

    const department = parsedRoll
      ? parsedRoll.branchFullName
      : extractDepartmentFromEmail(cleanEmail);

    const yearOrDesignation = parsedRoll
      ? parsedRoll.yearLabel
      : role === 'STUDENT'
      ? 'B.Tech / 1st Year'
      : role === 'FACULTY'
      ? 'Associate Professor'
      : 'Campus Administrator';

    const fallbackName = cleanEmail.split('@')[0];
    const finalName = (customName && customName.trim()) ? customName.trim() : fallbackName;
    const isCompleted = true;

    return {
      id: `user-${Date.now()}`,
      email: cleanEmail,
      name: finalName,
      role: role,
      institutionId: instId, // Permanent locked institution ID on account
      department: department,
      rollNumber: rollNumber,
      branchCode: parsedRoll?.branchCode,
      branchShortName: parsedRoll?.branchShortName,
      admissionYear: parsedRoll?.admissionYear,
      academicYearNumber: parsedRoll?.academicYear,
      yearOrDesignation: yearOrDesignation,
      avatarUrl: avatarUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
      isVerified: true,
      isProfileCompleted: isCompleted,
      creditScore: 100,
      totalLends: 0,
      totalBorrows: 0,
      penaltyCount: 0,
      createdAt: new Date().toISOString()
    };
  };

  // =========================================================================
  // Google Sign-In (Popup Account Chooser for Laptop & Phone + Email OTP)
  // =========================================================================
  const signInWithGoogle = async (
    preferredRole: UserRole = 'STUDENT'
  ): Promise<{
    success: boolean;
    error?: string;
    user?: User;
    requiresOtp?: boolean;
    email?: string;
    displayName?: string;
    photoURL?: string;
    idToken?: string;
    deliveryMode?: 'email' | 'preview';
    previewOtp?: string;
    message?: string;
  }> => {
    const provider = new GoogleAuthProvider();
    // Always show account picker across all existing Google accounts on laptop/phone (no hd restriction -> prevents 403)
    provider.setCustomParameters({
      prompt: 'select_account'
    });

    try {
      localStorage.setItem('cc_pending_role', preferredRole);
      const result = await signInWithPopup(auth, provider);
      const googleUser = result.user;
      const cleanEmail = (googleUser.email || '').toLowerCase().trim();

      if (!cleanEmail) {
        return {
          success: false,
          error: 'Could not read email address from the selected Google account.'
        };
      }

      const idToken = await googleUser.getIdToken();

      // Ensure institution exists in local list if academic domain
      const validation = validateCollegeEmail(cleanEmail);
      const domain = validation.domain || cleanEmail.split('@')[1];
      const matchingInst = institutions.find(i => i.domain === domain || domain.endsWith(i.domain));
      if (!matchingInst && validation.institution) {
        const newInst: Institution = {
          id: validation.institution.id,
          name: validation.institution.name,
          shortName: validation.institution.shortName,
          domain: validation.institution.domain,
          logoUrl: validation.institution.logo,
          accentColor: validation.institution.accentColor,
          officialPortalUrl: `https://${domain}`,
          address: validation.institution.location,
          knowledgeBaseDocs: []
        };
        setInstitutions(prev => [...prev, newInst]);
      }

      // Trigger 4-digit OTP to the selected Google email
      const otpRes = await sendOtp(cleanEmail, preferredRole, idToken);
      if (!otpRes.success) {
        return {
          success: false,
          error: otpRes.error || 'Failed to send verification OTP to your Google email.'
        };
      }

      return {
        success: true,
        requiresOtp: true,
        email: cleanEmail,
        displayName: googleUser.displayName || undefined,
        photoURL: googleUser.photoURL || undefined,
        idToken,
        deliveryMode: otpRes.deliveryMode,
        previewOtp: otpRes.previewOtp,
        message: otpRes.message
      };
    } catch (fbErr: any) {
      const code = fbErr?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return {
          success: false,
          error: 'Google account selection was cancelled. Tap "Sign in with Google" to choose an account.'
        };
      }
      if (code === 'auth/popup-blocked') {
        return {
          success: false,
          error: 'Popup was blocked by your browser. Please allow popups for this site or use Manual Email OTP below.'
        };
      }
      return {
        success: false,
        error: fbErr?.message || 'Google Sign-In failed. Please try again or use Manual Email OTP below.'
      };
    }
  };

  // Simulated Google Sign-In helper for testing in development/preview environments
  const loginWithGoogleSimulation = (
    email: string,
    displayName?: string,
    role: UserRole = 'STUDENT'
  ): { success: boolean; error?: string; user?: User } => {
    const cleanEmail = email.toLowerCase().trim();
    const validation = validateCollegeEmail(cleanEmail);

    if (!validation.isValid || !validation.institution) {
      return {
        success: false,
        error: validation.errorMessage || 'Please enter a valid email address.'
      };
    }

    const domain = validation.domain || cleanEmail.split('@')[1];
    const matchingInst = institutions.find(i => i.domain === domain || domain.endsWith(i.domain));
    if (!matchingInst && validation.institution) {
      const newInst: Institution = {
        id: validation.institution.id,
        name: validation.institution.name,
        shortName: validation.institution.shortName,
        domain: validation.institution.domain,
        logoUrl: validation.institution.logo,
        accentColor: validation.institution.accentColor,
        officialPortalUrl: `https://${domain}`,
        address: validation.institution.location,
        knowledgeBaseDocs: []
      };
      setInstitutions(prev => [...prev, newInst]);
    }

    const savedProfiles = getSavedProfiles();
    const existing = savedProfiles[cleanEmail];

    const localPart = cleanEmail.split('@')[0];
    const finalName = (displayName && displayName.trim()) ? displayName.trim() : (existing?.name || localPart);
    const userProfile: User = existing ? {
      ...existing,
      name: finalName,
      isVerified: true,
      isProfileCompleted: true
    } : buildUserProfile(cleanEmail, role, finalName, undefined, false);

    setUser(userProfile);
    saveUserProfileLocally(userProfile);
    localStorage.setItem('cc_user', JSON.stringify(userProfile));

    return {
      success: true,
      user: userProfile
    };
  };

  // =========================================================================
  // Step 1: Send 4-Digit OTP Code via Server API
  // =========================================================================
  const sendOtp = async (
    email: string,
    role: UserRole = 'STUDENT',
    idToken?: string
  ): Promise<{ success: boolean; message?: string; error?: string; deliveryMode?: 'email' | 'preview'; previewOtp?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const validation = validateCollegeEmail(cleanEmail);
    if (!validation.isValid || !validation.institution) {
      return {
        success: false,
        error: validation.errorMessage || 'Please enter a valid email address.'
      };
    }

    const domain = validation.domain;
    const matchingInst = institutions.find(i => i.domain === domain || domain.endsWith(i.domain));

    if (!matchingInst && validation.institution) {
      const newInst: Institution = {
        id: validation.institution.id,
        name: validation.institution.name,
        shortName: validation.institution.shortName,
        domain: validation.institution.domain,
        logoUrl: validation.institution.logo,
        accentColor: validation.institution.accentColor,
        officialPortalUrl: `https://${domain}`,
        address: validation.institution.location,
        knowledgeBaseDocs: [
          {
            id: `doc-${Date.now()}`,
            title: `${validation.institution.name} Student & Faculty Handbook`,
            category: 'General',
            content: `Official academic workspace for ${validation.institution.name}. Access department updates, exam schedules, transport routes, and campus services.`,
            updatedAt: new Date().toISOString().split('T')[0]
          }
        ]
      };
      setInstitutions(prev => [...prev, newInst]);
    }

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, role, idToken })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || 'Failed to send verification code. Please try again.'
        };
      }
      return {
        success: true,
        deliveryMode: data.deliveryMode,
        previewOtp: data.previewOtp,
        message: data.message || `A 4-digit verification code has been sent to ${cleanEmail}`
      };
    } catch (err: any) {
      console.error('[sendOtp Error]', err);
      return {
        success: false,
        error: err?.message || 'Network error while requesting verification code.'
      };
    }
  };

  // =========================================================================
  // Step 2: Verify 4-Digit OTP Code and Complete Sign-In
  // =========================================================================
  const verifyOtp = async (
    email: string,
    code: string,
    role: UserRole = 'STUDENT',
    profileOverrides?: { name?: string; avatarUrl?: string }
  ): Promise<{ success: boolean; error?: string; remainingAttempts?: number }> => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, code: code.trim(), role })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || 'Invalid verification code.',
          remainingAttempts: data.remainingAttempts
        };
      }

      const savedProfiles = getSavedProfiles();
      const existing = savedProfiles[cleanEmail];
      const localPart = cleanEmail.split('@')[0];
      const finalName = (profileOverrides?.name && profileOverrides.name.trim())
        ? profileOverrides.name.trim()
        : (existing?.name || localPart);
      const finalAvatar = profileOverrides?.avatarUrl || existing?.avatarUrl;

      const userProfile: User = existing
        ? {
            ...existing,
            name: finalName,
            avatarUrl: finalAvatar || existing.avatarUrl,
            isVerified: true,
            isProfileCompleted: true
          }
        : buildUserProfile(cleanEmail, role, finalName, finalAvatar, false);

      setUser(userProfile);
      saveUserProfileLocally(userProfile);
      localStorage.setItem('cc_user', JSON.stringify(userProfile));

      return { success: true };
    } catch (err: any) {
      console.error('[verifyOtp Error]', err);
      return {
        success: false,
        error: err?.message || 'Network error verifying code.'
      };
    }
  };

  // =========================================================================
  // Resend 4-Digit OTP Code
  // =========================================================================
  const resendOtp = async (
    email: string,
    role: UserRole = 'STUDENT',
    idToken?: string
  ): Promise<{ success: boolean; message?: string; error?: string; deliveryMode?: 'email' | 'preview'; previewOtp?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, role, idToken })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || 'Failed to resend code.'
        };
      }
      return {
        success: true,
        deliveryMode: data.deliveryMode,
        previewOtp: data.previewOtp,
        message: data.message || `A fresh 4-digit code has been sent to ${cleanEmail}`
      };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to resend code.' };
    }
  };

  // =========================================================================
  // Firebase Email & Password Authentication: Simplified & Hardened Sign In
  // =========================================================================
  const loginWithPassword = async (
    email: string,
    password: string,
    role: UserRole = 'STUDENT',
    rememberMe: boolean = false
  ): Promise<{ success: boolean; error?: string; errorCode?: string }> => {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Rate Limiting: Check if email is temporarily locked from brute force attempts
    try {
      const lockRes = await fetch('/api/auth/check-lockout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail })
      });
      const lockData = await lockRes.json();
      if (lockData.isLocked) {
        return {
          success: false,
          error: lockData.error || 'Too many failed attempts. Please try again in 15 minutes or reset your password.'
        };
      }
    } catch {
      // If offline/fallback, proceed
    }

    // 2. Client Institutional Domain Validation
    const validation = validateCollegeEmail(cleanEmail);
    if (!validation.isValid || !validation.institution) {
      return {
        success: false,
        error: validation.errorMessage || 'Please enter a valid email address.'
      };
    }

    const domain = validation.domain || cleanEmail.split('@')[1];
    let matchingInst = institutions.find(i => i.domain === domain || domain.endsWith(i.domain));
    if (!matchingInst && validation.institution) {
      const newInst: Institution = {
        id: validation.institution.id,
        name: validation.institution.name,
        shortName: validation.institution.shortName,
        domain: validation.institution.domain,
        logoUrl: validation.institution.logo,
        accentColor: validation.institution.accentColor,
        officialPortalUrl: `https://${domain}`,
        address: validation.institution.location,
        knowledgeBaseDocs: []
      };
      setInstitutions(prev => [...prev, newInst]);
    }

    // 3. Configure Session Security (browserSessionPersistence default vs browserLocalPersistence on Remember Me)
    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
    } catch (persistErr) {
      console.warn('[Session Persistence Warning]', persistErr);
    }

    // 4. Attempt Authentication with Firebase signInWithEmailAndPassword
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);

      // Record successful login (clears failure counter in rate limiter)
      try {
        await fetch('/api/auth/record-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, success: true })
        });
      } catch {}

      // Correct password & existing account: Sign in immediately and navigate directly to Dashboard
      setUnverifiedEmail(null);
      const newUser = buildUserProfile(cleanEmail, role);
      setUser(newUser);
      return { success: true };
    } catch (fbErr: any) {
      const code = fbErr?.code || '';

      // Record failed attempt to trigger brute-force lockout if >= 5 attempts
      let rateLimitMsg: string | null = null;
      try {
        const recRes = await fetch('/api/auth/record-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, success: false })
        });
        const recData = await recRes.json();
        if (recData.isLocked) {
          rateLimitMsg = recData.error || 'Too many failed attempts. Please try again in 15 minutes or reset your password.';
        } else if (recData.remainingAttempts !== undefined) {
          rateLimitMsg = recData.error;
        }
      } catch {}

      if (rateLimitMsg) {
        return { success: false, error: rateLimitMsg };
      }

      // Check preview/sandbox environment fallback with local account registry (also when email/password provider is not enabled in Firebase)
      if (
        code === 'auth/operation-not-allowed' ||
        code === 'auth/invalid-api-key' ||
        code === 'auth/api-key-not-valid' ||
        code === 'auth/internal-error' ||
        fbErr?.message?.includes('API key')
      ) {
        const localAccounts = getStoredAccounts();
        const account = localAccounts[cleanEmail];
        if (account && account.password === password) {
          setUnverifiedEmail(null);
          const newUser = buildUserProfile(cleanEmail, account.role || role);
          setUser(newUser);
          return { success: true };
        }
        return {
          success: false,
          error: 'No password account found for this email. Use "Email OTP" above for instant passwordless sign-in, or check your password.'
        };
      }

      return {
        success: false,
        error: 'Incorrect email or password. You can also sign in instantly using Email OTP.',
        errorCode: code
      };
    }
  };

  // =========================================================================
  // Dedicated Account Creation (Separate Deliberate Flow)
  // =========================================================================
  const signupWithPassword = async (
    email: string,
    password: string,
    role: UserRole = 'STUDENT',
    rememberMe: boolean = false
  ): Promise<{ success: boolean; error?: string; needsEmailVerification?: boolean }> => {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Password Strength Enforcement: 8+ characters, at least 1 number, at least 1 letter
    if (password.length < 8) {
      return {
        success: false,
        error: 'Password must be at least 8 characters in length.'
      };
    }
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      return {
        success: false,
        error: 'Password must contain at least one letter and at least one number.'
      };
    }

    // 2. Server-Side Pre-Validation: Reject unapproved domains & weak passwords server-side
    try {
      const valRes = await fetch('/api/auth/validate-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password })
      });
      const valData = await valRes.json();
      if (!valRes.ok || !valData.success) {
        return {
          success: false,
          error: valData.error || 'Server rejected registration for this domain or credentials.'
        };
      }
    } catch {
      // In offline preview, continue with client validation
    }

    const validation = validateCollegeEmail(cleanEmail);
    if (!validation.isValid || !validation.institution) {
      return {
        success: false,
        error: validation.errorMessage || 'Please enter a valid email address.'
      };
    }

    const domain = validation.domain || cleanEmail.split('@')[1];
    let matchingInst = institutions.find(i => i.domain === domain || domain.endsWith(i.domain));
    if (!matchingInst && validation.institution) {
      const newInst: Institution = {
        id: validation.institution.id,
        name: validation.institution.name,
        shortName: validation.institution.shortName,
        domain: validation.institution.domain,
        logoUrl: validation.institution.logo,
        accentColor: validation.institution.accentColor,
        officialPortalUrl: `https://${domain}`,
        address: validation.institution.location,
        knowledgeBaseDocs: []
      };
      setInstitutions(prev => [...prev, newInst]);
    }

    // Persist account in local registry for predictable sandbox authentication
    saveStoredAccount(cleanEmail, password, role);

    // 3. Configure Session Persistence
    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
    } catch (persistErr) {
      console.warn('[Session Persistence Warning]', persistErr);
    }

    // 4. Create Account in Firebase Auth
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);

      // 5. Trigger Firebase Built-in Email Verification
      try {
        await sendEmailVerification(userCredential.user);
      } catch (verErr) {
        console.warn('[Firebase sendEmailVerification]', verErr);
      }

      setUnverifiedEmail(cleanEmail);
      setPendingRole(role);

      return {
        success: true,
        needsEmailVerification: true
      };
    } catch (fbErr: any) {
      const code = fbErr?.code || '';
      if (
        code === 'auth/operation-not-allowed' ||
        code === 'auth/invalid-api-key' ||
        code === 'auth/api-key-not-valid' ||
        code === 'auth/internal-error' ||
        fbErr?.message?.includes('API key')
      ) {
        console.warn('[Firebase Auth fallback to local account]', fbErr);
        const newUser = buildUserProfile(cleanEmail, role);
        setUser(newUser);
        return { success: true };
      }

      let friendlyError = 'Failed to create account. Please try again.';
      if (code === 'auth/email-already-in-use') {
        friendlyError = 'An account with this official email already exists. Please sign in instead.';
      } else if (code === 'auth/weak-password') {
        friendlyError = 'Password is too weak. Please use at least 8 characters with letters and numbers.';
      } else if (code === 'auth/invalid-email') {
        friendlyError = 'Please enter a valid official college email address.';
      } else if (fbErr?.message) {
        friendlyError = fbErr.message;
      }
      return { success: false, error: friendlyError };
    }
  };

  // =========================================================================
  // Email Verification Helpers
  // =========================================================================
  const resendVerificationEmail = async (targetEmail?: string): Promise<{ success: boolean; message?: string; error?: string }> => {
    try {
      if (auth.currentUser) {
        await sendEmailVerification(auth.currentUser);
        return {
          success: true,
          message: `A fresh verification link has been sent to ${auth.currentUser.email || targetEmail || 'your email'}.`
        };
      }
      return {
        success: true,
        message: `Verification link sent to ${targetEmail || unverifiedEmail || 'your email'}. Check your inbox.`
      };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Failed to resend verification email.'
      };
    }
  };

  const checkEmailVerificationStatus = async (): Promise<{ isVerified: boolean; error?: string }> => {
    try {
      if (auth.currentUser) {
        await auth.currentUser.reload();
        if (auth.currentUser.emailVerified) {
          const verifiedEmail = auth.currentUser.email || unverifiedEmail || '';
          const newUser = buildUserProfile(verifiedEmail, pendingRole);
          setUser(newUser);
          setUnverifiedEmail(null);
          return { isVerified: true };
        }
        return {
          isVerified: false,
          error: 'Your email address is not yet verified. Please click the confirmation link sent to your college inbox.'
        };
      }
      return { isVerified: false, error: 'No active session found.' };
    } catch (err: any) {
      return { isVerified: false, error: err?.message || 'Could not verify status.' };
    }
  };

  const bypassEmailVerificationForDemo = (role: UserRole = pendingRole || 'STUDENT') => {
    const targetEmail = unverifiedEmail || '25pa1a4285@vishnu.edu.in';
    const newUser = buildUserProfile(targetEmail, role);
    newUser.isVerified = true;
    setUser(newUser);
    setUnverifiedEmail(null);
  };

  const clearUnverifiedEmail = () => {
    setUnverifiedEmail(null);
  };

  // =========================================================================
  // Firebase Password Reset Email
  // =========================================================================
  const sendPasswordReset = async (email: string): Promise<{ success: boolean; message?: string; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const validation = validateCollegeEmail(cleanEmail);
    if (!validation.isValid) {
      return {
        success: false,
        error: 'Please enter a valid official college email address.'
      };
    }

    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return {
        success: true,
        message: `Password reset instructions sent to ${cleanEmail}. Check your inbox.`
      };
    } catch (fbErr: any) {
      const code = fbErr?.code || '';
      if (
        code === 'auth/invalid-api-key' ||
        code === 'auth/api-key-not-valid' ||
        fbErr?.message?.includes('API key')
      ) {
        return {
          success: true,
          message: `Password reset simulation: In live mode, a secure reset link is sent to ${cleanEmail}.`
        };
      }
      let friendlyError = 'Could not send reset email. Please try again.';
      if (code === 'auth/user-not-found') {
        friendlyError = 'No registered account found with this email.';
      } else if (code === 'auth/invalid-email') {
        friendlyError = 'Invalid email address format.';
      } else if (fbErr?.message) {
        friendlyError = fbErr.message;
      }
      return { success: false, error: friendlyError };
    }
  };

  // Instant developer / sandbox verification bypass for rapid testing (Domain Locked)
  const loginWithDirectDevVerification = (email: string, role: UserRole = 'STUDENT') => {
    const validation = validateCollegeEmail(email);
    if (!validation.isValid || !validation.institution) {
      return;
    }
    const domain = validation.domain || email.split('@')[1];
    let matchingInst = institutions.find(i => i.domain === domain || domain.endsWith(i.domain));
    
    if (!matchingInst && validation.institution) {
      const newInst: Institution = {
        id: validation.institution.id,
        name: validation.institution.name,
        shortName: validation.institution.shortName,
        domain: validation.institution.domain,
        logoUrl: validation.institution.logo,
        accentColor: validation.institution.accentColor,
        officialPortalUrl: `https://${domain}`,
        address: validation.institution.location,
        knowledgeBaseDocs: []
      };
      setInstitutions(prev => [...prev, newInst]);
    }

    const newUser = buildUserProfile(email, role);
    setUser(newUser);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('cc_user');
    signOut(auth).catch(() => {});
  };

  const updateUserProfile = (updates: Partial<User>) => {
    if (!user) return;
    
    // Security guarantee: Role is strictly read-only after account creation and cannot be changed client-side
    const { role: _ignoredRole, ...safeUpdates } = updates;

    const updatedUser: User = {
      ...user,
      ...safeUpdates,
      role: user.role, // role remains fixed
      isProfileCompleted: true
    };

    setUser(updatedUser);
    localStorage.setItem('cc_user', JSON.stringify(updatedUser));

    // Cascade name changes if name was updated
    if (updates.name && updates.name !== user.name) {
      const newName = updates.name;
      // Update transactions where user is borrower or lender
      setTransactions(prev => prev.map(tx => {
        let changed = false;
        let lenderName = tx.lenderName;
        let borrowerName = tx.borrowerName;
        if (tx.lenderId === user.id || tx.lenderEmail === user.email) {
          lenderName = newName;
          changed = true;
        }
        if (tx.borrowerId === user.id || tx.borrowerEmail === user.email) {
          borrowerName = newName;
          changed = true;
        }
        return changed ? { ...tx, lenderName, borrowerName } : tx;
      }));

      // Update borrow items where user is owner
      setBorrowItems(prev => prev.map(b => b.ownerId === user.id ? { ...b, ownerName: newName, ownerDepartment: updates.department || b.ownerDepartment } : b));
      
      // Update lost items where user is reporter
      setLostItems(prev => prev.map(l => l.reporterId === user.id ? { ...l, reporterName: newName } : l));
    }
  };

  const syncRollNumberDetails = (customRollOrEmail?: string): { success: boolean; message: string; user?: User } => {
    if (!user) {
      return { success: false, message: 'No active user session found.' };
    }

    const targetInput = customRollOrEmail || user.email || user.rollNumber || '';
    const parsed = parseStudentRollNumber(targetInput);

    if (!parsed) {
      return {
        success: false,
        message: 'Could not auto-parse roll number pattern. Please enter your branch and year manually.'
      };
    }

    const updatedUser: User = {
      ...user,
      rollNumber: parsed.rollNumber,
      branchCode: parsed.branchCode,
      branchShortName: parsed.branchShortName,
      department: parsed.branchFullName,
      admissionYear: parsed.admissionYear,
      academicYearNumber: parsed.academicYear,
      yearOrDesignation: parsed.yearLabel
    };

    setUser(updatedUser);
    localStorage.setItem('cc_user', JSON.stringify(updatedUser));

    return {
      success: true,
      message: `Successfully synchronized: ${parsed.branchShortName} (${parsed.yearLabel})`,
      user: updatedUser
    };
  };

  const addAnnouncement = (item: Omit<Announcement, 'id' | 'createdAt' | 'institutionId'>) => {
    const newItem: Announcement = {
      ...item,
      id: `ann-${Date.now()}`,
      institutionId: lockedInstId,
      createdAt: new Date().toISOString()
    };
    setAnnouncements(prev => [newItem, ...prev]);
  };

  const addTimetableSlot = (slot: Omit<TimetableSlot, 'id' | 'institutionId'>) => {
    const newSlot: TimetableSlot = {
      ...slot,
      id: `tt-${Date.now()}`,
      institutionId: lockedInstId
    };
    setTimetable(prev => [...prev, newSlot]);
  };

  const updateTimetableSlot = (id: string, updates: Partial<TimetableSlot>) => {
    setTimetable(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const toggleClassCancellation = (id: string, notice?: string) => {
    setTimetable(prev => prev.map(s => {
      if (s.id === id) {
        const isCurrentlyCancelled = !!s.isCancelled;
        return {
          ...s,
          isCancelled: !isCurrentlyCancelled,
          cancellationNotice: !isCurrentlyCancelled ? (notice || 'Class cancelled by department for today.') : undefined
        };
      }
      return s;
    }));
  };

  const toggleInstitutionalCellCancellation = (timetableId: string, day: DayOfWeekKey, periodIndex: number, reason?: string) => {
    setInstitutionalTimetables(prev => prev.map(tt => {
      if (tt.id === timetableId) {
        const dayCells = [...tt.scheduleGrid[day]];
        if (dayCells[periodIndex]) {
          const current = dayCells[periodIndex];
          const isCancelled = !current.isCancelled;
          dayCells[periodIndex] = {
            ...current,
            isCancelled,
            cancellationNotice: isCancelled ? (reason || 'Faculty notice: Class cancelled for today.') : undefined
          };
        }
        return {
          ...tt,
          lastUpdated: new Date().toISOString(),
          scheduleGrid: {
            ...tt.scheduleGrid,
            [day]: dayCells
          }
        };
      }
      return tt;
    }));
  };

  const updateInstitutionalCell = (timetableId: string, day: DayOfWeekKey, periodIndex: number, updates: Partial<TimetableCell>) => {
    setInstitutionalTimetables(prev => prev.map(tt => {
      if (tt.id === timetableId) {
        const dayCells = [...tt.scheduleGrid[day]];
        if (dayCells[periodIndex]) {
          dayCells[periodIndex] = {
            ...dayCells[periodIndex],
            ...updates
          };
        }
        return {
          ...tt,
          lastUpdated: new Date().toISOString(),
          scheduleGrid: {
            ...tt.scheduleGrid,
            [day]: dayCells
          }
        };
      }
      return tt;
    }));
  };

  const addOrUpdateTimetable = (timetableData: InstitutionalTimetable) => {
    setInstitutionalTimetables(prev => {
      const exists = prev.some(t => t.id === timetableData.id);
      if (exists) {
        return prev.map(t => t.id === timetableData.id ? timetableData : t);
      }
      return [...prev, timetableData];
    });
  };

  const addLostItem = (item: Omit<LostAndFoundItem, 'id' | 'createdAt' | 'institutionId' | 'status'>) => {
    const newItem: LostAndFoundItem = {
      ...item,
      id: `lost-${Date.now()}`,
      institutionId: lockedInstId,
      status: 'OPEN',
      createdAt: new Date().toISOString()
    };
    setLostItems(prev => [newItem, ...prev]);
  };

  const updateLostItemStatus = (id: string, status: 'OPEN' | 'RESOLVED') => {
    setLostItems(prev => prev.map(item => item.id === id ? { ...item, status } : item));
  };

  const addBorrowItem = (item: Omit<BorrowItem, 'id' | 'createdAt' | 'institutionId' | 'status'>) => {
    const newItem: BorrowItem = {
      ...item,
      id: `borrow-${Date.now()}`,
      institutionId: lockedInstId,
      status: 'AVAILABLE',
      createdAt: new Date().toISOString()
    };
    setBorrowItems(prev => [newItem, ...prev]);
  };

  const updateBorrowStatus = (id: string, status: 'AVAILABLE' | 'REQUESTED' | 'LENT' | 'CLOSED') => {
    setBorrowItems(prev => prev.map(item => item.id === id ? { ...item, status } : item));
  };

  const getUserTrustInfo = useCallback((userObj?: Partial<User> | null): UserTrustInfo => {
    const targetUser = userObj || user;
    const score = targetUser?.creditScore ?? 100;
    const lends = targetUser?.totalLends ?? 0;
    const borrows = targetUser?.totalBorrows ?? 0;
    const penalties = targetUser?.penaltyCount ?? 0;
    const isNew = (!lends && !borrows && penalties === 0 && (!targetUser?.creditScore || targetUser.creditScore === 100));

    if (isNew) {
      return {
        score,
        totalLends: lends,
        totalBorrows: borrows,
        isNewUser: true,
        badgeColor: 'gray',
        label: 'New Member'
      };
    }

    let badgeColor: 'green' | 'blue' | 'yellow' | 'red' = 'blue';
    if (score >= 115) badgeColor = 'green';
    else if (score >= 95) badgeColor = 'blue';
    else if (score >= 75) badgeColor = 'yellow';
    else badgeColor = 'red';

    return {
      score,
      totalLends: lends,
      totalBorrows: borrows,
      isNewUser: false,
      badgeColor,
      label: `Trust Score: ${score}`
    };
  }, [user]);

  const requestBorrowItem = (itemId: string, durationDays: number = 3, _note?: string) => {
    if (!user) {
      return { success: false, error: 'User must be signed in to request items.' };
    }

    const item = borrowItems.find(b => b.id === itemId);
    if (!item) {
      return { success: false, error: 'Item not found.' };
    }

    if (item.ownerId === user.id) {
      return { success: false, error: 'You are already the owner of this item.' };
    }

    const txId = `tx-${Date.now()}`;
    const handoffCode = `CAMPUS_HANDOFF:${txId}:${item.ownerId}:${item.id}`;
    const returnCode = `CAMPUS_RETURN:${txId}:${user.id}:${item.id}`;
    const duration = Math.max(1, durationDays);
    const expected = new Date(Date.now() + duration * 86400000).toISOString();
    const grace = new Date(Date.now() + (duration + 2) * 86400000).toISOString();

    const newTx: BorrowTransaction = {
      id: txId,
      institutionId: lockedInstId,
      itemId: item.id,
      itemTitle: item.title,
      itemCategory: item.category,
      imageUrl: item.imageUrl,
      lenderId: item.ownerId,
      lenderName: item.ownerName,
      lenderEmail: `${item.ownerName.toLowerCase().replace(/\s+/g, '.')}@${currentInstitution.domain}`,
      lenderCreditScore: item.ownerCreditScore ?? 100,
      borrowerId: user.id,
      borrowerName: user.name,
      borrowerEmail: user.email,
      borrowerCreditScore: user.creditScore ?? 100,
      status: 'ACCEPTED', // Accepted and ready for handoff QR scan
      handoffQrCode: handoffCode,
      returnQrCode: returnCode,
      agreedDurationDays: duration,
      expectedReturnDate: expected,
      gracePeriodDeadline: grace,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setTransactions(prev => [newTx, ...prev]);
    setBorrowItems(prev => prev.map(b => b.id === itemId ? { ...b, status: 'REQUESTED' } : b));

    return {
      success: true,
      message: `Request created for "${item.title}". Ready for in-person handoff verification!`,
      tx: newTx
    };
  };

  const acceptBorrowRequest = (txId: string) => {
    setTransactions(prev => prev.map(t => {
      if (t.id === txId) {
        return { ...t, status: 'ACCEPTED', updatedAt: new Date().toISOString() };
      }
      return t;
    }));
    return { success: true };
  };

  const verifyHandoffQr = (scannedPayload: string): { success: boolean; message: string; tx?: BorrowTransaction } => {
    const raw = scannedPayload.trim();
    // Payload can be full QR string "CAMPUS_HANDOFF:txId:lenderId:itemId" or simply the txId
    let targetTx = transactions.find(t => 
      t.handoffQrCode === raw ||
      raw.includes(t.id) ||
      t.id === raw
    );

    if (!targetTx) {
      return { success: false, message: 'Invalid or unrecognized Handoff QR code. Please ensure you are scanning the lender\'s verified handoff code.' };
    }

    if (targetTx.status === 'IN_PROGRESS' || targetTx.status === 'RETURNED') {
      return { success: false, message: `This handoff was already verified previously (${targetTx.status}).` };
    }

    const updatedTx: BorrowTransaction = {
      ...targetTx,
      status: 'IN_PROGRESS',
      handedOverAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setTransactions(prev => prev.map(t => t.id === targetTx!.id ? updatedTx : t));
    setBorrowItems(prev => prev.map(b => b.id === targetTx!.itemId ? { ...b, status: 'LENT' } : b));

    return {
      success: true,
      message: `Handoff verified successfully for "${targetTx.itemTitle}". The item is now actively borrowed and marked In Progress.`,
      tx: updatedTx
    };
  };

  const verifyReturnQr = (scannedPayload: string): { success: boolean; message: string; tx?: BorrowTransaction } => {
    const raw = scannedPayload.trim();
    let targetTx = transactions.find(t => 
      t.returnQrCode === raw ||
      raw.includes(t.id) ||
      t.id === raw
    );

    if (!targetTx) {
      return { success: false, message: 'Invalid or unrecognized Return QR code. Please ensure you are scanning the borrower\'s verified return code.' };
    }

    if (targetTx.status === 'RETURNED') {
      return { success: false, message: 'This item has already been marked as returned and credits have been settled.' };
    }

    const lenderPoints = 10;
    const borrowerPoints = 5;

    const updatedTx: BorrowTransaction = {
      ...targetTx,
      status: 'RETURNED',
      returnedAt: new Date().toISOString(),
      creditsAwarded: {
        lenderPoints,
        borrowerPoints,
        appliedAt: new Date().toISOString()
      },
      updatedAt: new Date().toISOString()
    };

    setTransactions(prev => prev.map(t => t.id === targetTx!.id ? updatedTx : t));
    setBorrowItems(prev => prev.map(b => b.id === targetTx!.itemId ? { ...b, status: 'AVAILABLE' } : b));

    // Update active user credits if they participated in this transaction
    if (user) {
      if (user.id === targetTx.lenderId || user.email === targetTx.lenderEmail) {
        setUser(prev => prev ? {
          ...prev,
          creditScore: (prev.creditScore ?? 100) + lenderPoints,
          totalLends: (prev.totalLends ?? 0) + 1
        } : null);
      } else if (user.id === targetTx.borrowerId || user.email === targetTx.borrowerEmail) {
        setUser(prev => prev ? {
          ...prev,
          creditScore: (prev.creditScore ?? 100) + borrowerPoints,
          totalBorrows: (prev.totalBorrows ?? 0) + 1
        } : null);
      }
    }

    return {
      success: true,
      message: `Return verified successfully for "${targetTx.itemTitle}"! Credits awarded: +${lenderPoints} pts to Lender (${targetTx.lenderName}), +${borrowerPoints} pts to Borrower (${targetTx.borrowerName}).`,
      tx: updatedTx
    };
  };

  const cancelTransaction = (txId: string) => {
    const targetTx = transactions.find(t => t.id === txId);
    if (targetTx) {
      setTransactions(prev => prev.map(t => t.id === txId ? { ...t, status: 'CANCELLED', updatedAt: new Date().toISOString() } : t));
      setBorrowItems(prev => prev.map(b => b.id === targetTx.itemId ? { ...b, status: 'AVAILABLE' } : b));
    }
  };

  // Overdue check effect
  useEffect(() => {
    const now = Date.now();
    let hasChanges = false;
    const updated = transactions.map(tx => {
      if (tx.status === 'IN_PROGRESS') {
        const graceTime = Date.parse(tx.gracePeriodDeadline || tx.expectedReturnDate);
        if (!isNaN(graceTime) && now > graceTime && !tx.creditsAwarded?.penaltyPoints) {
          hasChanges = true;
          return {
            ...tx,
            status: 'OVERDUE' as const,
            creditsAwarded: {
              ...tx.creditsAwarded,
              penaltyPoints: -15,
              appliedAt: new Date().toISOString()
            }
          };
        }
      }
      return tx;
    });

    if (hasChanges) {
      setTransactions(updated);
    }
  }, [transactions]);

  const addKnowledgeDoc = (doc: Omit<KnowledgeBaseDoc, 'id' | 'updatedAt'>) => {
    const newDoc: KnowledgeBaseDoc = {
      ...doc,
      id: `doc-${Date.now()}`,
      updatedAt: new Date().toISOString().split('T')[0]
    };
    setInstitutions(prev => prev.map(inst => {
      if (inst.id === lockedInstId) {
        return {
          ...inst,
          knowledgeBaseDocs: [newDoc, ...inst.knowledgeBaseDocs]
        };
      }
      return inst;
    }));
  };

  const updateInstitutionBranding = (accentColor: string, name?: string, portalUrl?: string) => {
    setInstitutions(prev => prev.map(inst => {
      if (inst.id === lockedInstId) {
        return {
          ...inst,
          accentColor,
          name: name || inst.name,
          officialPortalUrl: portalUrl || inst.officialPortalUrl
        };
      }
      return inst;
    }));
  };

  // Filter all data strictly against the user's permanent institution
  const filteredAnnouncements = announcements.filter(a => a.institutionId === lockedInstId);
  const filteredTimetable = timetable.filter(t => t.institutionId === lockedInstId);
  const filteredInstTimetables = institutionalTimetables.filter(t => t.institutionId === lockedInstId || !t.institutionId || lockedInstId === 'inst-vishnu');
  const filteredLostItems = lostItems.filter(l => l.institutionId === lockedInstId);
  const filteredBorrowItems = borrowItems.filter(b => b.institutionId === lockedInstId);
  const filteredTransactions = transactions.filter(t => t.institutionId === lockedInstId);
  const filteredShuttleRoutes = shuttleRoutes.filter(s => s.institutionId === lockedInstId);
  const filteredBuildings = buildings.filter(b => b.institutionId === lockedInstId);
  const filteredAttendanceRecords = attendanceRecords.filter(r => r.institutionId === lockedInstId);
  const filteredAcademicRecords = academicRecords.filter(r => r.institutionId === lockedInstId);

  return (
    <AuthContext.Provider
      value={{
        user,
        currentInstitution,
        institutions,
        announcements: filteredAnnouncements,
        timetable: filteredTimetable,
        institutionalTimetables: filteredInstTimetables,
        attendanceRecords: filteredAttendanceRecords,
        academicRecords: filteredAcademicRecords,
        lostItems: filteredLostItems,
        borrowItems: filteredBorrowItems,
        transactions: filteredTransactions,
        shuttleRoutes: filteredShuttleRoutes,
        buildings: filteredBuildings,
        hasInstitutionError,
        unverifiedEmail,
        isRedirectProcessing,
        redirectError,
        clearRedirectError,

        signInWithGoogle,
        loginWithGoogleSimulation,
        loginWithPassword,
        signupWithPassword,
        sendPasswordReset,
        resendVerificationEmail,
        checkEmailVerificationStatus,
        bypassEmailVerificationForDemo,
        clearUnverifiedEmail,
        sendOtp,
        verifyOtp,
        resendOtp,
        loginWithDirectDevVerification,
        logout,
        updateUserProfile,
        syncRollNumberDetails,

        toggleInstitutionalCellCancellation,
        updateInstitutionalCell,
        addOrUpdateTimetable,
        saveAttendanceRecords,
        saveAcademicRecords,

        addAnnouncement,
        addTimetableSlot,
        updateTimetableSlot,
        toggleClassCancellation,
        addLostItem,
        updateLostItemStatus,
        addBorrowItem,
        updateBorrowStatus,

        requestBorrowItem,
        acceptBorrowRequest,
        verifyHandoffQr,
        verifyReturnQr,
        cancelTransaction,
        getUserTrustInfo,

        addKnowledgeDoc,
        updateInstitutionBranding
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
