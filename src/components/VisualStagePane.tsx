import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUp,
  BarChart3,
  Check,
  GitBranch,
  LayoutGrid,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  CornerDownLeft,
  Wrench,
  X,
} from 'lucide-react';
import type { ArrayState, ExecutionStep, GraphState, LineDiagnostic } from '../types/visualizer';

interface VisualStagePaneProps {
  steps: ExecutionStep[];
  currentStepIndex: number;
  isAnalyzing: boolean;
  isPlaying: boolean;
  canStepBack: boolean;
  canStepForward: boolean;
  speed: number;
  isGuest: boolean;
  error: string | null;
  errorSolution?: string | null;
  errors: LineDiagnostic[];
  awaitingInput: boolean;
  inputPrompt: string;
  inputVariable: string;
  inputLineNumber: number | null;
  onDismissError: () => void;
  onSelectErrorLine: (lineNumber: number) => void;
  onApplyLineFix: (lineNumber: number, fixedLine: string) => void;
  onSubmitInteractiveInput: (value: string) => void;
  onScrubStep: (index: number) => void;
  onAnalyze: () => void;
  onTogglePlay: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
}

type ArrayViewMode = 'bars' | 'boxes';

function getPointerStyle(name: string): string {
  const key = name.toLowerCase();
  if (key === 'i' || key === 'left' || key === 'low' || key === 'start') {
    return 'border-sky-500/60 bg-sky-500/15 text-sky-300';
  }
  if (key === 'j' || key === 'right' || key === 'high' || key === 'end') {
    return 'border-violet-500/60 bg-violet-500/15 text-violet-300';
  }
  if (key === 'mid' || key === 'k' || key === 'pivot') {
    return 'border-amber-500/60 bg-amber-500/15 text-amber-300';
  }
  return 'border-teal-500/60 bg-teal-500/15 text-teal-300';
}

function getIndexState(
  arr: ArrayState,
  index: number
): 'swapped' | 'active' | 'sorted' | 'default' {
  if (arr.swappedIndices.includes(index)) return 'swapped';
  if (arr.activeIndices.includes(index)) return 'active';
  if (arr.sortedIndices?.includes(index)) return 'sorted';
  return 'default';
}

const GraphDiagram: React.FC<{ graph: GraphState }> = ({ graph }) => {
  const layout = useMemo(() => {
    const nodes = graph.nodes;
    const edges = graph.edges;

    const hasExplicitLevels = nodes.some((n) => (n.level ?? 0) > 0);
    const levelMap = new Map<string, number>();

    if (hasExplicitLevels) {
      nodes.forEach((n) => levelMap.set(n.id, n.level ?? 0));
    } else {
      const incoming = new Map<string, number>();
      nodes.forEach((n) => incoming.set(n.id, 0));
      edges.forEach((e) => incoming.set(e.to, (incoming.get(e.to) ?? 0) + 1));

      const roots = nodes.filter((n) => (incoming.get(n.id) ?? 0) === 0);
      const queue: Array<{ id: string; lvl: number }> = (
        roots.length > 0 ? roots : nodes.slice(0, 1)
      ).map((r) => ({ id: r.id, lvl: 0 }));

      while (queue.length > 0) {
        const current = queue.shift()!;
        if (levelMap.has(current.id)) continue;
        levelMap.set(current.id, current.lvl);
        edges
          .filter((e) => e.from === current.id)
          .forEach((e) => {
            if (!levelMap.has(e.to)) {
              queue.push({ id: e.to, lvl: current.lvl + 1 });
            }
          });
      }
      nodes.forEach((n) => {
        if (!levelMap.has(n.id)) levelMap.set(n.id, 0);
      });
    }

    const byLevel = new Map<number, typeof nodes>();
    nodes.forEach((n) => {
      const lvl = levelMap.get(n.id) ?? 0;
      const list = byLevel.get(lvl) ?? [];
      list.push(n);
      byLevel.set(lvl, list);
    });

    const sortedLevels = Array.from(byLevel.keys()).sort((a, b) => a - b);
    const maxNodesInLayer = Math.max(
      1,
      ...sortedLevels.map((l) => (byLevel.get(l) ?? []).length)
    );

    const width = Math.max(460, maxNodesInLayer * 110);
    const rowHeight = 84;
    const topPad = 42;
    const height = Math.max(200, topPad * 2 + Math.max(0, sortedLevels.length - 1) * rowHeight);

    const positions = new Map<string, { x: number; y: number }>();
    sortedLevels.forEach((lvl, rowIdx) => {
      const rowNodes = byLevel.get(lvl) ?? [];
      const spacing = width / (rowNodes.length + 1);
      rowNodes.forEach((node, colIdx) => {
        positions.set(node.id, {
          x: spacing * (colIdx + 1),
          y: topPad + rowIdx * rowHeight,
        });
      });
    });

    return { width, height, positions };
  }, [graph]);

  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#090E1A] p-4">
      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-300">
        <GitBranch className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
        <span>{graph.title || 'Node / Call Tree View'}</span>
      </div>
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="mx-auto h-auto max-h-64 w-full min-w-[360px]"
          role="img"
          aria-label={graph.title || 'Execution tree and graph visualization'}
        >
          <defs>
            <marker
              id="algo-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
            </marker>
          </defs>

          {graph.edges.map((edge, idx) => {
            const from = layout.positions.get(edge.from);
            const to = layout.positions.get(edge.to);
            if (!from || !to) return null;
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const dist = Math.hypot(dx, dy) || 1;
            const offset = 21;
            const x1 = from.x + (dx / dist) * offset;
            const y1 = from.y + (dy / dist) * offset;
            const x2 = to.x - (dx / dist) * offset;
            const y2 = to.y - (dy / dist) * offset;

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#475569"
                  strokeWidth="1.5"
                  markerEnd="url(#algo-arrow)"
                />
                {edge.label ? (
                  <text
                    x={(x1 + x2) / 2}
                    y={(y1 + y2) / 2 - 6}
                    textAnchor="middle"
                    className="fill-slate-400 font-mono text-[10px]"
                  >
                    {edge.label}
                  </text>
                ) : null}
              </g>
            );
          })}

          {graph.nodes.map((node) => {
            const pos = layout.positions.get(node.id);
            if (!pos) return null;
            const state = node.state ?? 'default';
            const fill =
              state === 'swapped'
                ? 'rgba(16, 185, 129, 0.22)'
                : state === 'active'
                ? 'rgba(245, 158, 11, 0.22)'
                : state === 'sorted'
                ? 'rgba(6, 182, 212, 0.22)'
                : 'rgba(30, 41, 59, 0.9)';
            const stroke =
              state === 'swapped'
                ? '#34D399'
                : state === 'active'
                ? '#FBBF24'
                : state === 'sorted'
                ? '#22D3EE'
                : '#475569';

            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                className="transition-transform duration-200"
              >
                <rect
                  x={-40}
                  y={-18}
                  width={80}
                  height={36}
                  rx={8}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="1.5"
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-slate-100 font-mono text-[11px] font-medium"
                >
                  {node.label.length > 11 ? `${node.label.slice(0, 10)}…` : node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export const VisualStagePane: React.FC<VisualStagePaneProps> = ({
  steps,
  currentStepIndex,
  isAnalyzing,
  isPlaying,
  canStepBack,
  canStepForward,
  speed,
  isGuest,
  error,
  errorSolution,
  errors,
  awaitingInput,
  inputPrompt,
  inputVariable,
  inputLineNumber,
  onDismissError,
  onSelectErrorLine,
  onApplyLineFix,
  onSubmitInteractiveInput,
  onScrubStep,
  onAnalyze,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onReset,
  onSpeedChange,
}) => {
  const [viewMode, setViewMode] = useState<ArrayViewMode>('bars');
  const [draftInput, setDraftInput] = useState<string>('');

  const currentStep = steps[currentStepIndex] ?? null;
  const totalSteps = steps.length;
  const hasTrace = totalSteps > 0;
  const isWaitingAtCurrentStep =
    awaitingInput && hasTrace && currentStepIndex === totalSteps - 1;

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = draftInput.trim();
    if (!val || isAnalyzing) return;
    setDraftInput('');
    onSubmitInteractiveInput(val);
  };

  const hasNumericArray = useMemo(() => {
    if (!currentStep) return true;
    return currentStep.arrays.some(
      (arr) => arr.values.length > 0 && arr.values.every((v) => typeof v === 'number')
    );
  }, [currentStep]);

  const effectiveViewMode: ArrayViewMode = hasNumericArray ? viewMode : 'boxes';
  const hasErrors = Boolean(error) || errors.length > 0;

  return (
    <section
      aria-label="Visual Execution Stage"
      className="flex h-full min-h-[420px] w-full flex-col border-b border-slate-800/80 bg-[#0B1120] lg:w-[43%] lg:border-b-0 lg:border-r"
    >
      {/* Top Stage Header + Mode Switch */}
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0F172A]/70 px-4 py-2 shrink-0">
        <div className="flex items-center gap-3 text-xs">
          <span className="font-semibold text-slate-200">Visual Stage</span>
          {currentStep && !isAnalyzing && !hasErrors ? (
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              Step {currentStepIndex + 1} of {totalSteps} · Line {currentStep.lineNumber}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1 rounded-md border border-slate-800 bg-[#0B1120] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('bars')}
            disabled={!hasNumericArray}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              effectiveViewMode === 'bars'
                ? 'bg-slate-800 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="h-3 w-3" aria-hidden="true" />
            <span>Bars</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('boxes')}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
              effectiveViewMode === 'boxes'
                ? 'bg-slate-800 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="h-3 w-3" aria-hidden="true" />
            <span>Boxes</span>
          </button>
        </div>
      </div>

      {/* Main Stage Body */}
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
        {/* Per-Line Error & Solution Cards */}
        {hasErrors && !isAnalyzing ? (
          <div role="alert" className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-950/35 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                <span className="text-xs font-semibold text-rose-200">
                  {errors.length > 0
                    ? `${errors.length} ${errors.length === 1 ? 'Error' : 'Errors'} Found — Fix Line by Line`
                    : 'Unable to Complete Analysis'}
                </span>
              </div>
              <button
                type="button"
                onClick={onDismissError}
                aria-label="Dismiss errors"
                className="rounded p-1 text-rose-300 transition-colors hover:bg-rose-900/50 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {errors.length > 0 ? (
              <div className="space-y-3">
                {errors.map((item, idx) => (
                  <div
                    key={`${item.lineNumber}-${idx}`}
                    className="rounded-xl border border-slate-800 bg-[#0F172A]/90 p-3.5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectErrorLine(item.lineNumber)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                      >
                        <span>Line {item.lineNumber}</span>
                      </button>

                      {!isGuest && item.fixedLine.trim() ? (
                        <button
                          type="button"
                          onClick={() => onApplyLineFix(item.lineNumber, item.fixedLine)}
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25 cursor-pointer"
                        >
                          <Wrench className="h-3 w-3" aria-hidden="true" />
                          <span>Apply Fix to Line {item.lineNumber}</span>
                        </button>
                      ) : null}
                    </div>

                    {item.codeSnippet ? (
                      <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#090E1A] px-3 py-1.5 font-mono text-xs text-rose-200">
                        {item.codeSnippet}
                      </pre>
                    ) : null}

                    <div className="rounded-lg border border-rose-500/25 bg-rose-950/20 px-3 py-2 text-xs">
                      <p className="text-[11px] font-semibold text-rose-300">
                        Error on Line {item.lineNumber}
                      </p>
                      <p className="mt-0.5 leading-relaxed text-slate-200">{item.reason}</p>
                    </div>

                    <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 px-3 py-2 text-xs">
                      <p className="text-[11px] font-semibold text-emerald-300">
                        Solution for Line {item.lineNumber}
                      </p>
                      <p className="mt-0.5 leading-relaxed text-slate-200">{item.solution}</p>
                      {item.fixedLine.trim() ? (
                        <div className="mt-2 flex items-center gap-2 rounded border border-emerald-500/30 bg-[#090E1A] px-2.5 py-1.5 font-mono text-[11px] text-emerald-300">
                          <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <code className="overflow-x-auto whitespace-pre">{item.fixedLine}</code>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-800 bg-[#0F172A]/90 p-4 space-y-2.5 text-xs">
                <p className="leading-relaxed text-rose-100">{error}</p>
                {errorSolution ? (
                  <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 px-3 py-2">
                    <p className="text-[11px] font-semibold text-emerald-300">Next Step</p>
                    <p className="mt-0.5 leading-relaxed text-slate-200">{errorSolution}</p>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        ) : isAnalyzing ? (
          <div className="flex flex-1 flex-col justify-between gap-6 animate-pulse">
            <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-4 space-y-2.5">
              <div className="h-3.5 w-28 rounded bg-slate-800" />
              <div className="h-5 w-4/5 rounded bg-slate-800" />
            </div>

            <div className="flex flex-1 flex-col justify-center gap-4 rounded-xl border border-slate-800 bg-[#090E1A] p-6">
              <div className="h-3.5 w-24 rounded bg-slate-800" />
              <div className="flex items-end justify-center gap-4 h-44 pt-4">
                {[55, 85, 40, 95, 65, 50].map((h, i) => (
                  <div
                    key={i}
                    style={{ height: `${h}%` }}
                    className="w-12 rounded-t-md bg-slate-800/80"
                  />
                ))}
              </div>
            </div>
          </div>
        ) : currentStep ? (
          <>
            {/* Plain-English Step Explainer Banner */}
            <div className="rounded-xl border border-slate-800/90 bg-[#0F172A]/90 px-4 py-3">
              <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-400">
                <span>Step Explanation</span>
                <span className="font-mono text-sky-400 tabular-nums">
                  Line {currentStep.lineNumber}
                </span>
              </div>
              <p className="text-sm font-medium leading-relaxed text-slate-100">
                {currentStep.explanation}
              </p>
            </div>

            {/* Interactive Sequential Input Prompt */}
            {awaitingInput ? (
              isWaitingAtCurrentStep ? (
                <form
                  onSubmit={handlePromptSubmit}
                  className="rounded-xl border border-amber-500/45 bg-amber-950/25 p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-amber-300">
                      Waiting for Your Input{inputVariable ? ` (${inputVariable})` : ''}
                    </span>
                    {inputLineNumber ? (
                      <span className="font-mono text-[11px] text-amber-200/80 tabular-nums">
                        Line {inputLineNumber}
                      </span>
                    ) : null}
                  </div>
                  <p className="font-mono text-xs text-slate-100 bg-[#090E1A] rounded-lg border border-slate-800 px-3 py-2">
                    {inputPrompt || 'Enter input value'}
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      autoFocus
                      value={draftInput}
                      onChange={(e) => setDraftInput(e.target.value)}
                      placeholder={
                        inputVariable
                          ? `Enter value for ${inputVariable}...`
                          : 'Type value and press Enter...'
                      }
                      className="flex-1 rounded-lg border border-slate-700 bg-[#090E1A] px-3 py-2 font-mono text-xs text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!draftInput.trim() || isAnalyzing}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-300 disabled:opacity-45 cursor-pointer shrink-0"
                    >
                      <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Submit &amp; Continue</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-950/20 px-3.5 py-2 text-xs text-amber-200">
                  <span>Execution paused at Step {totalSteps} waiting for input.</span>
                  <button
                    type="button"
                    onClick={() => onScrubStep(totalSteps - 1)}
                    className="font-semibold text-amber-300 underline hover:text-amber-100 cursor-pointer shrink-0"
                  >
                    Go to Input
                  </button>
                </div>
              )
            ) : null}

            {/* Compact Color Legend */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm border border-amber-400 bg-amber-500/30" />
                <span>Comparing</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm border border-emerald-400 bg-emerald-500/35" />
                <span>Swapped / Modified</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm border border-cyan-400 bg-cyan-500/30" />
                <span>Sorted / Found</span>
              </div>
            </div>

            {/* Dynamic Data Structure Renderer */}
            <div className="flex flex-1 flex-col justify-center gap-4">
              {currentStep.arrays.map((arr, arrIdx) => {
                const numericValues = arr.values.map((v) =>
                  typeof v === 'number' ? v : Number(v)
                );
                const allNumeric =
                  arr.values.length > 0 && numericValues.every((n) => Number.isFinite(n));
                const maxVal = allNumeric
                  ? Math.max(1, ...numericValues.map((n) => Math.abs(n)))
                  : 1;
                const useBars = effectiveViewMode === 'bars' && allNumeric;

                return (
                  <div
                    key={`${arr.name}-${arrIdx}`}
                    className="rounded-xl border border-slate-800/90 bg-[#090E1A] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-slate-200">
                        {arr.name}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        length: {arr.values.length}
                      </span>
                    </div>

                    {arr.values.length === 0 ? (
                      <div className="py-6 text-center font-mono text-xs text-slate-500">
                        [ empty ]
                      </div>
                    ) : (
                      <div className="overflow-x-auto pb-1">
                        <div className="mx-auto flex min-w-max items-end justify-center gap-2.5 pt-2">
                          {arr.values.map((val, idx) => {
                            const state = getIndexState(arr, idx);
                            const cellColors =
                              state === 'swapped'
                                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100 shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                                : state === 'active'
                                ? 'border-amber-400 bg-amber-500/20 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.18)]'
                                : state === 'sorted'
                                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                                : 'border-slate-700/90 bg-slate-800/75 text-slate-100';

                            const matchingPointers = arr.pointers.filter(
                              (p) => p.index === idx
                            );

                            const barRatio = allNumeric
                              ? Math.max(0.18, Math.abs(Number(val)) / maxVal)
                              : 0.5;
                            const barHeightPx = Math.round(barRatio * 144);

                            return (
                              <div
                                key={idx}
                                className="flex flex-col items-center min-w-[48px]"
                              >
                                {useBars ? (
                                  <div className="flex h-[156px] items-end justify-center">
                                    <div
                                      style={{ height: `${barHeightPx}px` }}
                                      className={`flex w-12 items-end justify-center rounded-t-lg border pb-2 font-mono text-xs font-semibold tabular-nums transition-all duration-200 ease-out ${cellColors}`}
                                    >
                                      {String(val)}
                                    </div>
                                  </div>
                                ) : (
                                  <div
                                    className={`flex h-12 min-w-[48px] items-center justify-center rounded-lg border px-2.5 font-mono text-sm font-semibold tabular-nums transition-all duration-200 ease-out ${cellColors}`}
                                  >
                                    {String(val)}
                                  </div>
                                )}

                                <span className="mt-1.5 font-mono text-[11px] text-slate-500 tabular-nums">
                                  {idx}
                                </span>

                                <div className="mt-1.5 flex min-h-[24px] flex-col items-center gap-1">
                                  {matchingPointers.map((ptr, pIdx) => (
                                    <span
                                      key={`${ptr.name}-${pIdx}`}
                                      className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none transition-all duration-200 ${getPointerStyle(
                                        ptr.name
                                      )}`}
                                    >
                                      <ArrowUp className="h-2.5 w-2.5" aria-hidden="true" />
                                      <span>{ptr.name}</span>
                                    </span>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {currentStep.graph && currentStep.graph.nodes.length > 0 ? (
                <GraphDiagram graph={currentStep.graph} />
              ) : null}

              {currentStep.arrays.length === 0 &&
              (!currentStep.graph || currentStep.graph.nodes.length === 0) ? (
                <div className="rounded-xl border border-slate-800/80 bg-[#090E1A] p-8 text-center text-xs text-slate-400">
                  Scalar computation step — inspect variables and call stack frames on the right.
                </div>
              ) : null}
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-slate-800/80 bg-[#090E1A] p-8 text-center">
            <p className="text-sm font-medium text-slate-200">Ready to trace</p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-400">
              Click Analyze &amp; Visualize to trace execution step-by-step with your code and optional program input.
            </p>
            <button
              type="button"
              onClick={onAnalyze}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Analyze &amp; Visualize</span>
            </button>
          </div>
        )}
      </div>

      {/* Unified Playback & Timeline Footer */}
      <div className="border-t border-slate-800/80 bg-[#0F172A]/85 px-4 py-2.5 space-y-2 shrink-0">
        <div className="flex items-center gap-3">
          <label
            htmlFor="timeline-scrubber"
            className="font-mono text-xs font-medium text-slate-300 tabular-nums whitespace-nowrap"
          >
            {totalSteps > 0 ? `Step ${currentStepIndex + 1} / ${totalSteps}` : 'Step 0 / 0'}
          </label>
          <input
            id="timeline-scrubber"
            type="range"
            min={0}
            max={Math.max(0, totalSteps - 1)}
            value={totalSteps > 0 ? currentStepIndex : 0}
            disabled={totalSteps <= 1 || isAnalyzing}
            onChange={(e) => onScrubStep(Number(e.target.value))}
            aria-label="Execution timeline scrubber"
            className="algo-slider flex-1 disabled:opacity-40"
          />
          <span className="font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
            {totalSteps > 0
              ? `${Math.round(((currentStepIndex + 1) / totalSteps) * 100)}%`
              : '0%'}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-0.5">
            <button
              type="button"
              onClick={onReset}
              disabled={!hasTrace || isAnalyzing}
              title="Reset to Step 1"
              aria-label="Reset to Step 1"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onStepBack}
              disabled={!hasTrace || !canStepBack || isAnalyzing}
              title="Step Backward (Left Arrow)"
              aria-label="Step Backward"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              disabled={!hasTrace || isAnalyzing}
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="inline-flex h-7 items-center gap-1 rounded-md bg-slate-800 px-2.5 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-35 whitespace-nowrap cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-sky-400" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-sky-400" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onStepForward}
              disabled={!hasTrace || !canStepForward || isAnalyzing}
              title="Step Forward (Right Arrow)"
              aria-label="Step Forward"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B1120] px-2.5 py-1">
            <label
              htmlFor="speed-slider"
              className="text-[11px] font-medium text-slate-400 whitespace-nowrap"
            >
              Speed
            </label>
            <input
              id="speed-slider"
              type="range"
              min={0.5}
              max={2.5}
              step={0.25}
              value={speed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="algo-slider w-20"
            />
            <span className="w-8 text-right font-mono text-[11px] font-medium text-sky-400 tabular-nums">
              {speed.toFixed(2).replace(/\.00$/, '.0')}x
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
