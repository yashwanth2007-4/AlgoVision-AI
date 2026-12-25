import React from 'react';
import { Bookmark, Loader2, Trash2, X, Code2 } from 'lucide-react';
import type { SavedTraceRecord } from '../lib/firebase';

interface SavedTracesModalProps {
  isOpen: boolean;
  traces: SavedTraceRecord[];
  isLoading: boolean;
  error: string | null;
  onClose: () => void;
  onSelectTrace: (record: SavedTraceRecord) => void;
  onDeleteTrace: (traceId: string) => void;
}

export const SavedTracesModal: React.FC<SavedTracesModalProps> = ({
  isOpen,
  traces,
  isLoading,
  error,
  onClose,
  onSelectTrace,
  onDeleteTrace,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Algorithm Snippets"
    >
      <div className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Bookmark className="h-4 w-4 text-sky-400" />
            <span>Saved Study Library</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved library"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {error ? (
            <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
              {error}
            </div>
          ) : null}

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
              <span>Loading your saved traces...</span>
            </div>
          ) : traces.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-8 text-center">
              <Code2 className="mx-auto h-6 w-6 text-slate-500" />
              <p className="mt-3 text-sm font-medium text-slate-200">No saved traces yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Analyze any algorithm or unfamiliar snippet and click Save Snippet to keep it here for exam prep.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {traces.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-slate-800 bg-[#0B1120] p-4 transition-colors hover:border-slate-700"
                >
                  <button
                    type="button"
                    onClick={() => onSelectTrace(item)}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-slate-100">{item.algorithmName}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono text-sky-400">{item.detectedLanguageLabel}</span>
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
                    onClick={() => onDeleteTrace(item.id)}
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
      </div>
    </div>
  );
};
