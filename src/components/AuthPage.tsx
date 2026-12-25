import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User as UserIcon,
  AlertCircle,
  Compass,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export type AuthMode = 'login' | 'register';

interface AuthPageProps {
  initialMode?: AuthMode;
  canReturnToWorkspace?: boolean;
  onContinueAsGuest: () => void;
  onAuthenticated: () => void;
  onBackToWorkspace?: () => void;
}

function mapFirebaseAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not yet enabled in your Firebase Console (Authentication -> Sign-in method -> Enable Email/Password). You can sign in immediately with Google below.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists. Switch to Login instead.';
  }
  if (
    raw.includes('auth/invalid-credential') ||
    raw.includes('auth/wrong-password') ||
    raw.includes('auth/user-not-found')
  ) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Password should be at least 6 characters long.';
  }
  if (raw.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in window was closed before completing authentication.';
  }
  return 'Authentication failed. Please try again.';
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  canReturnToWorkspace = false,
  onContinueAsGuest,
  onAuthenticated,
  onBackToWorkspace,
}) => {
  const { loginWithGoogle, loginWithEmail, registerWithEmail } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    if (mode === 'register' && !displayName.trim()) {
      setError('Please enter your name to create an account.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
        onAuthenticated();
      } else {
        const res = await registerWithEmail({
          displayName,
          email,
          password,
        });
        if (res.needsEmailVerification) {
          setSuccessMsg(
            'Account created. A verification email has been sent to your inbox—you can enter the workspace now and verify anytime to sync saved traces.'
          );
        } else {
          onAuthenticated();
        }
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setSuccessMsg(null);
    setIsSubmitting(true);
    try {
      await loginWithGoogle();
      onAuthenticated();
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#0B1120] text-slate-100">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-slate-800/80 px-6 py-4">
        <span className="text-base font-bold tracking-tight text-slate-100">
          AlgoVision AI
        </span>
        {canReturnToWorkspace && onBackToWorkspace ? (
          <button
            type="button"
            onClick={onBackToWorkspace}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Workspace</span>
          </button>
        ) : null}
      </header>

      {/* Main Split Card */}
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0F172A] lg:grid-cols-12">
          {/* Left Context & Access Overview */}
          <div className="flex flex-col justify-between border-b border-slate-800/80 bg-[#090E1A] p-8 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="space-y-4">
              <p className="text-xs font-medium text-sky-400">Algorithm Visualizer</p>
              <h1 className="text-2xl font-bold tracking-tight text-slate-100 text-balance">
                Visualize algorithms step-by-step across languages
              </h1>
              <p className="text-sm leading-relaxed text-slate-400">
                Sign in or create a free account to analyze your own custom code, auto-detect unfamiliar snippets, save your study library, and manage your profile.
              </p>
            </div>

            <div className="mt-8 space-y-3 border-t border-slate-800/80 pt-6 text-xs text-slate-400">
              <div className="flex items-center justify-between">
                <span>Registered Account</span>
                <span className="font-mono text-emerald-400">Custom Code + Presets</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Guest Access</span>
                <span className="font-mono text-slate-200">Built-in Presets Only</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Languages</span>
                <span className="font-mono text-slate-200">Python · C · C++ · Java · JS</span>
              </div>
            </div>
          </div>

          {/* Right Form & 3 Options */}
          <div className="p-8 lg:col-span-7">
            {/* Option 1 & Option 2: Login / Register Switcher */}
            <div className="mb-6 flex rounded-lg border border-slate-800 bg-[#0B1120] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Register
              </button>
            </div>

            {error ? (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-950/35 px-3.5 py-2.5 text-xs text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span className="leading-relaxed">{error}</span>
              </div>
            ) : null}

            {successMsg ? (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-3.5 py-2.5 text-xs text-emerald-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div className="space-y-2">
                  <p className="leading-relaxed">{successMsg}</p>
                  <button
                    type="button"
                    onClick={onAuthenticated}
                    className="font-semibold text-emerald-300 underline hover:text-emerald-200 cursor-pointer"
                  >
                    Enter Workspace
                  </button>
                </div>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' ? (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1.5 block text-xs font-medium text-slate-300"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      maxLength={100}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your full name"
                      className="h-10 w-full rounded-lg border border-slate-700/80 bg-[#0B1120] pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-10 w-full rounded-lg border border-slate-700/80 bg-[#0B1120] pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="h-10 w-full rounded-lg border border-slate-700/80 bg-[#0B1120] pl-9 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{mode === 'login' ? 'Logging in...' : 'Creating account...'}</span>
                  </>
                ) : (
                  <span>{mode === 'login' ? 'Login' : 'Register'}</span>
                )}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-800" />
              <span className="text-xs text-slate-500">or</span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSubmitting}
                className="flex h-10 w-full items-center justify-center gap-2.5 rounded-lg border border-slate-700/80 bg-[#0B1120] px-4 text-xs font-semibold text-slate-100 transition-colors hover:border-slate-600 hover:bg-slate-800/70 disabled:opacity-60 cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              {/* Option 3: Continue as Guest */}
              <button
                type="button"
                onClick={onContinueAsGuest}
                disabled={isSubmitting}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-4 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:bg-slate-800/70 hover:text-white disabled:opacity-60 cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5 text-slate-400" />
                <span>Continue as Guest</span>
              </button>
              <p className="text-center text-[11px] text-slate-500">
                Guests can explore and visualize built-in algorithms. Register to paste and learn from your own code.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
