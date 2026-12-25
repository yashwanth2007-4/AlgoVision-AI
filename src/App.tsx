import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type {
  AlgorithmPresetId,
  Language,
  LanguageSelection,
  LineDiagnostic,
  TraceResult,
} from './types/visualizer';
import { CODE_TEMPLATES, DEFAULT_BUBBLE_SORT_TRACE } from './data/presets';
import { TopNavBar } from './components/TopNavBar';
import { CodeEditorPane } from './components/CodeEditorPane';
import { VisualStagePane } from './components/VisualStagePane';
import { MemoryStackPane } from './components/MemoryStackPane';
import { AuthPage, type AuthMode } from './components/AuthPage';
import { ProfilePage } from './components/ProfilePage';
import { SavedTracesModal } from './components/SavedTracesModal';
import { useAuth } from './context/AuthContext';
import {
  deleteSavedTrace,
  listSavedTraces,
  saveTraceToLibrary,
  type SavedTraceRecord,
} from './lib/firebase';

export default function App() {
  const { user, profile, authReady, logout, resendVerificationEmail } = useAuth();

  const [hasChosenGuest, setHasChosenGuest] = useState<boolean>(false);
  const [authView, setAuthView] = useState<AuthMode | null>(null);
  const [showProfile, setShowProfile] = useState<boolean>(false);

  const [language, setLanguage] = useState<LanguageSelection>('python');
  const [preset, setPreset] = useState<AlgorithmPresetId | 'custom'>('bubble-sort');
  const [code, setCode] = useState<string>(CODE_TEMPLATES.python['bubble-sort']);
  const [customInput, setCustomInput] = useState<string>('');
  const [collectedInputs, setCollectedInputs] = useState<string[]>([]);

  const [trace, setTrace] = useState<TraceResult | null>(DEFAULT_BUBBLE_SORT_TRACE);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [errorSolution, setErrorSolution] = useState<string | null>(null);
  const [errors, setErrors] = useState<LineDiagnostic[]>([]);
  const [focusLineRequest, setFocusLineRequest] = useState<{ line: number; seq: number } | null>(null);

  const [isSavedOpen, setIsSavedOpen] = useState<boolean>(false);
  const [savedTraces, setSavedTraces] = useState<SavedTraceRecord[]>([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState<boolean>(false);
  const [savedError, setSavedError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [verificationSentMsg, setVerificationSentMsg] = useState<string | null>(null);

  const isGuest = !user && hasChosenGuest;
  const steps = trace?.steps ?? [];
  const currentStep = steps[currentStepIndex] ?? null;
  const isWaitingForInput = Boolean(
    trace?.awaitingInput && steps.length > 0 && currentStepIndex === steps.length - 1
  );

  const handleLanguageChange = (nextLang: LanguageSelection) => {
    if (nextLang === 'auto' && isGuest) {
      setIsPlaying(false);
      setAuthView('register');
      return;
    }

    setIsPlaying(false);
    setLanguage(nextLang);
    setCollectedInputs([]);
    setError(null);
    setErrorSolution(null);
    setErrors([]);
    setJustSaved(false);

    if (nextLang === 'auto') {
      setPreset('custom');
      return;
    }

    const activePreset: AlgorithmPresetId = preset === 'custom' ? 'bubble-sort' : preset;
    if (preset === 'custom') setPreset(activePreset);
    const nextCode = CODE_TEMPLATES[nextLang][activePreset];
    setCode(nextCode);

    if (nextLang === 'python' && activePreset === 'bubble-sort' && !customInput.trim()) {
      setTrace(DEFAULT_BUBBLE_SORT_TRACE);
      setCurrentStepIndex(3);
      setIsDirty(false);
    } else {
      setTrace(null);
      setCurrentStepIndex(0);
      setIsDirty(false);
    }
  };

  const handlePresetChange = (nextPreset: AlgorithmPresetId) => {
    setIsPlaying(false);
    setPreset(nextPreset);
    setCollectedInputs([]);
    setError(null);
    setErrorSolution(null);
    setErrors([]);
    setJustSaved(false);

    const targetLang: Language = language === 'auto' ? 'python' : language;
    if (language === 'auto') {
      setLanguage('python');
    }

    const nextCode = CODE_TEMPLATES[targetLang][nextPreset];
    setCode(nextCode);

    if (targetLang === 'python' && nextPreset === 'bubble-sort' && !customInput.trim()) {
      setTrace(DEFAULT_BUBBLE_SORT_TRACE);
      setCurrentStepIndex(3);
      setIsDirty(false);
    } else {
      setTrace(null);
      setCurrentStepIndex(0);
      setIsDirty(false);
    }
  };

  const handleEnableAutoPaste = () => {
    if (isGuest) {
      setIsPlaying(false);
      setAuthView('register');
      return;
    }
    setIsPlaying(false);
    setLanguage('auto');
    setPreset('custom');
    setCode('');
    setCollectedInputs([]);
    setTrace(null);
    setCurrentStepIndex(0);
    setIsDirty(false);
    setError(null);
    setErrorSolution(null);
    setErrors([]);
    setJustSaved(false);
  };

  const handleCodeChange = (nextCode: string) => {
    if (isGuest) return;
    setCode(nextCode);
    setCollectedInputs([]);
    setIsDirty(true);
    setJustSaved(false);
    if (error || errors.length > 0) {
      setError(null);
      setErrorSolution(null);
      setErrors([]);
    }
  };

  const handleCustomInputChange = (nextInput: string) => {
    if (isGuest) return;
    setCustomInput(nextInput);
    setCollectedInputs([]);
    setIsDirty(true);
    setJustSaved(false);
    if (error || errors.length > 0) {
      setError(null);
      setErrorSolution(null);
      setErrors([]);
    }
  };

  const handleSelectErrorLine = (lineNumber: number) => {
    setFocusLineRequest({ line: lineNumber, seq: Date.now() });
  };

  const handleApplyLineFix = (lineNumber: number, fixedLine: string) => {
    if (isGuest) return;
    const lines = code.split('\n');
    const idx = lineNumber - 1;
    if (idx < 0 || idx >= lines.length) return;

    const originalIndent = lines[idx].match(/^\s*/)?.[0] ?? '';
    const hasLeadingIndent = /^\s+/.test(fixedLine);
    lines[idx] = hasLeadingIndent ? fixedLine : `${originalIndent}${fixedLine.trimStart()}`;

    setCode(lines.join('\n'));
    setCollectedInputs([]);
    setIsDirty(true);
    setJustSaved(false);
    setFocusLineRequest({ line: lineNumber, seq: Date.now() });

    const remaining = errors.filter((item) => item.lineNumber !== lineNumber);
    setErrors(remaining);
    if (remaining.length === 0) {
      setError(null);
      setErrorSolution(null);
    }
  };

  const runAnalysis = useCallback(
    async (inputsToSend: string[], resumeFromStep: number) => {
      if (!code.trim()) {
        setError('Paste or enter any code first, then click Analyze & Visualize.');
        setErrorSolution('Write an algorithm or choose a preset from the dropdown menu.');
        setErrors([]);
        return;
      }

      setIsPlaying(false);
      setIsAnalyzing(true);
      setError(null);
      setErrorSolution(null);
      setErrors([]);
      setJustSaved(false);

      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code,
            language,
            inputs: inputsToSend,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          const msg = data?.error || 'Failed to analyze the algorithm.';
          const sol =
            typeof data?.errorSolution === 'string' && data.errorSolution.trim()
              ? data.errorSolution
              : null;
          const list = Array.isArray(data?.errors) ? (data.errors as LineDiagnostic[]) : [];
          setError(msg);
          setErrorSolution(sol);
          setErrors(list);
          if (list.length > 0) {
            setFocusLineRequest({ line: list[0].lineNumber, seq: Date.now() });
          }
          return;
        }

        const result = data as TraceResult;
        const startIdx = Math.min(
          Math.max(0, resumeFromStep),
          Math.max(0, result.steps.length - 1)
        );
        setTrace(result);
        setCurrentStepIndex(startIdx);
        setIsDirty(false);

        if (
          language === 'auto' &&
          result.detectedLanguage &&
          result.detectedLanguage !== 'other'
        ) {
          setLanguage(result.detectedLanguage);
        }

        if (result.steps.length - 1 > startIdx) {
          setIsPlaying(true);
        }
      } catch {
        setError('Network error while contacting the analysis server. Please try again.');
        setErrorSolution('Check your connection and click Analyze & Visualize again.');
        setErrors([]);
      } finally {
        setIsAnalyzing(false);
      }
    },
    [code, language]
  );

  const handleAnalyze = useCallback(async () => {
    if (isGuest && (preset === 'custom' || isDirty || language === 'auto')) {
      setAuthView('register');
      return;
    }

    const initialInputs =
      !isGuest && customInput.trim()
        ? customInput
            .trim()
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

    setCollectedInputs(initialInputs);
    await runAnalysis(initialInputs, 0);
  }, [isGuest, preset, isDirty, language, customInput, runAnalysis]);

  const handleSubmitInteractiveInput = useCallback(
    async (value: string) => {
      if (isGuest) {
        setAuthView('register');
        return;
      }
      const nextInputs = [...collectedInputs, value];
      setCollectedInputs(nextInputs);
      const resumeStep = Math.max(0, (trace?.steps.length ?? 1) - 1);
      await runAnalysis(nextInputs, resumeStep);
    },
    [isGuest, collectedInputs, trace?.steps.length, runAnalysis]
  );

  const handleTogglePlay = useCallback(() => {
    if (!trace || trace.steps.length === 0) return;
    setIsPlaying((prev) => {
      if (!prev && currentStepIndex >= trace.steps.length - 1) {
        setCurrentStepIndex(0);
      }
      return !prev;
    });
  }, [trace, currentStepIndex]);

  const handleStepBack = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((idx) => Math.max(0, idx - 1));
  }, []);

  const handleStepForward = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((idx) => Math.min(steps.length - 1, idx + 1));
  }, [steps.length]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  }, []);

  const handleScrubStep = useCallback(
    (index: number) => {
      setIsPlaying(false);
      setCurrentStepIndex(Math.min(Math.max(0, index), Math.max(0, steps.length - 1)));
    },
    [steps.length]
  );

  const handleOpenSaved = async () => {
    if (!user) {
      setAuthView('login');
      return;
    }
    setIsSavedOpen(true);
    setSavedError(null);
    if (!user.emailVerified) {
      setSavedTraces([]);
      setSavedError(
        'Please verify your email address (or sign in with Google) to access cloud-saved traces.'
      );
      return;
    }
    setIsLoadingSaved(true);
    try {
      const items = await listSavedTraces(user.uid);
      setSavedTraces(items);
    } catch {
      setSavedError('Could not load your saved traces. Please try again.');
    } finally {
      setIsLoadingSaved(false);
    }
  };

  const handleSaveTrace = async () => {
    if (!user) {
      setAuthView('login');
      return;
    }
    if (!trace) return;
    if (!user.emailVerified) {
      setError(
        'Verify your email address (or sign in with Google) to save snippets to your library.'
      );
      return;
    }
    setIsSaving(true);
    try {
      await saveTraceToLibrary({
        uid: user.uid,
        title: trace.algorithmName,
        language:
          trace.detectedLanguage && trace.detectedLanguage !== 'other'
            ? trace.detectedLanguage
            : language === 'auto'
            ? 'other'
            : language,
        detectedLanguageLabel:
          trace.detectedLanguageLabel || (language === 'auto' ? 'Auto' : language),
        algorithmName: trace.algorithmName,
        code,
        timeComplexity: trace.timeComplexity,
        spaceComplexity: trace.spaceComplexity,
        overallExplanation: trace.overallExplanation || '',
      });
      setJustSaved(true);
    } catch {
      setError('Failed to save snippet to your library.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSavedTrace = async (traceId: string) => {
    if (!user) return;
    try {
      await deleteSavedTrace(user.uid, traceId);
      setSavedTraces((prev) => prev.filter((item) => item.id !== traceId));
    } catch {
      setSavedError('Unable to delete saved snippet.');
    }
  };

  const handleSelectSavedTrace = (record: SavedTraceRecord) => {
    setIsPlaying(false);
    setIsSavedOpen(false);
    setShowProfile(false);
    setPreset('custom');
    setLanguage(record.language === 'other' ? 'auto' : record.language);
    setCode(record.code);
    setCustomInput('');
    setTrace(null);
    setCurrentStepIndex(0);
    setIsDirty(false);
    setError(null);
    setErrors([]);
  };

  const handleLogout = async () => {
    setIsPlaying(false);
    setShowProfile(false);
    setHasChosenGuest(false);
    setAuthView('login');
    await logout();
  };

  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;
    if (currentStepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }

    const delayMs = Math.max(220, Math.round(950 / speed));
    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStepIndex, steps.length, speed]);

  useEffect(() => {
    if (authView || showProfile || (!user && !hasChosenGuest)) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepBack();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepForward();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    authView,
    showProfile,
    user,
    hasChosenGuest,
    handleTogglePlay,
    handleStepBack,
    handleStepForward,
  ]);

  if (!authReady) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0B1120] text-slate-300">
        <div className="flex items-center gap-2.5 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
          <span>Loading AlgoVision AI...</span>
        </div>
      </div>
    );
  }

  // Initial Login / Register / Continue as Guest screen
  if ((!user && !hasChosenGuest) || authView !== null) {
    return (
      <AuthPage
        initialMode={authView ?? 'login'}
        canReturnToWorkspace={Boolean(user || hasChosenGuest)}
        onContinueAsGuest={() => {
          setHasChosenGuest(true);
          setAuthView(null);
          if (preset === 'custom' || language === 'auto') {
            setLanguage('python');
            setPreset('bubble-sort');
            setCode(CODE_TEMPLATES.python['bubble-sort']);
            setTrace(DEFAULT_BUBBLE_SORT_TRACE);
            setCurrentStepIndex(3);
            setIsDirty(false);
          }
        }}
        onAuthenticated={() => {
          setAuthView(null);
          setHasChosenGuest(false);
        }}
        onBackToWorkspace={() => setAuthView(null)}
      />
    );
  }

  // Logged-in User Profile Page
  if (showProfile && user) {
    return (
      <ProfilePage
        onBackToWorkspace={() => setShowProfile(false)}
        onOpenSavedTrace={handleSelectSavedTrace}
      />
    );
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#0B1120] text-slate-100">
      <TopNavBar
        language={language}
        preset={preset}
        isAnalyzing={isAnalyzing}
        user={user}
        profile={profile}
        isGuest={isGuest}
        onLanguageChange={handleLanguageChange}
        onPresetChange={handlePresetChange}
        onAnalyze={handleAnalyze}
        onOpenAuth={(mode) => setAuthView(mode)}
        onOpenProfile={() => setShowProfile(true)}
        onOpenSaved={handleOpenSaved}
        onLogout={() => {
          void handleLogout();
        }}
      />

      {user && !user.emailVerified ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-950/30 px-4 py-1.5 text-xs text-amber-200 shrink-0">
          <span>
            {verificationSentMsg ||
              'Verify your email address to enable cloud saving, or sign in with Google for instant sync.'}
          </span>
          <button
            type="button"
            onClick={async () => {
              await resendVerificationEmail();
              setVerificationSentMsg(
                'Verification email resent. Check your inbox and reload after confirming.'
              );
            }}
            className="font-semibold text-amber-300 underline hover:text-amber-100 cursor-pointer"
          >
            Resend verification email
          </button>
        </div>
      ) : null}

      <main className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <CodeEditorPane
          code={code}
          language={language}
          detectedLanguageLabel={trace?.detectedLanguageLabel}
          activeLineNumber={currentStep ? currentStep.lineNumber : null}
          errorLines={errors.map((e) => e.lineNumber)}
          focusLineRequest={focusLineRequest}
          algorithmName={trace?.algorithmName ?? ''}
          overallExplanation={trace?.overallExplanation}
          keyConcepts={trace?.keyConcepts}
          timeComplexity={trace?.timeComplexity ?? ''}
          spaceComplexity={trace?.spaceComplexity ?? ''}
          isAnalyzing={isAnalyzing}
          isDirty={isDirty}
          isGuest={isGuest}
          canSave={Boolean(user && trace)}
          isSaving={isSaving}
          justSaved={justSaved}
          customInput={customInput}
          onCodeChange={handleCodeChange}
          onCustomInputChange={handleCustomInputChange}
          onEnableAutoPaste={handleEnableAutoPaste}
          onRequireRegister={() => setAuthView('register')}
          onSaveTrace={() => {
            void handleSaveTrace();
          }}
        />

        <VisualStagePane
          steps={steps}
          currentStepIndex={currentStepIndex}
          isAnalyzing={isAnalyzing}
          isPlaying={isPlaying}
          canStepBack={currentStepIndex > 0}
          canStepForward={currentStepIndex < steps.length - 1}
          speed={speed}
          isGuest={isGuest}
          error={error}
          errorSolution={errorSolution}
          errors={errors}
          awaitingInput={Boolean(trace?.awaitingInput)}
          inputPrompt={trace?.inputPrompt ?? ''}
          inputVariable={trace?.inputVariable ?? ''}
          inputLineNumber={trace?.inputLineNumber ?? null}
          onDismissError={() => {
            setError(null);
            setErrorSolution(null);
            setErrors([]);
          }}
          onSelectErrorLine={handleSelectErrorLine}
          onApplyLineFix={handleApplyLineFix}
          onSubmitInteractiveInput={(val) => {
            void handleSubmitInteractiveInput(val);
          }}
          onScrubStep={handleScrubStep}
          onAnalyze={handleAnalyze}
          onTogglePlay={handleTogglePlay}
          onStepBack={handleStepBack}
          onStepForward={handleStepForward}
          onReset={handleReset}
          onSpeedChange={setSpeed}
        />

        <MemoryStackPane
          step={currentStep}
          isAnalyzing={isAnalyzing}
          isWaitingForInput={isWaitingForInput}
          inputPrompt={trace?.inputPrompt ?? ''}
          inputVariable={trace?.inputVariable ?? ''}
          onSubmitInteractiveInput={(val) => {
            void handleSubmitInteractiveInput(val);
          }}
        />
      </main>

      <SavedTracesModal
        isOpen={isSavedOpen}
        traces={savedTraces}
        isLoading={isLoadingSaved}
        error={savedError}
        onClose={() => setIsSavedOpen(false)}
        onSelectTrace={handleSelectSavedTrace}
        onDeleteTrace={(id) => {
          void handleDeleteSavedTrace(id);
        }}
      />
    </div>
  );
}
