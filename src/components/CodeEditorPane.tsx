import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Clock,
  Database,
  Lock,
  Play,
  Wand2,
} from 'lucide-react';
import type { LanguageSelection } from '../types/visualizer';
import { LANGUAGES } from '../data/presets';
import { extractInputPrompts } from '../lib/extractInputPrompts';

interface CodeEditorPaneProps {
  code: string;
  language: LanguageSelection;
  detectedLanguageLabel?: string;
  activeLineNumber: number | null;
  errorLines: number[];
  focusLineRequest: { line: number; seq: number } | null;
  algorithmName: string;
  overallExplanation?: string;
  keyConcepts?: string[];
  timeComplexity: string;
  spaceComplexity: string;
  isAnalyzing: boolean;
  isDirty: boolean;
  isGuest: boolean;
  canSave: boolean;
  isSaving: boolean;
  justSaved: boolean;
  customInput: string;
  onCodeChange: (nextCode: string) => void;
  onCustomInputChange: (nextInput: string) => void;
  onEnableAutoPaste: () => void;
  onRequireRegister: () => void;
  onSaveTrace: () => void;
}

const LINE_HEIGHT_PX = 24;
const VERTICAL_PADDING_PX = 12;

export const CodeEditorPane: React.FC<CodeEditorPaneProps> = ({
  code,
  language,
  detectedLanguageLabel,
  activeLineNumber,
  errorLines,
  focusLineRequest,
  algorithmName,
  overallExplanation,
  keyConcepts,
  timeComplexity,
  spaceComplexity,
  isAnalyzing,
  isDirty,
  isGuest,
  canSave,
  isSaving,
  justSaved,
  customInput,
  onCodeChange,
  onCustomInputChange,
  onEnableAutoPaste,
  onRequireRegister,
  onSaveTrace,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const [showDetails, setShowDetails] = useState<boolean>(false);

  const lines = code.split('\n');
  const errorLineSet = new Set(errorLines);
  const langMeta = LANGUAGES.find((l) => l.id === language);
  const fileLabel =
    language === 'auto'
      ? detectedLanguageLabel
        ? `auto (${detectedLanguageLabel})`
        : 'auto-detect'
      : `main${langMeta?.extension ?? '.py'}`;

  const inputGuide = useMemo(() => extractInputPrompts(code), [code]);

  const inputPlaceholder = useMemo(() => {
    if (inputGuide.prompts.length > 0) {
      return inputGuide.prompts
        .map((p, idx) => `${inputGuide.prompts.length > 1 ? `Line ${idx + 1}: ` : ''}${p}`)
        .join('\n');
    }
    if (inputGuide.expectsStdin) {
      return 'Enter input values for your code (space or newline separated)...';
    }
    return 'Optional test input (e.g. 5  or  19 7 25 11 4)';
  }, [inputGuide]);

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
    if (highlightRef.current) {
      highlightRef.current.scrollTop = ta.scrollTop;
      highlightRef.current.scrollLeft = ta.scrollLeft;
    }
  };

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta || !activeLineNumber) return;

    const lineTop = VERTICAL_PADDING_PX + (activeLineNumber - 1) * LINE_HEIGHT_PX;
    const lineBottom = lineTop + LINE_HEIGHT_PX;
    const viewTop = ta.scrollTop;
    const viewBottom = viewTop + ta.clientHeight;

    if (lineTop < viewTop + 24) {
      ta.scrollTo({ top: Math.max(0, lineTop - 48), behavior: 'smooth' });
    } else if (lineBottom > viewBottom - 24) {
      ta.scrollTo({ top: lineBottom - ta.clientHeight + 48, behavior: 'smooth' });
    }
  }, [activeLineNumber]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta || !focusLineRequest) return;
    const targetLine = Math.max(1, focusLineRequest.line);
    const lineTop = VERTICAL_PADDING_PX + (targetLine - 1) * LINE_HEIGHT_PX;
    ta.scrollTo({ top: Math.max(0, lineTop - 72), behavior: 'smooth' });
    if (!isGuest) {
      ta.focus();
    }
  }, [focusLineRequest, isGuest]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isGuest) return;
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const indent = language === 'javascript' ? '  ' : '    ';
      const updated = code.slice(0, start) + indent + code.slice(end);
      onCodeChange(updated);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + indent.length;
          textareaRef.current.selectionEnd = start + indent.length;
        }
      });
    }
  };

  const handleStartAutoPaste = () => {
    if (isGuest) {
      onRequireRegister();
      return;
    }
    onEnableAutoPaste();
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const hasExplanation = Boolean(
    overallExplanation || (keyConcepts && keyConcepts.length > 0)
  );

  return (
    <section
      aria-label="Code Editor and Complexity Summary"
      className="flex h-full min-h-[420px] w-full flex-col border-b border-slate-800/80 bg-[#0B1120] lg:w-[35%] lg:border-b-0 lg:border-r"
    >
      {/* Pane Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0F172A]/70 px-4 py-2 shrink-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 min-w-0">
          <Code2 className="h-3.5 w-3.5 text-sky-400 shrink-0" aria-hidden="true" />
          <span className="truncate">Code</span>
          <span className="font-mono text-[11px] font-normal text-slate-400 truncate">
            {fileLabel}
          </span>
          {isDirty && !isGuest ? (
            <span className="text-[11px] font-medium text-amber-400">· Edited</span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleStartAutoPaste}
          title={
            isGuest
              ? 'Register to paste and analyze your own code'
              : 'Paste any unfamiliar code to auto-detect language, explain, and visualize'
          }
          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isGuest
              ? 'border-slate-700/70 bg-slate-900/60 text-slate-400 hover:border-sky-500/50 hover:text-sky-300'
              : 'border-slate-700/80 bg-[#111827] text-sky-300 hover:border-sky-500/60 hover:text-sky-200'
          }`}
        >
          {isGuest ? (
            <Lock className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Wand2 className="h-3 w-3" aria-hidden="true" />
          )}
          <span>Paste &amp; Explain</span>
        </button>
      </div>

      {/* Guest Read-Only Notice */}
      {isGuest ? (
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-900/75 px-4 py-2 text-xs text-slate-300 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
            <span className="truncate">
              Guest mode: explore presets. Register to write your own code.
            </span>
          </div>
          <button
            type="button"
            onClick={onRequireRegister}
            className="shrink-0 font-semibold text-sky-400 hover:text-sky-300 underline cursor-pointer"
          >
            Register
          </button>
        </div>
      ) : null}

      {/* Line-Numbered Editor */}
      <div className="relative flex flex-1 min-h-[200px] overflow-hidden bg-[#090E1A]">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-12 shrink-0 select-none overflow-hidden border-r border-slate-800/70 bg-[#0B1120]/90 py-3 text-right font-mono text-[12px] leading-6 text-slate-500 tabular-nums"
        >
          {lines.map((_, idx) => {
            const lineNum = idx + 1;
            const isActive = activeLineNumber === lineNum;
            const isError = errorLineSet.has(lineNum);
            return (
              <div
                key={lineNum}
                className={`relative flex h-6 items-center justify-end pr-2.5 transition-colors duration-150 ${
                  isError
                    ? 'bg-rose-500/20 text-rose-400 font-semibold'
                    : isActive
                    ? 'bg-sky-500/15 text-sky-300 font-semibold'
                    : ''
                }`}
              >
                {isError ? (
                  <AlertCircle
                    className="absolute left-1.5 h-3 w-3 text-rose-400"
                    aria-hidden="true"
                  />
                ) : isActive ? (
                  <Play
                    className="absolute left-1.5 h-2.5 w-2.5 fill-sky-400 text-sky-400"
                    aria-hidden="true"
                  />
                ) : null}
                <span>{lineNum}</span>
              </div>
            );
          })}
        </div>

        {/* Code Area + Active/Error Line Underlay */}
        <div className="relative flex-1 overflow-hidden">
          <div
            ref={highlightRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden py-3"
          >
            {lines.map((_, idx) => {
              const lineNum = idx + 1;
              const isActive = activeLineNumber === lineNum;
              const isError = errorLineSet.has(lineNum);
              return (
                <div
                  key={lineNum}
                  className={`h-6 w-full transition-colors duration-150 ${
                    isError
                      ? 'bg-rose-500/15 shadow-[inset_0_1px_0_rgba(244,63,94,0.28),inset_0_-1px_0_rgba(244,63,94,0.28)]'
                      : isActive
                      ? 'bg-sky-500/14 shadow-[inset_0_1px_0_rgba(56,189,248,0.28),inset_0_-1px_0_rgba(56,189,248,0.28)]'
                      : ''
                  }`}
                />
              );
            })}
          </div>

          <textarea
            ref={textareaRef}
            value={code}
            readOnly={isGuest}
            onChange={(e) => {
              if (!isGuest) onCodeChange(e.target.value);
            }}
            onScroll={syncScroll}
            onKeyDown={handleKeyDown}
            placeholder="Write or paste code here (Python, C, C++, Java, JavaScript)..."
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            aria-label="Algorithm source code editor"
            className={`relative z-10 h-full w-full resize-none overflow-auto bg-transparent px-3.5 py-3 font-mono text-[13px] leading-6 text-slate-100 placeholder:font-sans placeholder:text-xs placeholder:text-slate-500 caret-sky-400 focus:outline-none ${
              isGuest ? 'cursor-default text-slate-200/90' : ''
            }`}
          />
        </div>
      </div>

      {/* Custom Program Input (below Code Editor, showing SOP/prompt guidance from code) */}
      {!isGuest ? (
        <div className="border-t border-slate-800/80 bg-[#0B1120] px-4 py-2.5 shrink-0">
          <div className="mb-1 flex items-center justify-between gap-2">
            <label
              htmlFor="custom-program-input"
              className="text-[11px] font-semibold text-slate-300"
            >
              Pre-fill Input (Optional · or enter live at each prompt)
            </label>
            {customInput.trim() ? (
              <button
                type="button"
                onClick={() => onCustomInputChange('')}
                className="text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                Clear
              </button>
            ) : null}
          </div>

          {inputGuide.prompts.length > 0 ? (
            <div className="mb-1.5 rounded-md border border-sky-500/25 bg-sky-950/25 px-2.5 py-1.5 text-[11px] text-sky-200">
              <span className="font-semibold text-sky-300">Input expected: </span>
              <span className="text-slate-200">
                {inputGuide.prompts
                  .map((p, idx) =>
                    inputGuide.prompts.length > 1 ? `${idx + 1}) ${p}` : p
                  )
                  .join('  ·  ')}
              </span>
            </div>
          ) : null}

          <textarea
            id="custom-program-input"
            rows={2}
            maxLength={2000}
            value={customInput}
            onChange={(e) => onCustomInputChange(e.target.value)}
            placeholder={inputPlaceholder}
            spellCheck={false}
            className="w-full resize-none rounded-lg border border-slate-800 bg-[#090E1A] px-3 py-1.5 font-mono text-xs leading-5 text-slate-100 placeholder:font-sans placeholder:text-[11px] placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
      ) : null}

      {/* Compact Algorithm Summary Footer */}
      <div className="border-t border-slate-800/80 bg-[#0F172A]/85 px-4 py-3 shrink-0">
        {isAnalyzing ? (
          <div className="space-y-2 animate-pulse">
            <div className="h-4 w-44 rounded bg-slate-800" />
            <div className="h-4 w-32 rounded bg-slate-800/80" />
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-100" title={algorithmName}>
                  {algorithmName || 'Ready to Analyze'}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-amber-400" aria-hidden="true" />
                    <span>Time:</span>
                    <span className="font-mono font-semibold text-slate-200">
                      {timeComplexity || '—'}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Database className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                    <span>Space:</span>
                    <span className="font-mono font-semibold text-slate-200">
                      {spaceComplexity || '—'}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {hasExplanation ? (
                  <button
                    type="button"
                    onClick={() => setShowDetails((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-[#0B1120] px-2 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white cursor-pointer"
                  >
                    <span>Explain</span>
                    {showDetails ? (
                      <ChevronDown className="h-3 w-3" />
                    ) : (
                      <ChevronUp className="h-3 w-3" />
                    )}
                  </button>
                ) : null}

                {canSave ? (
                  <button
                    type="button"
                    onClick={onSaveTrace}
                    disabled={isSaving || justSaved}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-[#0B1120] px-2 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:border-sky-500/60 hover:text-sky-300 disabled:opacity-60 cursor-pointer"
                  >
                    {justSaved ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-300">Saved</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3 w-3 text-sky-400" />
                        <span>{isSaving ? 'Saving...' : 'Save'}</span>
                      </>
                    )}
                  </button>
                ) : null}
              </div>
            </div>

            {showDetails && hasExplanation ? (
              <div className="max-h-32 overflow-y-auto rounded-lg border border-slate-800/90 bg-[#0B1120] p-2.5 space-y-1.5 text-xs">
                {overallExplanation ? (
                  <p className="leading-relaxed text-slate-300">{overallExplanation}</p>
                ) : null}
                {keyConcepts && keyConcepts.length > 0 ? (
                  <ul className="space-y-0.5 border-t border-slate-800/80 pt-1.5 text-[11px] text-slate-400">
                    {keyConcepts.map((concept, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-sky-400">·</span>
                        <span>{concept}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
};
