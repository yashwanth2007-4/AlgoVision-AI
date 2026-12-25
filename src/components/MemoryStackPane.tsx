import React, { useState } from 'react';
import { CornerDownLeft, Layers, Terminal, Variable } from 'lucide-react';
import type { ExecutionStep } from '../types/visualizer';

interface MemoryStackPaneProps {
  step: ExecutionStep | null;
  isAnalyzing: boolean;
  isWaitingForInput: boolean;
  inputPrompt: string;
  inputVariable: string;
  onSubmitInteractiveInput: (value: string) => void;
}

export const MemoryStackPane: React.FC<MemoryStackPaneProps> = ({
  step,
  isAnalyzing,
  isWaitingForInput,
  inputPrompt,
  inputVariable,
  onSubmitInteractiveInput,
}) => {
  const [terminalInput, setTerminalInput] = useState<string>('');
  const variables = step?.variables ?? [];
  const callStack = step ? [...step.callStack].reverse() : [];
  const consoleOutput = step?.consoleOutput ?? '';

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = terminalInput.trim();
    if (!val || isAnalyzing) return;
    setTerminalInput('');
    onSubmitInteractiveInput(val);
  };

  return (
    <aside
      aria-label="Memory, Call Stack, and Console Output"
      className="flex h-full w-full flex-col bg-[#0B1120] lg:w-[22%]"
    >
      {/* Variables Watch Table */}
      <div className="flex min-h-[150px] flex-1 flex-col border-b border-slate-800/80 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0F172A]/70 px-3.5 py-2 shrink-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Variable className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span>Variables</span>
          </div>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
            {variables.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5">
          {isAnalyzing ? (
            <div className="space-y-2 animate-pulse p-1">
              <div className="h-6 rounded bg-slate-800/70" />
              <div className="h-6 rounded bg-slate-800/70" />
              <div className="h-6 rounded bg-slate-800/70" />
            </div>
          ) : variables.length === 0 ? (
            <p className="px-2 py-3 text-center text-xs text-slate-500">
              No local variables in scope.
            </p>
          ) : (
            <table className="w-full border-collapse text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-800/80 text-[10px] font-medium text-slate-500">
                  <th className="pb-1.5 pl-2 font-medium">Name</th>
                  <th className="pb-1.5 pr-2 text-right font-medium">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {variables.map((item, idx) => (
                  <tr
                    key={`${item.name}-${idx}`}
                    className={`transition-colors duration-150 ${
                      item.changed ? 'bg-emerald-500/12' : 'hover:bg-slate-800/35'
                    }`}
                  >
                    <td className="py-1.5 pl-2 pr-1 text-slate-200 align-top">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-medium">{item.name}</span>
                        {item.changed ? (
                          <span className="text-[10px] font-sans font-medium text-emerald-400">
                            updated
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td
                      className={`py-1.5 pl-1 pr-2 text-right tabular-nums break-all align-top ${
                        item.changed ? 'font-semibold text-emerald-300' : 'text-slate-300'
                      }`}
                    >
                      {item.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Call Stack Panel */}
      <div className="flex min-h-[130px] flex-1 flex-col border-b border-slate-800/80 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0F172A]/70 px-3.5 py-2 shrink-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Layers className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span>Call Stack</span>
          </div>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
            {callStack.length} {callStack.length === 1 ? 'frame' : 'frames'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
          {isAnalyzing ? (
            <div className="space-y-2 animate-pulse p-1">
              <div className="h-10 rounded-lg bg-slate-800/70" />
              <div className="h-10 rounded-lg bg-slate-800/70" />
            </div>
          ) : callStack.length === 0 ? (
            <p className="px-2 py-3 text-center text-xs text-slate-500">
              Stack is empty.
            </p>
          ) : (
            callStack.map((frame, idx) => {
              const isTop = idx === 0;
              const isReturning =
                frame.returnValue !== 'pending' &&
                frame.returnValue !== '—' &&
                frame.returnValue !== '';

              return (
                <div
                  key={`${frame.functionName}-${idx}`}
                  className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                    isTop
                      ? 'border-sky-500/40 bg-sky-500/10 text-slate-100'
                      : 'border-slate-800 bg-[#090E1A] text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-sky-300">
                      {frame.functionName}
                    </span>
                    {isTop ? (
                      <span className="text-[10px] font-sans font-medium text-sky-400 shrink-0">
                        active
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-slate-400" title={frame.args}>
                    args: {frame.args || 'none'}
                  </p>
                  <p
                    className={`mt-0.5 truncate ${
                      isReturning ? 'text-emerald-300 font-medium' : 'text-slate-500'
                    }`}
                    title={frame.returnValue}
                  >
                    return: {frame.returnValue}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Console Output & Interactive Terminal Input */}
      <div className="flex h-48 min-h-[170px] shrink-0 flex-col overflow-hidden bg-[#090E1A]">
        <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0F172A]/70 px-3.5 py-2 shrink-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Terminal className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Console Output</span>
          </div>
          {isWaitingForInput && !isAnalyzing ? (
            <span className="font-mono text-[10px] font-semibold text-amber-300">
              awaiting input
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col justify-between overflow-y-auto p-3 font-mono text-xs leading-relaxed">
          <div>
            {isAnalyzing ? (
              <div className="h-4 w-3/4 rounded bg-slate-800 animate-pulse" />
            ) : consoleOutput ? (
              <pre className="whitespace-pre-wrap break-words text-emerald-300">
                {consoleOutput}
              </pre>
            ) : !isWaitingForInput ? (
              <span className="text-slate-500">No output printed yet.</span>
            ) : null}
          </div>

          {isWaitingForInput && !isAnalyzing ? (
            <form onSubmit={handleTerminalSubmit} className="mt-2 space-y-1.5 border-t border-slate-800/80 pt-2">
              {!consoleOutput && inputPrompt ? (
                <p className="text-[11px] text-amber-200">{inputPrompt}</p>
              ) : null}
              <div className="flex items-center gap-1.5">
                <span className="text-amber-400 font-bold">&gt;</span>
                <input
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  placeholder={inputVariable ? `Enter ${inputVariable}...` : 'Enter value...'}
                  className="min-w-0 flex-1 rounded border border-amber-500/40 bg-[#0B1120] px-2 py-1 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!terminalInput.trim()}
                  title="Send input and continue"
                  aria-label="Send input"
                  className="inline-flex items-center justify-center rounded bg-amber-400 px-2 py-1 text-slate-950 hover:bg-amber-300 disabled:opacity-40 cursor-pointer shrink-0"
                >
                  <CornerDownLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          ) : null}
        </div>
      </div>
    </aside>
  );
};
