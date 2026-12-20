import React, { useState } from 'react';
import { X, Trash2, ArrowUpRight, Copy, Check, Clock, Info } from 'lucide-react';
import { GenerationResult } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: GenerationResult[];
  onSelectResult: (result: GenerationResult) => void;
  onReusePrompt: (prompt: string) => void;
  onDeleteEntry: (id: string) => void;
  onClearHistory: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectResult,
  onReusePrompt,
  onDeleteEntry,
  onClearHistory,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Generation History
            </h3>
            <span className="text-xs text-slate-400">({history.length})</span>
          </div>

          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="text-xs text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
                title="Clear all saved history"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Local Storage Privacy Notice */}
        <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <Info className="w-3.5 h-3.5 shrink-0 text-blue-500" />
          <span>
            History is saved in your browser's local storage only. No API keys or personal identifiers are stored or shared.
          </span>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2">
              <Clock className="w-8 h-8 opacity-40" />
              <p className="text-xs">No generation history yet.</p>
              <p className="text-[11px]">Generate text in the playground to save sessions here.</p>
            </div>
          ) : (
            history.map((item) => {
              const primaryOutput = item.completions[0];
              const formattedTime = new Date(item.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 transition-colors space-y-2.5"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-mono">{formattedTime}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="capitalize">{item.settings.length}</span>
                      <span>·</span>
                      <span>temp {item.settings.temperature}</span>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2">
                    "{item.prompt}"
                  </p>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                    {primaryOutput?.continuation || 'No continuation.'}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectResult(item);
                          onClose();
                        }}
                        className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>Reopen</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onReusePrompt(item.prompt);
                          onClose();
                        }}
                        className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      >
                        Reuse Prompt
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(primaryOutput?.continuation || '', item.id)}
                        className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span className="text-emerald-500">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(item.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-1"
                      title="Delete this entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
