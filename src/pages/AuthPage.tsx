import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { ConfirmationResult } from 'firebase/auth';
import { Mail, Phone, ShieldAlert, CheckCircle2, RefreshCw, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type AuthTab = 'google' | 'email' | 'phone';

export function AuthPage() {
  const {
    user,
    isVerified,
    needsProfileCompletion,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resendVerificationEmail,
    refreshAuthUser,
    sendPhoneOtp,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/';

  const [tab, setTab] = useState<AuthTab>('google');
  const [emailMode, setEmailMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('+91');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  useEffect(() => {
    if (user && isVerified) {
      if (needsProfileCompletion) {
        navigate('/profile-setup', { replace: true, state: { from: redirectTo } });
      } else {
        navigate(redirectTo, { replace: true });
      }
    }
  }, [user, isVerified, needsProfileCompletion, navigate, redirectTo]);

  const formatFirebaseAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return 'This sign-in provider is not yet enabled in Firebase Console. Enable Email/Password or Phone under Authentication -> Sign-in method, or sign in with Google.';
    }
    if (code === 'auth/invalid-phone-number') {
      return 'Enter a valid phone number in international E.164 format (for example +919876543210).';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Google sign-in popup was closed before completion.';
    }
    if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
      return 'Invalid email or password.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists. Switch to Sign In.';
    }
    if (code === 'auth/weak-password') {
      return 'Password must be at least 6 characters long.';
    }
    return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setInfoMessage('');
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setBusy(true);
    try {
      if (emailMode === 'signin') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password);
        setInfoMessage(
          'Account created. Check your inbox for the Firebase verification link, then click "I Verified My Email".'
        );
      }
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setBusy(true);
    try {
      const result = await sendPhoneOtp(phoneNumber, 'recaptcha-container');
      setConfirmationResult(result);
      setInfoMessage(`6-digit OTP sent to ${phoneNumber}.`);
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) return;
    setError('');
    setBusy(true);
    try {
      await confirmationResult.confirm(otpCode.trim());
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  // Pending Email Verification Screen
  if (user && !isVerified) {
    return (
      <main className="max-w-lg mx-auto px-4 py-14">
        <div className="bg-white border border-slate-200 rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-4">
            <Mail className="w-6 h-6 text-emerald-700" />
            <h1 className="font-display text-xl font-bold text-slate-900">
              Verify Your Email Address
            </h1>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            A verification email was sent to{' '}
            <span className="font-semibold text-slate-900">{user.email}</span>. Click the
            verification link in your email to unlock profile setup, cart sync, and prescription
            checkout.
          </p>

          {error && (
            <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {error}
            </div>
          )}
          {infoMessage && (
            <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900">
              {infoMessage}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError('');
                const ok = await refreshAuthUser();
                if (!ok) {
                  setError('Email is not verified yet. Please click the link in your inbox.');
                }
                setBusy(false);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              I Verified My Email
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await resendVerificationEmail();
                  setInfoMessage('Verification email re-sent.');
                } catch (err) {
                  setError(formatFirebaseAuthError(err));
                } finally {
                  setBusy(false);
                }
              }}
              className="px-4 py-2.5 bg-white border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-50 transition-colors"
            >
              Resend Link
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider mb-1">
            Techno Pharmacy Account
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Sign in or create your account
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Authenticate with Google, Email & Password, or Phone OTP.
          </p>
        </div>

        {/* Method Switcher */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 mb-6">
          <button
            type="button"
            onClick={() => {
              setTab('google');
              setError('');
            }}
            className={`py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'google'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Google OAuth
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('email');
              setError('');
            }}
            className={`py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'email'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Email & Password
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('phone');
              setError('');
            }}
            className={`py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'phone'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Phone OTP
          </button>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900 leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {infoMessage && (
          <div className="mb-5 flex items-start gap-2.5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 leading-relaxed">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>{infoMessage}</span>
          </div>
        )}

        {tab === 'google' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in securely using your verified Google account. First-time customers complete
              their delivery address and pincode right after sign-in.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleGoogleSignIn()}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition-colors disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              {busy ? 'Opening Google Sign-In...' : 'Continue with Google'}
            </button>
          </div>
        )}

        {tab === 'email' && (
          <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-4">
            <div className="flex items-center gap-4 text-xs font-semibold border-b border-slate-200 pb-3">
              <button
                type="button"
                onClick={() => setEmailMode('signin')}
                className={emailMode === 'signin' ? 'text-emerald-800 underline underline-offset-8' : 'text-slate-500'}
              >
                Existing Customer Sign In
              </button>
              <button
                type="button"
                onClick={() => setEmailMode('signup')}
                className={emailMode === 'signup' ? 'text-emerald-800 underline underline-offset-8' : 'text-slate-500'}
              >
                Create New Account
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition-colors disabled:opacity-50"
            >
              {busy
                ? 'Processing...'
                : emailMode === 'signin'
                  ? 'Sign In with Email'
                  : 'Create Account & Send Verification'}
            </button>
          </form>
        )}

        {tab === 'phone' && (
          <div className="space-y-4">
            {!confirmationResult ? (
              <form onSubmit={(e) => void handleSendOtp(e)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mobile Number (E.164 format)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+919876543210"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
                    />
                  </div>
                </div>

                <div id="recaptcha-container" className="min-h-[78px]" />

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition-colors disabled:opacity-50"
                >
                  {busy ? 'Sending SMS OTP...' : 'Send Verification OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={(e) => void handleConfirmOtp(e)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Enter 6-Digit SMS OTP
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-base tracking-widest font-mono text-center focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition-colors disabled:opacity-50"
                >
                  {busy ? 'Verifying OTP...' : 'Verify OTP & Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmationResult(null);
                    setOtpCode('');
                  }}
                  className="w-full py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Use a different phone number
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
