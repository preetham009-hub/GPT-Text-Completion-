import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  RotateCw,
  Lightbulb,
  Info,
  Volume2,
  VolumeX,
  Download,
  Eye,
  FileText,
  Sparkles,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { GenerationResult, CompletionItem } from '../types';

interface OutputCardProps {
  result: GenerationResult;
  onRegenerate: () => void;
  isRegenerating?: boolean;
}

export const OutputCard: React.FC<OutputCardProps> = ({
  result,
  onRegenerate,
  isRegenerating = false,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'separated' | 'flow' | 'tokens'>('separated');
  const [activeOutputIndex, setActiveOutputIndex] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const activeCompletion: CompletionItem =
    result.completions[activeOutputIndex] || result.completions[0];

  // Stop speech synthesis if unmounting or changing completion
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [activeCompletion]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToRead = activeCompletion.continuation;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleDownload = () => {
    const content = `PROMPT:\n${result.prompt}\n\nAI CONTINUATION:\n${activeCompletion.continuation}\n\nSETTINGS:\nLength: ${result.settings.length}\nCreativity: ${result.settings.creativity} (Temp ${result.settings.temperature})\nModel: ${result.settings.model}\nTimestamp: ${result.timestamp}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `completion-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Split continuation into pseudo-tokens for Token Inspector view
  const tokens = activeCompletion.continuation
    .split(/(\s+|[.,!?;:'"()[\]{}])/)
    .filter(Boolean);

  const tokenColorList = [
    'bg-blue-100 text-blue-900 border-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800',
    'bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800',
    'bg-purple-100 text-purple-900 border-purple-200 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-800',
    'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
    'bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800',
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs transition-colors">
      {/* Top Bar: Metadata & View Controls */}
      <div className="px-6 py-4 bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="font-bold text-slate-900 dark:text-white">
              Generated Completion
            </span>
          </div>
          <span aria-hidden="true">·</span>
          <span>Length: <strong className="font-medium text-slate-800 dark:text-slate-200 capitalize">{result.settings.length}</strong></span>
          <span aria-hidden="true">·</span>
          <span>Temp: <strong className="font-medium text-slate-800 dark:text-slate-200 font-mono">{result.settings.temperature}</strong> ({result.settings.creativity})</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-slate-500">~{activeCompletion?.estimatedTokens ?? 0} tokens</span>
        </div>

        {/* View Mode Segmented Switcher & Quick Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-0.5 bg-slate-200/80 dark:bg-slate-800 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setViewMode('separated')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === 'separated'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Separated
            </button>
            <button
              type="button"
              onClick={() => setViewMode('flow')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === 'flow'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Continuous
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tokens')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === 'tokens'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Token View
            </button>
          </div>

          <button
            type="button"
            disabled={isRegenerating}
            onClick={onRegenerate}
            className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1 text-xs"
            title="Regenerate with same prompt and settings"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Regenerate</span>
          </button>
        </div>
      </div>

      {/* Multiple Variation Tabs if numOutputs > 1 */}
      {result.completions.length > 1 && (
        <div className="px-6 py-2.5 bg-blue-50/60 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">Variations Generated:</span>
            {result.completions.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveOutputIndex(idx)}
                className={`px-3 py-1 rounded-md font-semibold text-xs transition-colors ${
                  activeOutputIndex === idx
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                Variation #{idx + 1}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-slate-500 hidden md:inline">
            Each variation stems from the identical starting prompt through probabilistic token sampling.
          </span>
        </div>
      )}

      {/* Main Output Content */}
      <div className="p-6 space-y-6">
        {/* VIEW 1: Separated View */}
        {viewMode === 'separated' && (
          <div className="space-y-4">
            {/* Box A: Original Starting Prompt */}
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                  Original Starting Prompt (Human Context)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(result.prompt, 'prompt')}
                  className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 transition-colors"
                >
                  {copiedId === 'prompt' ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-500" />
                      <span className="text-emerald-500 font-medium">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy Prompt</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-base text-slate-900 dark:text-slate-100 font-medium leading-relaxed font-sans">
                "{result.prompt}"
              </p>
            </div>

            {/* Visual Flow Connector */}
            <div className="flex items-center justify-center -my-1">
              <div className="px-3.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/60 text-[11px] font-bold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center gap-1.5 shadow-2xs">
                <span>↓ AI Predicts Continuation ↓</span>
              </div>
            </div>

            {/* Box B: AI Continuation */}
            <div className="p-6 rounded-xl bg-blue-50/40 dark:bg-blue-950/20 border border-blue-200/90 dark:border-blue-900/70 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                  AI Generated Continuation (Predicted Output)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSpeak}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    title={isSpeaking ? 'Stop read-aloud' : 'Read aloud continuation'}
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-amber-500" />
                        <span className="text-amber-500">Stop</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Read Aloud</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(activeCompletion.continuation, 'continuation')}
                    className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1"
                  >
                    {copiedId === 'continuation' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-500">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Continuation</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed font-sans whitespace-pre-wrap">
                {activeCompletion.continuation}
              </p>
            </div>
          </div>
        )}

        {/* VIEW 2: Continuous Flow View */}
        {viewMode === 'flow' && (
          <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-xs bg-slate-800 dark:bg-slate-200 inline-block"></span>
                  Prompt
                </span>
                <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                  <span className="w-2.5 h-2.5 rounded-xs bg-blue-500 inline-block"></span>
                  AI Continuation
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSpeak}
                  className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Read</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(activeCompletion.fullText, 'full')}
                  className="text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 flex items-center gap-1"
                >
                  {copiedId === 'full' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-500">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Full Text</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-base leading-relaxed font-sans">
              <span className="font-bold text-slate-950 dark:text-white bg-slate-200/70 dark:bg-slate-700/60 px-1.5 py-0.5 rounded-sm">
                {result.prompt}
              </span>{' '}
              <span className="text-blue-900 dark:text-blue-200 bg-blue-100/50 dark:bg-blue-950/50 px-1.5 py-0.5 rounded-sm">
                {activeCompletion.continuation}
              </span>
            </p>
          </div>
        )}

        {/* VIEW 3: Token Inspector View */}
        {viewMode === 'tokens' && (
          <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-200 dark:border-slate-700">
              <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide text-[10px]">
                Token Segmentation Inspector ({tokens.length} tokens in continuation)
              </span>
              <span className="text-[11px] text-slate-400">
                Hover over any token to inspect its length
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 leading-relaxed font-mono text-xs">
              <span className="font-bold text-slate-900 dark:text-white px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded border border-slate-300 dark:border-slate-700 mr-1">
                [PROMPT: {result.prompt.slice(0, 35)}...]
              </span>
              {tokens.map((chunk, idx) => {
                const isSpace = /^\s+$/.test(chunk);
                return (
                  <span
                    key={idx}
                    title={`Token #${idx + 1} (${chunk.length} chars)`}
                    className={`px-2 py-0.5 rounded border text-xs font-mono font-medium transition-transform hover:scale-105 cursor-default ${
                      isSpace
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                        : tokenColorList[idx % tokenColorList.length]
                    }`}
                  >
                    {isSpace ? '␣' : chunk}
                  </span>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              In real GPT and transformer models, words are broken into subword units called tokens. Each token corresponds to an integer ID in the model's vocabulary dictionary.
            </p>
          </div>
        )}

        {/* Action Footer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .txt</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy(activeCompletion.fullText, 'full')}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              {copiedId === 'full' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>Copied Entire Story</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Entire Text</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Educational Result Explanation Card (Section 9) */}
        {result.explanation && (
          <div className="rounded-2xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 p-5 space-y-3.5 mt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  Educational Breakdown of This Result
                </h4>
              </div>
              <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold bg-amber-100 dark:bg-amber-900/50 px-2 py-0.5 rounded-full">
                AI Interpretation
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-amber-100 dark:border-amber-900/40 space-y-1">
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <span className="text-amber-600">1.</span> Starting Premise
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {result.explanation.promptAnalysis}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-amber-100 dark:border-amber-900/40 space-y-1">
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <span className="text-amber-600">2.</span> Continuation Direction
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {result.explanation.continuationTopic}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-amber-100 dark:border-amber-900/40 space-y-1">
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <span className="text-amber-600">3.</span> Observable Stylistic Traits
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {result.explanation.characteristics}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-amber-100 dark:border-amber-900/40 space-y-1">
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <span className="text-amber-600">4.</span> Steering Tips for Next Prompt
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {result.explanation.suggestions}
                </p>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-1 border-t border-amber-200/50 dark:border-amber-900/40">
              Educational notice: This breakdown is an AI-generated analysis of observable output traits, not a literal record of hidden model weights or internal consciousness.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
