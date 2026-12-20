import React, { useState } from 'react';
import {
  GitCompare,
  Copy,
  Check,
  RotateCw,
  Plus,
  Trash2,
  Sparkles,
  AlertCircle,
  HelpCircle,
  Zap,
  Compass,
  FileText,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { OutputLength, CreativityLevel, ComparisonResult, ComparisonItem } from '../types';

interface CompareWorkspaceProps {
  onRunComparison: (
    prompts: string[],
    length: OutputLength,
    creativity: CreativityLevel
  ) => Promise<ComparisonResult | null>;
  isLoading: boolean;
  isDark: boolean;
}

const PRESET_COMPARISONS = [
  {
    title: 'Tone Shift',
    desc: 'Notice how one emotional adjective ("gently" vs "mechanically") dramatically steers dialogue and actions.',
    prompts: [
      'The robot looked down at the tiny injured sparrow and gently',
      'The robot looked down at the tiny injured sparrow and mechanically',
    ],
  },
  {
    title: 'Specificity (Vague vs Detailed)',
    desc: 'See how adding factual anchors prevents the AI from falling into generic platitudes.',
    prompts: [
      'Space exploration is exciting because',
      'When the James Webb Space Telescope photographed deep infrared light from the earliest galaxies,',
    ],
  },
  {
    title: 'Perspective (Human vs Nature)',
    desc: 'Compare human urban focus versus nature-centric storytelling for the same weather event.',
    prompts: [
      'When the heavy autumn rain started pouring down on the city, commuters',
      'When the heavy autumn rain started pouring down on the city, the old oak trees in the park',
    ],
  },
  {
    title: 'Genre Contrast (Fantasy vs Sci-Fi)',
    desc: 'Observe how setting nouns ("castle door" vs "spaceship airlock") shift the model into completely distinct vocabularies.',
    prompts: [
      'The heavy castle door slowly creaked open, revealing a dusty ballroom where',
      'The pressurized spaceship airlock slowly hissed open, revealing a deserted laboratory where',
    ],
  },
];

export const CompareWorkspace: React.FC<CompareWorkspaceProps> = ({
  onRunComparison,
  isLoading,
}) => {
  const [prompts, setPrompts] = useState<string[]>([
    'The robot looked down at the tiny injured sparrow and gently',
    'The robot looked down at the tiny injured sparrow and mechanically',
  ]);
  const [length, setLength] = useState<OutputLength>('short');
  const [creativity, setCreativity] = useState<CreativityLevel>('balanced');
  const [comparisonData, setComparisonData] = useState<ComparisonResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [regeneratingIndex, setRegeneratingIndex] = useState<number | null>(null);

  const handleAddPrompt = () => {
    if (prompts.length < 3) {
      setPrompts([...prompts, '']);
    }
  };

  const handleRemovePrompt = (index: number) => {
    if (prompts.length > 2) {
      setPrompts(prompts.filter((_, i) => i !== index));
      // Also prune results if present
      if (comparisonData) {
        const updatedResults = comparisonData.results.filter((_, i) => i !== index);
        setComparisonData({
          ...comparisonData,
          results: updatedResults,
        });
      }
    }
  };

  const handlePromptChange = (index: number, val: string) => {
    const updated = [...prompts];
    updated[index] = val;
    setPrompts(updated);
  };

  const loadPreset = (presetPrompts: string[]) => {
    setPrompts([...presetPrompts]);
    setComparisonData(null);
    setErrorMessage(null);
  };

  const handleExecuteAll = async () => {
    const valid = prompts.map((p) => p.trim()).filter((p) => p.length > 0);
    if (valid.length < 2) {
      setErrorMessage('Please enter at least 2 non-empty prompts to compare.');
      return;
    }
    setErrorMessage(null);
    const result = await onRunComparison(valid, length, creativity);
    if (result) {
      setComparisonData(result);
    }
  };

  // Individual card regeneration (handles single retry / regeneration without losing other cards)
  const handleRegenerateSingle = async (targetIndex: number) => {
    if (!comparisonData || regeneratingIndex !== null) return;
    const targetItem = comparisonData.results[targetIndex];
    if (!targetItem) return;

    setRegeneratingIndex(targetIndex);
    try {
      const response = await fetch('/api/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: targetItem.prompt,
          length,
          creativity,
          numOutputs: 1,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to regenerate prompt.');
      }

      const newCompletion = data.completions?.[0];
      const updatedResults: ComparisonItem[] = [...comparisonData.results];
      updatedResults[targetIndex] = {
        id: `compare-${targetIndex + 1}-${Date.now()}`,
        prompt: targetItem.prompt,
        continuation: newCompletion?.continuation || '',
        fullText: newCompletion?.fullText || '',
        estimatedTokens: newCompletion?.estimatedTokens || 0,
        status: 'success',
      };

      // Re-run comparative analysis on updated results
      let newAnalysis = comparisonData.comparisonAnalysis;
      try {
        const analyzeRes = await fetch('/api/compare/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ results: updatedResults }),
        });
        const analyzeData = await analyzeRes.json();
        if (analyzeData.comparisonAnalysis) {
          newAnalysis = analyzeData.comparisonAnalysis;
        }
      } catch (err) {
        console.warn('Re-analysis error:', err);
      }

      setComparisonData({
        ...comparisonData,
        results: updatedResults,
        comparisonAnalysis: newAnalysis,
      });
    } catch (err: any) {
      console.error('Failed to regenerate single prompt:', err);
      const updatedResults: ComparisonItem[] = [...comparisonData.results];
      updatedResults[targetIndex] = {
        ...targetItem,
        status: 'error',
        error: err?.message || 'Regeneration failed. Please try again.',
      };
      setComparisonData({
        ...comparisonData,
        results: updatedResults,
      });
    } finally {
      setRegeneratingIndex(null);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Workspace Header & Config Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GitCompare className="w-5 h-5 text-blue-600" />
              Prompt Comparison Workspace
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Enter 2 or 3 prompt variations to generate real model completions side by side. Discover how subtle phrasing choices visibly steer AI vocabulary, tone, and narrative progression.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-400">Presets:</span>
            {PRESET_COMPARISONS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => loadPreset(preset.prompts)}
                className="px-2.5 py-1 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 dark:hover:text-blue-300 text-slate-700 dark:text-slate-300 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
              >
                {preset.title.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Input Prompts Grid (2 or 3 Cards) */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {prompts.map((promptVal, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      Starting Prompt #{idx + 1}
                    </span>
                    {prompts.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePrompt(idx)}
                        className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors p-1"
                        title="Remove this prompt"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={4}
                    value={promptVal}
                    onChange={(e) => handlePromptChange(idx, e.target.value)}
                    placeholder={`Type starting prompt #${idx + 1}...`}
                    className="w-full text-xs sm:text-sm p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none font-sans leading-relaxed"
                  />
                </div>

                <div className="text-[11px] text-slate-400 flex justify-between font-mono pt-1 border-t border-slate-200/50 dark:border-slate-700/50">
                  <span>{promptVal.trim().length} chars</span>
                  <span>~{Math.round(promptVal.trim().split(/\s+/).filter(Boolean).length * 1.3)} tokens</span>
                </div>
              </div>
            ))}

            {prompts.length < 3 && (
              <button
                type="button"
                onClick={handleAddPrompt}
                className="min-h-[140px] rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 bg-transparent hover:bg-blue-50/20 dark:hover:bg-blue-950/10 flex flex-col items-center justify-center gap-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                <Plus className="w-5 h-5" />
                <span className="text-xs font-semibold">Add Prompt #3</span>
              </button>
            )}
          </div>

          {/* Quick Settings & Action Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Length:</span>
                <select
                  value={length}
                  onChange={(e) => setLength(e.target.value as OutputLength)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                >
                  <option value="short">Short (~64 tokens)</option>
                  <option value="medium">Medium (~160 tokens)</option>
                  <option value="long">Long (~320 tokens)</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Creativity:</span>
                <select
                  value={creativity}
                  onChange={(e) => setCreativity(e.target.value as CreativityLevel)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                >
                  <option value="predictable">Predictable (Temp 0.2)</option>
                  <option value="balanced">Balanced (Temp 0.7)</option>
                  <option value="creative">Creative (Temp 1.1)</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              disabled={isLoading || regeneratingIndex !== null}
              onClick={handleExecuteAll}
              className="px-6 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>Generating Real Completions...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Compare All Continuations</span>
                </>
              )}
            </button>
          </div>

          {errorMessage && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      </div>

      {/* Comparison Results Area: Separate Card for Each Prompt & Output */}
      {comparisonData && (
        <div className="space-y-6">
          <div className="flex items-center justify-between text-xs px-1">
            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Generated Results ({comparisonData.results.length} Prompts)
            </span>
            <button
              type="button"
              disabled={isLoading || regeneratingIndex !== null}
              onClick={handleExecuteAll}
              className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-semibold"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Regenerate All</span>
            </button>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {comparisonData.results.map((item: ComparisonItem, idx: number) => {
              const isItemRegenerating = regeneratingIndex === idx;

              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between transition-colors"
                >
                  {/* Card Header */}
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        Card #{idx + 1}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500 font-mono">
                        ~{item.estimatedTokens} tokens
                      </span>
                      <button
                        type="button"
                        disabled={isItemRegenerating || isLoading}
                        onClick={() => handleRegenerateSingle(idx)}
                        className="p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-md hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition-colors"
                        title="Regenerate only this card's output"
                        aria-label="Regenerate this card"
                      >
                        <RotateCw
                          className={`w-3.5 h-3.5 ${isItemRegenerating ? 'animate-spin text-blue-600' : ''}`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-4 flex-1">
                    {/* Prompt Box */}
                    <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-xs text-slate-800 dark:text-slate-200 space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-500 block">
                        Original Starting Prompt
                      </span>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        "{item.prompt}"
                      </p>
                    </div>

                    {/* Continuation Box */}
                    {isItemRegenerating ? (
                      <div className="p-6 rounded-xl bg-blue-50/30 dark:bg-blue-950/20 border border-dashed border-blue-300 dark:border-blue-800 flex flex-col items-center justify-center text-center space-y-2 text-xs text-blue-600 dark:text-blue-400">
                        <RotateCw className="w-5 h-5 animate-spin" />
                        <span>Generating new continuation...</span>
                      </div>
                    ) : item.status === 'success' ? (
                      <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/70 dark:border-blue-900/60 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-bold text-blue-700 dark:text-blue-300 block">
                            AI Generated Continuation
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap font-sans">{item.continuation}</p>
                      </div>
                    ) : (
                      /* Failure Handling with Individual Retry */
                      <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 space-y-2">
                        <div className="flex items-center gap-1.5 font-bold">
                          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                          <span>Generation Failed for Prompt #{idx + 1}</span>
                        </div>
                        <p className="text-[11px] text-red-600 dark:text-red-400">
                          {item.error || 'Temporary timeout or service hiccup.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleRegenerateSingle(idx)}
                          className="px-3 py-1.5 bg-red-600 text-white font-semibold rounded-lg text-xs hover:bg-red-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Retry This Prompt</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Card Footer Controls: Copy & Settings */}
                  <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={item.status !== 'success'}
                        onClick={() => handleCopy(item.continuation, item.id)}
                        className="flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors font-medium disabled:opacity-30 cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="text-emerald-500">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Output</span>
                          </>
                        )}
                      </button>

                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>

                      <button
                        type="button"
                        disabled={item.status !== 'success'}
                        onClick={() => handleCopy(item.fullText, `${item.id}-full`)}
                        className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors disabled:opacity-30 cursor-pointer text-[11px]"
                      >
                        {copiedId === `${item.id}-full` ? 'Copied Full!' : 'Copy Full'}
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={isItemRegenerating || isLoading}
                      onClick={() => handleRegenerateSingle(idx)}
                      className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-semibold text-xs cursor-pointer"
                    >
                      <RotateCw className="w-3 h-3" />
                      <span>Regenerate</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Observable Differences Educational Card */}
          {comparisonData.comparisonAnalysis && (
            <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/30 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-blue-200/60 dark:border-blue-900/60 pb-3">
                <div className="flex items-center gap-2 text-blue-950 dark:text-blue-100">
                  <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <h3 className="text-xs font-bold uppercase tracking-wider">
                    Observable Differences in Generated Results
                  </h3>
                </div>
                <span className="text-[10px] text-blue-700 dark:text-blue-300 font-semibold bg-blue-100/80 dark:bg-blue-900/60 px-2.5 py-0.5 rounded-full self-start sm:self-auto">
                  Observable Text Analysis (Not Model Internal Reasoning)
                </span>
              </div>

              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
                {comparisonData.comparisonAnalysis}
              </p>

              {/* Educational Takeaway Callout */}
              <div className="p-3.5 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-blue-100 dark:border-blue-900/40 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                  <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
                  <span>Beginner AI Takeaway:</span>
                </div>
                <p className="leading-relaxed">
                  Notice that the differences above arise directly from <em>probabilistic token prediction</em>. Changing early context words (such as adjectives or verbs) redirects which semantic clusters have the highest probabilities for subsequent tokens. The model does not possess human intentions; it follows statistical trajectories established by your starting prompt.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
