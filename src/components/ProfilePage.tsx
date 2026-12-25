import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Code2,
  Loader2,
  LogOut,
  Mail,
  Save,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES } from '../data/presets';
import type { Language } from '../types/visualizer';
import {
  deleteSavedTrace,
  listSavedTraces,
  type SavedTraceRecord,
} from '../lib/firebase';

interface ProfilePageProps {
  onBackToWorkspace: () => void;
  onOpenSavedTrace: (record: SavedTraceRecord) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  onBackToWorkspace,
  onOpenSavedTrace,
}) => {
  const { user, profile, updateUserProfileDetails, resendVerificationEmail, logout } = useAuth();

  const [displayName, setDisplayName] = useState(
    profile?.displayName || user?.displayName || ''
  );
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(
    profile?.preferredLanguage || 'python'
  );
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);

  const [savedTraces, setSavedTraces] = useState<SavedTraceRecord[]>([]);
  const [isLoadingTraces, setIsLoadingTraces] = useState(false);
  const [tracesError, setTracesError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setPreferredLanguage(profile.preferredLanguage);
    }
  }, [profile]);

  useEffect(() => {
    if (!user || !user.emailVerified) {
      setSavedTraces([]);
      return;
    }
    let cancelled = false;
    setIsLoadingTraces(true);
    setTracesError(null);
    listSavedTraces(user.uid)
      .then((items) => {
        if (!cancelled) setSavedTraces(items);
      })
      .catch(() => {
        if (!cancelled) setTracesError('Could not load saved snippets.');
      })
      .finally(() => {
        if (!cancelled) setIsLoadingTraces(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, user?.emailVerified]);

  if (!user) return null;

  const initials = (displayName || user.email || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    setProfileError(null);
    if (!displayName.trim()) {
      setProfileError('Display name cannot be empty.');
      return;
    }
    setIsSavingProfile(true);
    try {
      await updateUserProfileDetails({
        displayName,
        preferredLanguage,
      });
      setSaveMessage('Profile updated.');
    } catch {
      setProfileError('Unable to update profile right now.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDeleteTrace = async (traceId: string) => {
    try {
      await deleteSavedTrace(user.uid, traceId);
      setSavedTraces((prev) => prev.filter((item) => item.id !== traceId));
    } catch {
      setTracesError('Unable to delete snippet.');
    }
  };

  const providerLabel = user.providerData.some((p) => p.providerId === 'google.com')
    ? 'Google Account'
    : 'Email & Password';

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#0B1120] text-slate-100">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-slate-800/80 px-6 py-4">
        <span className="text-base font-bold tracking-tight text-slate-100">
          AlgoVision AI
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToWorkspace}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Workspace</span>
          </button>
          <button
            type="button"
            onClick={() => {
              void logout();
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 p-6 space-y-6">
        {/* Profile Header Card */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800/90 bg-[#0F172A] p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 font-mono text-lg font-bold text-sky-300">
              {initials || 'U'}
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-100">
                {profile?.displayName || user.displayName || 'AlgoVision User'}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>{user.email}</span>
                <span aria-hidden="true">·</span>
                <span>{providerLabel}</span>
                <span aria-hidden="true">·</span>
                <span className={user.emailVerified ? 'text-emerald-400' : 'text-amber-400'}>
                  {user.emailVerified ? 'Verified' : 'Email verification pending'}
                </span>
              </div>
            </div>
          </div>

          {!user.emailVerified ? (
            <div className="flex items-center gap-3">
              {verifyFeedback ? (
                <span className="text-xs text-emerald-300">{verifyFeedback}</span>
              ) : null}
              <button
                type="button"
                onClick={async () => {
                  await resendVerificationEmail();
                  setVerifyFeedback('Verification email sent.');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-300 hover:bg-amber-500/20 cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Resend Verification</span>
              </button>
            </div>
          ) : null}
        </section>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Account Settings */}
          <section className="rounded-2xl border border-slate-800/90 bg-[#0F172A] p-6 lg:col-span-5">
            <h2 className="text-sm font-semibold text-slate-100">Account Settings</h2>
            <p className="mt-1 text-xs text-slate-400">
              Update your display name and default programming language.
            </p>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Display Name
                </label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="profile-name"
                    type="text"
                    maxLength={100}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-700/80 bg-[#0B1120] pl-9 pr-3 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-lang"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Preferred Default Language
                </label>
                <div className="relative">
                  <Code2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <select
                    id="profile-lang"
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                    className="h-10 w-full rounded-lg border border-slate-700/80 bg-[#0B1120] pl-9 pr-3 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang.id} value={lang.id}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {profileError ? (
                <p className="text-xs text-rose-400">{profileError}</p>
              ) : null}
              {saveMessage ? (
                <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{saveMessage}</span>
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60 cursor-pointer"
              >
                {isSavingProfile ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>Save Profile</span>
              </button>
            </form>
          </section>

          {/* Saved Snippets Library */}
          <section className="flex flex-col rounded-2xl border border-slate-800/90 bg-[#0F172A] p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-sky-400" />
                <h2 className="text-sm font-semibold text-slate-100">Saved Code &amp; Traces</h2>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {savedTraces.length} saved
              </span>
            </div>

            <div className="mt-4 flex-1">
              {!user.emailVerified ? (
                <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-6 text-center text-xs text-slate-400">
                  Verify your email address (or sign in with Google) to store and sync saved algorithm traces.
                </div>
              ) : tracesError ? (
                <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 text-xs text-rose-200">
                  {tracesError}
                </div>
              ) : isLoadingTraces ? (
                <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                  <span>Loading saved snippets...</span>
                </div>
              ) : savedTraces.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-8 text-center">
                  <Code2 className="mx-auto h-6 w-6 text-slate-500" />
                  <p className="mt-3 text-sm font-medium text-slate-200">No saved snippets yet</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Analyze any custom code or algorithm in the workspace and click Save to access it here anytime.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                  {savedTraces.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B1120] p-4 transition-colors hover:border-slate-700"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenSavedTrace(item)}
                        className="flex-1 text-left cursor-pointer"
                      >
                        <p className="text-sm font-semibold text-slate-100">
                          {item.algorithmName}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span className="font-mono text-sky-400">
                            {item.detectedLanguageLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{item.timeComplexity}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{item.spaceComplexity}</span>
                        </div>
                        {item.overallExplanation ? (
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
                            {item.overallExplanation}
                          </p>
                        ) : null}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void handleDeleteTrace(item.id);
                        }}
                        aria-label={`Delete ${item.algorithmName}`}
                        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
