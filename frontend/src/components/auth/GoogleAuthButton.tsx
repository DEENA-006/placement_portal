import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getGoogleConfig, sendOtpApi } from '../../api/auth';
import type { GoogleAuthRequest, User } from '../../types';
import toast from 'react-hot-toast';
import {
  Loader2,
  Mail,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  X,
  Lock,
  User as UserIcon,
  AlertTriangle,
} from 'lucide-react';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: 'standard' | 'icon';
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              shape?: 'rectangular' | 'pill' | 'circle' | 'square';
              logo_alignment?: 'left' | 'center';
              width?: string | number;
              locale?: string;
            }
          ) => void;
          prompt: (momentListener?: (notification: any) => void) => void;
        };
      };
    };
  }
}

interface GoogleAuthButtonProps {
  mode?: 'signin' | 'signup';
  role?: 'student' | 'faculty';
  departmentId?: string;
  graduationYear?: number;
  registerNumber?: string;
  onSuccess?: (user: User) => void;
  className?: string;
}

export function GoogleAuthButton({
  mode = 'signin',
  role = 'student',
  departmentId,
  graduationYear,
  registerNumber,
  onSuccess,
  className = '',
}: GoogleAuthButtonProps) {
  const { loginWithGoogle, loginWithOtp } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [clientId, setClientId] = useState<string>('');
  const [gisLoaded, setGisLoaded] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Email OTP verification state
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [otp, setOtp] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [emailDelivered, setEmailDelivered] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  const googleBtnContainerRef = useRef<HTMLDivElement>(null);

  // 1. Fetch Google Client ID & load Google Identity Services SDK
  useEffect(() => {
    let isMounted = true;

    const setupGoogle = async () => {
      try {
        const config = await getGoogleConfig();
        const cid = config.client_id || (import.meta.env.VITE_GOOGLE_CLIENT_ID as string) || '';
        if (isMounted) {
          setClientId(cid);
        }

        // Dynamically load Google Identity Services script
        if (!document.getElementById('google-gsi-client')) {
          const script = document.createElement('script');
          script.id = 'google-gsi-client';
          script.src = 'https://accounts.google.com/gsi/client';
          script.async = true;
          script.defer = true;
          script.onload = () => {
            if (isMounted) setGisLoaded(true);
          };
          script.onerror = () => {
            console.warn('Google Identity Services script failed to load (offline or blocked).');
          };
          document.head.appendChild(script);
        } else if (window.google?.accounts?.id) {
          if (isMounted) setGisLoaded(true);
        }
      } catch (err) {
        console.warn('Could not retrieve Google configuration:', err);
      }
    };

    setupGoogle();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Initialize Google Identity Services if client ID is configured and GIS is loaded
  useEffect(() => {
    if (!gisLoaded || !clientId || !window.google?.accounts?.id) return;

    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      if (googleBtnContainerRef.current) {
        googleBtnContainerRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: mode === 'signup' ? 'signup_with' : 'signin_with',
          shape: 'rectangular',
          width: '100%',
        });
      }
    } catch (e) {
      console.warn('Error initializing Google GIS widget:', e);
    }
  }, [gisLoaded, clientId, mode]);

  // Handle countdown timer for resending OTP
  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = setTimeout(() => setResendCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  // Handle Google Token response
  const handleGoogleCredentialResponse = async (response: { credential: string }) => {
    if (!response.credential) return;
    setIsLoading(true);
    try {
      const payload: GoogleAuthRequest = {
        credential: response.credential,
        role,
        department_id: departmentId,
        graduation_year: graduationYear,
        register_number: registerNumber,
      };

      const user = await loginWithGoogle(payload);
      toast.success(`Signed in with Google as ${user.full_name}!`);
      onSuccess?.(user);
    } catch (err: any) {
      console.error('Google auth error:', err);
      const msg = err.response?.data?.detail || 'Google authentication failed';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Direct Button Click Handler
  const handleButtonClick = () => {
    if (clientId && window.google?.accounts?.id) {
      try {
        window.google.accounts.id.prompt((notification: any) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            setShowModal(true);
          }
        });
        return;
      } catch (e) {
        console.warn('Google prompt exception:', e);
      }
    }
    // Open Real Email OTP Verification Modal
    setShowModal(true);
  };

  // Send real OTP code to user's email
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsSendingOtp(true);
    try {
      const res = await sendOtpApi({
        email: cleanEmail,
        purpose: mode === 'signup' ? 'Account Registration' : 'Secure Sign In',
      });
      setEmailDelivered(!!res.email_delivered);
      setDevOtp(res.dev_otp || null);
      if (res.email_delivered) {
        toast.success(`Verification code sent to ${cleanEmail}. Check your inbox & spam folder!`);
      } else {
        toast.success(res.message, { duration: 6000 });
      }
      setStep('otp');
      setResendCountdown(60);
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to send verification code. Please try again.';
      toast.error(msg);
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Verify real OTP code
  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    if (!cleanOtp || cleanOtp.length < 6) {
      toast.error('Please enter the 6-digit verification code');
      return;
    }

    setIsVerifyingOtp(true);
    try {
      const user = await loginWithOtp({
        email: cleanEmail,
        otp: cleanOtp,
        auto_login: true,
        full_name: fullName.trim() || undefined,
        role,
        department_id: departmentId,
        graduation_year: graduationYear,
        register_number: registerNumber,
      });

      toast.success(`✓ Email verified! Welcome, ${user.full_name}`);
      setShowModal(false);
      onSuccess?.(user);
    } catch (err: any) {
      const msg = err.response?.data?.detail || err.message || 'Invalid or expired verification code';
      toast.error(msg);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setStep('email');
    setOtp('');
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Hidden container for official Google button if GIS client_id is configured */}
      {clientId && <div ref={googleBtnContainerRef} className="hidden" />}

      {/* Styled Responsive Google / Email Sign-in Button */}
      <button
        type="button"
        onClick={handleButtonClick}
        disabled={isLoading}
        className="w-full relative flex items-center justify-center gap-3 px-4 py-3 sm:py-3.5 rounded-xl border border-gray-300/90 bg-white hover:bg-gray-50 active:bg-gray-100 text-gray-700 font-semibold text-xs sm:text-sm shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed group active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
      >
        {isLoading ? (
          <Loader2 className="h-5 w-5 text-emerald-600 animate-spin" />
        ) : (
          <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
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
        )}
        <span className="truncate">
          {isLoading
            ? 'Authenticating...'
            : mode === 'signup'
            ? 'Sign up with Google / Verified Email'
            : 'Continue with Google / Verified Email'}
        </span>
      </button>

      {/* Real Email Verification Modal (Zero Mock Data) */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-gray-100 overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-700 px-6 py-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-2xl bg-white/20">
                  <ShieldCheck className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold leading-tight">
                    {step === 'email' ? 'Real Email Verification' : 'Enter 6-Digit Code'}
                  </h3>
                  <p className="text-xs text-emerald-100 mt-0.5">
                    {step === 'email'
                      ? 'Secure verification for real email IDs'
                      : `Code sent to ${email}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="p-1.5 rounded-full text-emerald-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {step === 'email' ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Enter your real college or personal email address. We will send a secure 6-digit verification code to verify your identity.
                  </p>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-emerald-600" />
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g., student@gmail.com or your_id@college.edu"
                      className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                      <UserIcon className="h-3.5 w-3.5 text-emerald-600" />
                      Full Name <span className="text-gray-400 font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingOtp || !email.includes('@')}
                    className="w-full py-3 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold transition-all shadow-sm disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2"
                  >
                    {isSendingOtp ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending Verification Code...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Verification Code</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-emerald-900 leading-relaxed">
                      A 6-digit verification code has been sent to <strong>{email}</strong>. Please check your inbox and spam folder.
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-emerald-600" />
                      6-Digit Verification Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      autoFocus
                      className="w-full px-4 py-3 text-center text-2xl font-mono tracking-widest font-black border-2 border-emerald-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-emerald-50/30 text-emerald-950"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isVerifyingOtp || otp.length < 6}
                    className="w-full py-3 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold transition-all shadow-sm disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isVerifyingOtp ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Verifying & Signing In...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Verify & Continue</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-between pt-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setStep('email')}
                      className="text-gray-500 hover:text-gray-700 cursor-pointer flex items-center gap-1"
                    >
                      <RotateCcw className="h-3 w-3" /> Change email
                    </button>

                    {resendCountdown > 0 ? (
                      <span className="text-gray-400 font-medium">
                        Resend in {resendCountdown}s
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendOtp()}
                        disabled={isSendingOtp}
                        className="text-emerald-700 hover:text-emerald-800 font-bold cursor-pointer"
                      >
                        Resend Code
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>

            {/* Footer with Security Note */}
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Real-Time Email Verification
              </span>
              <span>Campus360 Secure</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GoogleAuthButton;
