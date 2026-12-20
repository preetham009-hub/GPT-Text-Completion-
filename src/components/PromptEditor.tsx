import React, { useRef, useEffect } from 'react';
import {
  Sparkles,
  RotateCw,
  AlertCircle,
  Copy,
  Trash2,
  CornerDownLeft,
  Sliders,
  Zap,
  Compass,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { OutputLength, CreativityLevel, OutputCount } from '../types';

interface PromptEditorProps {
  prompt: string;
  setPrompt: (value: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
  errorMessage: string | null;
  length: OutputLength;
  setLength: (len: OutputLength) => void;
  creativity: CreativityLevel;
  setCreativity: (cr: CreativityLevel) => void;
  numOutputs: OutputCount;
  setNumOutputs: (cnt: OutputCount) => void;
  onSelectStarter: (text: string) => void;
}

const STARTER_SNIPPETS = [
  { label: 'Story Opening', text: 'Once upon a time in a quiet village surrounded by misty mountains,' },
  { label: 'Tech Explanation', text: 'Artificial Intelligence can help students learn complex subjects by' },
  { label: 'Sci-Fi Premise', text: 'If astronomers discovered a glowing alien beacon beneath Europa’s ice,' },
  { label: 'Everyday Life', text: 'On a peaceful Sunday morning, brewing a warm cup of coffee feels like' },
];

export const PromptEditor: React.FC<PromptEditorProps> = ({
  prompt,
  setPrompt,
  onGenerate,
  isLoading,
  errorMessage,
  length,
  setLength,
  creativity,
  setCreativity,
  numOutputs,
  setNumOutputs,
  onSelectStarter,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea height as content grows
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(140, textareaRef.current.scrollHeight)}px`;
    }
  }, [prompt]);

  // Handle Ctrl+Enter or Cmd+Enter to generate
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isLoading && prompt.trim()) {
        onGenerate();
      }
    }
  };

  const wordCount = prompt.trim().split(/\s+/).filter(Boolean).length;
  const estimatedInputTokens = Math.max(0, Math.round(wordCount * 1.3));
  const charCount = prompt.length;
  const charLimit = 1000;
  const isNearLimit = charCount > charLimit * 0.85;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden transition-colors">
      {/* Editor Header Bar */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">
            1
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Prompt Editor
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Provide starting words or a premise for the AI to continue
            </p>
          </div>
        </div>

        {/* Quick Starters Selector */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-slate-400 hidden sm:inline">Try starting with:</span>
          {STARTER_SNIPPETS.map((snippet, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isLoading}
              onClick={() => onSelectStarter(snippet.text)}
              className="px-2.5 py-1 text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-md transition-colors"
            >
              {snippet.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Textarea Area */}
      <div className="p-6 space-y-4">
        <div className="relative">
          <textarea
            ref={textareaRef}
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder="Type a starting sentence or thought (e.g. 'Once upon a time in a forgotten forest,', 'Artificial Intelligence can help students by', 'If humans could travel through time,')..."
            className="w-full text-base sm:text-lg p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all resize-none font-sans leading-relaxed min-h-[140px]"
          />

          {/* Quick Clear Floating Button */}
          {prompt.length > 0 && !isLoading && (
            <button
              type="button"
              onClick={() => setPrompt('')}
              className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition-colors"
              title="Clear prompt text"
              aria-label="Clear prompt text"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Live Counters and Keyboard Hint */}
        <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-4">
            <span className="font-mono">
              <strong className="text-slate-700 dark:text-slate-300 font-semibold">{wordCount}</strong> {wordCount === 1 ? 'word' : 'words'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">
              <strong className="text-slate-700 dark:text-slate-300 font-semibold">~{estimatedInputTokens}</strong> tokens
            </span>
            <span aria-hidden="true">·</span>
            <span className={`font-mono ${isNearLimit ? 'text-amber-600 dark:text-amber-400 font-bold' : ''}`}>
              {charCount} / {charLimit} chars
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
            <span>Press</span>
            <kbd className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-mono font-semibold">
              Ctrl/Cmd + Enter
            </kbd>
            <span>to generate</span>
          </div>
        </div>

        {/* Error Alert if any */}
        {errorMessage && (
          <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold">Generation Error:</span>
              <p>{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Integrated Generation Settings Strip */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200 pb-2 border-b border-slate-200/60 dark:border-slate-700/60">
            <div className="flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Generation Settings</span>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">Model: gemini-3.8-flash</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {/* Setting 1: Length */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <Zap className="w-3 h-3 text-slate-400" />
                <span>Max Output Length</span>
              </label>
              <div className="grid grid-cols-3 gap-1 p-0.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                {(['short', 'medium', 'long'] as OutputLength[]).map((len) => (
                  <button
                    key={len}
                    type="button"
                    disabled={isLoading}
                    onClick={() => setLength(len)}
                    className={`py-1 text-center font-medium rounded-md transition-all capitalize text-xs ${
                      length === len
                        ? 'bg-blue-600 text-white font-semibold shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {len}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400">
                {length === 'short' ? '~64 tokens (1-2 sentences)' : length === 'medium' ? '~160 tokens (1 paragraph)' : '~320 tokens (extended)'}
              </p>
            </div>

            {/* Setting 2: Creativity (Temperature) */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <Compass className="w-3 h-3 text-slate-400" />
                <span>Creativity (Temperature)</span>
              </label>
              <div className="grid grid-cols-3 gap-1 p-0.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                {(['predictable', 'balanced', 'creative'] as CreativityLevel[]).map((cr) => (
                  <button
                    key={cr}
                    type="button"
                    disabled={isLoading}
                    onClick={() => setCreativity(cr)}
                    className={`py-1 text-center font-medium rounded-md transition-all capitalize text-xs ${
                      creativity === cr
                        ? 'bg-blue-600 text-white font-semibold shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {cr}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400">
                {creativity === 'predictable' ? 'Low randomness (0.2 temp)' : creativity === 'balanced' ? 'Balanced variety (0.7 temp)' : 'High randomness (1.1 temp)'}
              </p>
            </div>

            {/* Setting 3: Variations */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <Layers className="w-3 h-3 text-slate-400" />
                <span>Variations Count</span>
              </label>
              <div className="grid grid-cols-3 gap-1 p-0.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                {([1, 2, 3] as OutputCount[]).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    disabled={isLoading}
                    onClick={() => setNumOutputs(cnt)}
                    className={`py-1 text-center font-medium rounded-md transition-all text-xs ${
                      numOutputs === cnt
                        ? 'bg-blue-600 text-white font-semibold shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {cnt === 1 ? '1 Output' : `${cnt} Outputs`}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400">
                {numOutputs === 1 ? 'Single output' : `Generates ${numOutputs} parallel completions`}
              </p>
            </div>
          </div>
        </div>

        {/* Primary Action Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            The AI model will encode your prompt context and generate the next tokens one by one.
          </p>

          <button
            type="button"
            disabled={isLoading || !prompt.trim()}
            onClick={onGenerate}
            className="w-full sm:w-auto px-7 py-3.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-sm font-semibold transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isLoading ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin" />
                <span>Predicting Next Tokens...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Text Continuation</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
