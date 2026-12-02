import { auth } from './firebase';
import { getRedirectResult, UserCredential } from 'firebase/auth';

export interface StoredRedirectState {
  isCompleted: boolean;
  result: UserCredential | null;
  error: { code: string; message: string; fullError: any } | null;
}

let redirectPromise: Promise<UserCredential | null> | null = null;
let redirectResult: UserCredential | null = null;
let redirectError: { code: string; message: string; fullError: any } | null = null;
let redirectCompleted = false;

/**
 * Safely check if there is any pending Firebase redirect result at boot
 * without blocking or throwing on iframe/popup environments.
 */
redirectPromise = (async () => {
  try {
    const result = await getRedirectResult(auth);
    redirectCompleted = true;
    redirectResult = result;
    return result;
  } catch (error: any) {
    redirectCompleted = true;
    redirectError = {
      code: error?.code || 'auth/unknown-error',
      message: error?.message || 'Authentication redirect check failed.',
      fullError: error
    };
    return null;
  }
})();

export const getStoredRedirectPromise = () => redirectPromise;
export const getStoredRedirectState = (): StoredRedirectState => ({
  isCompleted: redirectCompleted,
  result: redirectResult,
  error: redirectError
});
