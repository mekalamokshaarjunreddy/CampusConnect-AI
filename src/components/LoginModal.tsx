import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  RefreshCw,
  XCircle,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Smartphone
} from 'lucide-react';
import { UserRole } from '../types';
import { SpotlightCard, BlurText, ShinyText } from './reactbits';
import { PWAInstallButton } from './PWAInstallButton';

interface PendingOtpState {
  email: string;
  source: 'google' | 'manual';
  displayName?: string;
  photoURL?: string;
  idToken?: string;
  deliveryMode?: 'email' | 'preview';
  previewOtp?: string;
}

export const LoginModal: React.FC = () => {
  const {
    signInWithGoogle,
    loginWithPassword,
    signupWithPassword,
    sendOtp,
    verifyOtp,
    resendOtp,
    isRedirectProcessing,
    redirectError,
    clearRedirectError
  } = useAuth();

  const [role, setRole] = useState<UserRole>('STUDENT');
  const [step, setStep] = useState<'method' | 'otp'>('method');
  const [manualMode, setManualMode] = useState<'otp' | 'password'>('otp');
  const [isSignupMode, setIsSignupMode] = useState(false);

  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isManualLoading, setIsManualLoading] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Manual form inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP state
  const [pendingOtp, setPendingOtp] = useState<PendingOtpState | null>(null);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const prefersReducedMotion = useReducedMotion();

  const displayError = errorMsg || redirectError;

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Focus first OTP input when entering OTP step
  useEffect(() => {
    if (step === 'otp') {
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
    }
  }, [step]);

  // Primary Google Sign-In: Popup Account Chooser (laptop & phone) -> Email OTP
  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    if (clearRedirectError) clearRedirectError();

    try {
      const res = await signInWithGoogle(role);
      setIsGoogleLoading(false);

      if (!res || !res.success) {
        setErrorMsg(res?.error || 'Google Sign-In failed. Please try again.');
        return;
      }

      if (res.requiresOtp && res.email) {
        setPendingOtp({
          email: res.email,
          source: 'google',
          displayName: res.displayName,
          photoURL: res.photoURL,
          idToken: res.idToken,
          deliveryMode: res.deliveryMode,
          previewOtp: res.previewOtp
        });
        setOtpDigits(['', '', '', '']);
        setResendCooldown(30);
        setInfoMsg(
          res.deliveryMode === 'email'
            ? `Verification code sent to ${res.email}. Check your inbox.`
            : `Google account selected (${res.email}). Enter the 4-digit verification code below.`
        );
        setStep('otp');
      }
    } catch (err: any) {
      setIsGoogleLoading(false);
      setErrorMsg(err?.message || 'Unexpected error during Google Sign-In.');
    }
  };

  // Manual Email + OTP Step 1
  const handleSendManualOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setIsManualLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    if (clearRedirectError) clearRedirectError();

    try {
      const res = await sendOtp(cleanEmail, role);
      setIsManualLoading(false);

      if (!res.success) {
        setErrorMsg(res.error || 'Could not send verification code.');
        return;
      }

      setPendingOtp({
        email: cleanEmail,
        source: 'manual',
        deliveryMode: res.deliveryMode,
        previewOtp: res.previewOtp
      });
      setOtpDigits(['', '', '', '']);
      setResendCooldown(30);
      setInfoMsg(
        res.deliveryMode === 'email'
          ? `A 4-digit verification code has been sent to ${cleanEmail}.`
          : `Verification code generated for ${cleanEmail}.`
      );
      setStep('otp');
    } catch (err: any) {
      setIsManualLoading(false);
      setErrorMsg(err?.message || 'Failed to send verification code.');
    }
  };

  // Manual Email + Password Sign-In / Sign-Up
  const handleManualPasswordAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setIsManualLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    if (clearRedirectError) clearRedirectError();

    try {
      const res = isSignupMode
        ? await signupWithPassword(cleanEmail, password, role, true)
        : await loginWithPassword(cleanEmail, password, role, true);
      setIsManualLoading(false);

      if (!res.success) {
        setErrorMsg(res.error || 'Authentication failed. Try Email OTP for instant sign-in.');
      }
    } catch (err: any) {
      setIsManualLoading(false);
      setErrorMsg(err?.message || 'Manual sign-in failed. Please try again.');
    }
  };

  // Verify 4-digit OTP
  const submitOtpCode = async (codeStr: string) => {
    if (!pendingOtp) return;
    if (codeStr.length !== 4) {
      setErrorMsg('Please enter all 4 digits of your verification code.');
      return;
    }

    setIsVerifyingOtp(true);
    setErrorMsg('');

    try {
      const res = await verifyOtp(
        pendingOtp.email,
        codeStr,
        role,
        pendingOtp.source === 'google'
          ? { name: pendingOtp.displayName, avatarUrl: pendingOtp.photoURL }
          : undefined
      );
      setIsVerifyingOtp(false);

      if (!res.success) {
        setErrorMsg(res.error || 'Invalid verification code.');
        setOtpDigits(['', '', '', '']);
        otpInputRefs.current[0]?.focus();
      }
    } catch (err: any) {
      setIsVerifyingOtp(false);
      setErrorMsg(err?.message || 'Verification failed. Please try again.');
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitOtpCode(otpDigits.join(''));
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    // Handle full 4-digit autofill / paste inside single input
    if (clean.length >= 4) {
      const chars = clean.slice(0, 4).split('');
      setOtpDigits(chars);
      otpInputRefs.current[3]?.focus();
      submitOtpCode(chars.join(''));
      return;
    }

    const next = [...otpDigits];
    next[index] = clean.slice(-1);
    setOtpDigits(next);
    setErrorMsg('');

    if (index < 3) {
      otpInputRefs.current[index + 1]?.focus();
    } else if (next.every(d => d.length === 1)) {
      submitOtpCode(next.join(''));
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!pasted) return;
    const chars = [pasted[0] || '', pasted[1] || '', pasted[2] || '', pasted[3] || ''];
    setOtpDigits(chars);
    if (pasted.length === 4) {
      otpInputRefs.current[3]?.focus();
      submitOtpCode(pasted);
    } else {
      otpInputRefs.current[Math.min(pasted.length, 3)]?.focus();
    }
  };

  const handleResendOtp = async () => {
    if (!pendingOtp || resendCooldown > 0 || isResendingOtp) return;
    setIsResendingOtp(true);
    setErrorMsg('');

    const res = await resendOtp(pendingOtp.email, role, pendingOtp.idToken);
    setIsResendingOtp(false);

    if (!res.success) {
      setErrorMsg(res.error || 'Could not resend verification code.');
      return;
    }

    setPendingOtp(prev =>
      prev
        ? {
            ...prev,
            deliveryMode: res.deliveryMode,
            previewOtp: res.previewOtp
          }
        : null
    );
    setOtpDigits(['', '', '', '']);
    setResendCooldown(30);
    setInfoMsg(
      res.deliveryMode === 'email'
        ? `A fresh 4-digit code has been sent to ${pendingOtp.email}.`
        : `Fresh verification code generated for ${pendingOtp.email}.`
    );
    otpInputRefs.current[0]?.focus();
  };

  const handleBackToMethod = () => {
    setStep('method');
    setPendingOtp(null);
    setOtpDigits(['', '', '', '']);
    setErrorMsg('');
    setInfoMsg('');
    if (clearRedirectError) clearRedirectError();
  };

  const handleFillPreviewOtp = () => {
    if (!pendingOtp?.previewOtp) return;
    const chars = pendingOtp.previewOtp.slice(0, 4).split('');
    if (chars.length === 4) {
      setOtpDigits(chars);
      submitOtpCode(chars.join(''));
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 relative bg-[#06080E] text-slate-100 overflow-y-auto select-none transition-colors">
      {/* Static Lightweight Ambient Radial Backdrop */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none z-0"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 18%, rgba(30, 58, 138, 0.24), transparent 46%), radial-gradient(circle at 82% 80%, rgba(29, 78, 216, 0.18), transparent 48%), radial-gradient(circle at 74% 24%, rgba(245, 158, 11, 0.07), transparent 36%)'
        }}
      >
        <div className="absolute inset-0 rb-dot-grid opacity-75" />
      </div>

      <div className="w-full max-w-[430px] relative z-10 space-y-4 my-auto">
        <SpotlightCard
          spotlightColor="rgba(59, 130, 246, 0.14)"
          borderGlowColor="rgba(253, 230, 138, 0.28)"
          className="rounded-2xl bg-[#0B101B]/95 backdrop-blur-xl border border-white/[0.09] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.88),0_0_50px_-12px_rgba(30,58,138,0.32)] p-6 sm:p-8"
        >
          {/* Header */}
          <div className="text-center space-y-2.5 mb-5">
            <div className="relative mx-auto w-20 h-20 flex items-center justify-center rounded-2xl overflow-hidden border border-white/15 shadow-xl bg-[#070B14]">
              <img
                src="/campusconnect-logo.jpg"
                alt="CampusConnect logo"
                className="w-full h-full object-cover select-none"
              />
            </div>

            <div className="space-y-1">
              <h1 className="text-xl sm:text-[23px] font-semibold tracking-tight text-white flex items-center justify-center flex-wrap gap-x-1.5">
                <BlurText as="span" text="Sign in to" className="text-white" />
                <ShinyText text="CampusConnect" variant="gold" className="font-bold" />
              </h1>
              <p className="text-xs text-slate-400 font-normal">
                {step === 'otp'
                  ? 'Two-step email OTP verification'
                  : 'Choose Google account or sign in manually with email'}
              </p>
            </div>
          </div>

          {/* Feedback & Error Messages */}
          {displayError && (
            <div className="mb-4 p-3 bg-red-950/60 text-red-200 rounded-xl text-xs border border-red-500/40 flex items-start space-x-2.5">
              <XCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
              <div className="min-w-0 leading-relaxed">
                <span className="font-semibold block text-red-300">Sign-In Notice</span>
                <span>{displayError}</span>
              </div>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 p-3 bg-emerald-950/50 text-emerald-200 rounded-xl text-xs border border-emerald-500/30 flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
              <span className="leading-relaxed">{infoMsg}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
          {step === 'method' ? (
            <motion.div
              key="method-step"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Role Selection with sliding indicator */}
              <div className="space-y-1.5 mb-5">
                <label className="block text-[11px] font-medium tracking-wide text-slate-400">
                  Select Campus Role
                </label>
                <div className="p-1 bg-slate-900/80 rounded-xl flex items-center border border-white/[0.08] text-xs">
                  {[
                    { id: 'STUDENT', label: 'Student' },
                    { id: 'FACULTY', label: 'Faculty' },
                    { id: 'ADMIN', label: 'Admin' }
                  ].map(r => {
                    const isActive = role === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id as UserRole)}
                        className={`relative flex-1 py-1.5 rounded-lg transition-colors duration-150 text-center cursor-pointer ${
                          isActive
                            ? 'text-white font-semibold'
                            : 'text-slate-400 hover:text-slate-200 font-medium'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId={prefersReducedMotion ? undefined : 'loginRolePill'}
                            transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                            className="absolute inset-0 rounded-lg bg-white/15 border border-white/10 shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary: Google Account Picker + Email OTP */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isGoogleLoading || isRedirectProcessing || isManualLoading}
                  className="w-full py-3 px-4 rounded-xl font-medium text-[14px] text-slate-800 bg-white hover:bg-slate-50 active:bg-slate-100 transition-all duration-150 flex items-center justify-center space-x-3 shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] border border-slate-200 disabled:opacity-60 cursor-pointer group"
                >
                  {isRedirectProcessing ? (
                    <div className="flex items-center space-x-2 text-slate-600">
                      <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                      <span>Preparing sign-in...</span>
                    </div>
                  ) : isGoogleLoading ? (
                    <div className="flex items-center space-x-2 text-slate-600">
                      <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                      <span>Choose your Google account...</span>
                    </div>
                  ) : (
                    <>
                      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span className="font-semibold text-slate-800 tracking-tight group-hover:text-black">
                        Continue with Google
                      </span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center space-x-1.5 text-[11px] text-slate-400 text-center">
                  <Smartphone className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>Pick any Google account on your laptop or phone + Email OTP</span>
                </div>
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center py-4">
                <div className="border-t border-white/[0.08] w-full" />
                <span className="bg-[#0C111D] px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider shrink-0">
                  or enter email manually
                </span>
                <div className="border-t border-white/[0.08] w-full" />
              </div>

              {/* Manual Email Mode Switcher */}
              <div className="space-y-3">
                <div className="flex rounded-lg bg-slate-900/70 p-1 border border-white/[0.06] text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setManualMode('otp');
                      setErrorMsg('');
                    }}
                    className={`flex-1 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                      manualMode === 'otp'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Email OTP (No Password)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setManualMode('password');
                      setErrorMsg('');
                    }}
                    className={`flex-1 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                      manualMode === 'password'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Email & Password
                  </button>
                </div>

                {manualMode === 'otp' ? (
                  <form onSubmit={handleSendManualOtp} className="space-y-3">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-medium text-slate-300">
                        Email Address
                      </label>
                      <div className="relative flex items-center">
                        <Mail className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
                        <input
                          type="email"
                          required
                          placeholder="name@gmail.com or 25pa1a4265@vishnu.edu.in"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition-colors"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isManualLoading || isGoogleLoading}
                      className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center space-x-2 transition-all shadow-md disabled:opacity-60 cursor-pointer"
                    >
                      {isManualLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Sending 4-digit OTP...</span>
                        </>
                      ) : (
                        <>
                          <span>Send OTP to Email</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleManualPasswordAuth} className="space-y-3">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-medium text-slate-300">
                        Email Address
                      </label>
                      <div className="relative flex items-center">
                        <Mail className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
                        <input
                          type="email"
                          required
                          placeholder="name@gmail.com or 25pa1a4265@vishnu.edu.in"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition-colors"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-medium text-slate-300">
                        Password
                      </label>
                      <div className="relative flex items-center">
                        <KeyRound className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          placeholder={isSignupMode ? 'Min 8 chars, letters & numbers' : 'Enter password'}
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isManualLoading || isGoogleLoading}
                      className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center space-x-2 transition-all shadow-md disabled:opacity-60 cursor-pointer"
                    >
                      {isManualLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>{isSignupMode ? 'Creating account...' : 'Signing in...'}</span>
                        </>
                      ) : (
                        <>
                          <span>{isSignupMode ? 'Create Account & Sign In' : 'Sign In with Password'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>

                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsSignupMode(!isSignupMode);
                          setErrorMsg('');
                        }}
                        className="text-[11px] text-indigo-300 hover:text-indigo-200 underline cursor-pointer"
                      >
                        {isSignupMode
                          ? 'Already have an account? Sign in'
                          : 'New user? Create a password account'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          ) : (
            /* Step 2: 4-Digit Email OTP Verification */
            <motion.form
              key="otp-step"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={handleOtpSubmit}
              className="space-y-5"
            >
              {/* Selected Account Summary */}
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/10 flex items-center space-x-3">
                {pendingOtp?.photoURL ? (
                  <img
                    src={pendingOtp.photoURL}
                    alt="Google profile"
                    className="w-10 h-10 rounded-full border border-white/20 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-indigo-600/25 border border-indigo-400/30 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-indigo-300" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-white truncate">
                    {pendingOtp?.displayName || pendingOtp?.email}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {pendingOtp?.email}
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-medium shrink-0">
                  {pendingOtp?.source === 'google' ? 'Google' : 'Email'}
                </span>
              </div>

              {/* Preview OTP Helper (shown ONLY when SMTP/Resend isn't configured in environment) */}
              {pendingOtp?.deliveryMode === 'preview' && pendingOtp?.previewOtp && (
                <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/35 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-1.5 text-amber-300 text-xs font-semibold">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>Instant Preview OTP</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleFillPreviewOtp}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      Use {pendingOtp.previewOtp}
                    </button>
                  </div>
                  <p className="text-[11px] text-amber-200/80 leading-relaxed">
                    Email SMTP is not configured in Secrets yet, so your verification code is{' '}
                    <span className="font-mono font-bold text-amber-200">{pendingOtp.previewOtp}</span>.
                  </p>
                </div>
              )}

              {/* 4-Digit Input Boxes */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-300 text-center">
                  Enter 4-Digit Verification Code
                </label>
                <div
                  className="flex items-center justify-center gap-3"
                  onPaste={handleOtpPaste}
                >
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={el => {
                        otpInputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                      maxLength={4}
                      value={digit}
                      onChange={e => handleOtpChange(idx, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(idx, e)}
                      className="w-14 h-14 text-center text-2xl font-bold font-mono rounded-xl bg-slate-950 border border-white/20 text-white focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all"
                      aria-label={`OTP digit ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

              {/* Verify Button */}
              <button
                type="submit"
                disabled={isVerifyingOtp || otpDigits.join('').length !== 4}
                className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center space-x-2 transition-all shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {isVerifyingOtp ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying code...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Verify OTP & Sign In</span>
                  </>
                )}
              </button>

              {/* Resend & Back Controls */}
              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={handleBackToMethod}
                  className="flex items-center space-x-1 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change account</span>
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || isResendingOtp}
                  className="text-indigo-300 hover:text-indigo-200 disabled:text-slate-500 transition-colors cursor-pointer font-medium"
                >
                  {isResendingOtp
                    ? 'Sending...'
                    : resendCooldown > 0
                    ? `Resend OTP in ${resendCooldown}s`
                    : 'Resend OTP'}
                </button>
              </div>
            </motion.form>
          )}
          </AnimatePresence>
        </SpotlightCard>

        {/* Footer & Phone Install Trigger */}
        <div className="flex flex-col items-center space-y-3 pt-1">
          <PWAInstallButton />
          <div className="text-center text-[11px] text-slate-400 flex items-center justify-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>CampusConnect • Protected by Google & Email OTP</span>
          </div>
        </div>
      </div>
    </div>
  );
};
