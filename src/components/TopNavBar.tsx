import React from 'react';
import {
  Loader2,
  Sparkles,
  ChevronDown,
  Bookmark,
  LogOut,
  LogIn,
  UserPlus,
  UserCircle2,
} from 'lucide-react';
import type { AlgorithmPresetId, LanguageSelection } from '../types/visualizer';
import { ALGORITHM_GROUPS, LANGUAGES } from '../data/presets';
import type { UserProfileRecord } from '../lib/firebase';
import type { User } from 'firebase/auth';

interface TopNavBarProps {
  language: LanguageSelection;
  preset: AlgorithmPresetId | 'custom';
  isAnalyzing: boolean;
  user: User | null;
  profile: UserProfileRecord | null;
  isGuest: boolean;
  onLanguageChange: (lang: LanguageSelection) => void;
  onPresetChange: (preset: AlgorithmPresetId) => void;
  onAnalyze: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenProfile: () => void;
  onOpenSaved: () => void;
  onLogout: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  language,
  preset,
  isAnalyzing,
  user,
  profile,
  isGuest,
  onLanguageChange,
  onPresetChange,
  onAnalyze,
  onOpenAuth,
  onOpenProfile,
  onOpenSaved,
  onLogout,
}) => {
  return (
    <header className="w-full border-b border-slate-800/90 bg-[#0B1120] px-4 py-2.5 shrink-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Brand + Core Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="mr-1 text-base font-bold tracking-tight text-slate-100 whitespace-nowrap">
            AlgoVision AI
          </span>

          <div className="relative">
            <label htmlFor="language-select" className="sr-only">
              Programming Language
            </label>
            <select
              id="language-select"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageSelection)}
              disabled={isAnalyzing}
              className="h-8 appearance-none rounded-lg border border-slate-700/80 bg-[#111827] pl-2.5 pr-7 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 focus:border-sky-500 focus:outline-none disabled:opacity-50"
            >
              <option value="auto">
                {isGuest ? 'Auto-Detect (Register)' : 'Auto-Detect'}
              </option>
              {LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>

          <div className="relative">
            <label htmlFor="preset-select" className="sr-only">
              Algorithm Preset
            </label>
            <select
              id="preset-select"
              value={preset}
              onChange={(e) => {
                if (e.target.value !== 'custom') {
                  onPresetChange(e.target.value as AlgorithmPresetId);
                }
              }}
              disabled={isAnalyzing}
              className="h-8 max-w-[230px] appearance-none rounded-lg border border-slate-700/80 bg-[#111827] pl-2.5 pr-7 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 focus:border-sky-500 focus:outline-none disabled:opacity-50"
            >
              {preset === 'custom' ? (
                <option value="custom">Custom Code</option>
              ) : null}
              {ALGORITHM_GROUPS.map((group) => (
                <optgroup key={group.categoryLabel} label={group.categoryLabel}>
                  {group.items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={onAnalyze}
            disabled={isAnalyzing}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-65 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Analyze &amp; Visualize</span>
              </>
            )}
          </button>
        </div>

        {/* Account Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <>
              <button
                type="button"
                onClick={onOpenProfile}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#111827] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-500/50 hover:text-white whitespace-nowrap cursor-pointer"
              >
                <UserCircle2 className="h-3.5 w-3.5 text-sky-400" />
                <span className="max-w-[110px] truncate">
                  {profile?.displayName || user.displayName || 'Profile'}
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenSaved}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#111827] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white whitespace-nowrap cursor-pointer"
              >
                <Bookmark className="h-3.5 w-3.5 text-sky-400" />
                <span>Saved</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                title="Sign Out"
                aria-label="Sign Out"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0F172A] px-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white whitespace-nowrap cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <>
              {isGuest ? (
                <span className="hidden text-xs text-slate-400 sm:inline">Guest</span>
              ) : null}
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#111827] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white whitespace-nowrap cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5 text-sky-400" />
                <span>Login</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 text-xs font-medium text-sky-300 transition-colors hover:bg-sky-500/20 whitespace-nowrap cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Register</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
