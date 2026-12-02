import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'cc_use_demo_attendance';
const EVENT_NAME = 'cc-attendance-mode-change';

export function getUseDemoAttendance(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function setUseDemoAttendance(useDemo: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, String(useDemo));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: useDemo }));
  } catch {
    // ignore storage errors
  }
}

export function useAttendanceDemoMode(): [boolean, (val: boolean) => void] {
  const [isDemo, setIsDemo] = useState<boolean>(() => getUseDemoAttendance());

  useEffect(() => {
    const onCustomEvent = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === 'boolean') {
        setIsDemo(detail);
      } else {
        setIsDemo(getUseDemoAttendance());
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setIsDemo(getUseDemoAttendance());
      }
    };

    window.addEventListener(EVENT_NAME, onCustomEvent);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, onCustomEvent);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const updateMode = useCallback((val: boolean) => {
    setUseDemoAttendance(val);
    setIsDemo(val);
  }, []);

  return [isDemo, updateMode];
}
