import React, { useState, useEffect } from 'react';
import {
  Code2,
  Compass,
  ArrowRight,
  Play,
  RefreshCw,
  Sparkles,
  HelpCircle,
  PlusCircle,
  RotateCcw,
} from 'lucide-react';
import { TokenItem, TokenCandidate } from '../types';

interface TokenLabProps {
  isDark: boolean;
}

const SAMPLE_PHRASES = [
  'The cat sat on the',
  'Artificial intelligence will help humans',
  'Once upon a time in a faraway',
  'Python is useful because it is',
  'The secret to delicious pizza is',
];

export const TokenLab: React.FC<TokenLabProps> = () => {
  const [inputText, setInputText] = useState<string>('The cat sat on the');
  const [initialText, setInitialText] = useState<string>('The cat sat on the');
  const [temperature, setTemperature] = useState<number>(0.7);
  const [tokens, setTokens] = useState<TokenItem[]>([]);
  const [candidates, setCandidates] = useState<TokenCandidate[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [stepCount, setStepCount] = useState<number>(0);

  const tokenColors = [
    'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800',
    'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800',
    'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-800',
    'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
    'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800',
    'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-800',
  ];

  const fetchTokenData = async (textToTokenize: string, currentTemp: number) => {
    if (!textToTokenize.trim()) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/tokenize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToTokenize, temperature: currentTemp }),
      });
      const data = await res.json();
      if (data.tokens) setTokens(data.tokens);
      if (data.candidates) setCandidates(data.candidates);
    } catch (err) {
      console.error('Failed to tokenize:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTokenData(inputText, temperature);
  }, []);

  const getAdjustedProbability = (baseProb: number, temp: number) => {
    const safeTemp = Math.max(0.1, temp);
    const logit = Math.log(baseProb / 100);
    const scaled = Math.exp(logit / safeTemp);
    return scaled;
  };

  const calculateDynamicCandidates = () => {
    if (!candidates.length) return [];
    const scaledList = candidates.map((c) => ({
      ...c,
      scaled: getAdjustedProbability(c.probability, temperature),
    }));
    const totalScaled = scaledList.reduce((acc, curr) => acc + curr.scaled, 0);

    return scaledList.map((c) => ({
      ...c,
      adjustedProb: Math.round((c.scaled / (totalScaled || 1)) * 100),
    }));
  };

  const dynamicCandidates = calculateDynamicCandidates();

  const handleAppendToken = (tokenToAppend: string) => {
    const newText = `${inputText.trim()} ${tokenToAppend}`.trim();
    setInputText(newText);
    setStepCount((prev) => prev + 1);
    fetchTokenData(newText, temperature);
  };

  const handleResetToInitial = () => {
    setInputText(initialText);
    setStepCount(0);
    fetchTokenData(initialText, temperature);
  };

  const handleSelectSample = (sample: string) => {
    setInitialText(sample);
    setInputText(sample);
    setStepCount(0);
    fetchTokenData(sample, temperature);
  };

  return (
    <div className="space-y-6">
      {/* Educational Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Code2 className="w-5 h-5 text-blue-600" />
              Token Lab & Next-Token Predictor
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Explore how language models tokenize text and calculate mathematical probability distributions for the very next word.
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-400">Sample Starters:</span>
            {SAMPLE_PHRASES.slice(0, 3).map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSample(sample)}
                className="text-xs px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-700 dark:text-slate-300 rounded-lg transition-colors border border-slate-200 dark:border-slate-700 font-medium"
              >
                "{sample.slice(0, 16)}..."
              </button>
            ))}
          </div>
        </div>

        {/* Prompt Input Box */}
        <div className="space-y-4 pt-1">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Text Context for Tokenization:
              </label>
              {stepCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetToInitial}
                  className="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset to Start ({stepCount} tokens added)</span>
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchTokenData(inputText, temperature)}
                placeholder="Type a sentence to tokenize..."
                className="flex-1 text-sm p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-sans"
              />
              <button
                type="button"
                disabled={isLoading}
                onClick={() => fetchTokenData(inputText, temperature)}
                className="px-5 py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 shrink-0 cursor-pointer shadow-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Analyze Tokens</span>
              </button>
            </div>
          </div>

          {/* Token Visual Segmentation */}
          <div className="p-5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide text-[11px] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                Token Segmentation Breakdown ({tokens.length} tokens detected)
              </span>
              <span className="text-slate-400 text-[11px]">
                Each tile represents one discrete token
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 min-h-[64px]">
              {tokens.length === 0 ? (
                <span className="text-xs text-slate-400 italic">No tokens to show.</span>
              ) : (
                tokens.map((tok, idx) => (
                  <div
                    key={idx}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-medium flex items-center gap-2 shadow-2xs ${
                      tokenColors[idx % tokenColors.length]
                    }`}
                  >
                    <span>{tok.isWhitespace ? '␣' : tok.text}</span>
                    <span className="text-[10px] opacity-60 font-sans font-normal">#{tok.id}</span>
                  </div>
                ))
              )}
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              In transformer models, words are broken into subwords and punctuation symbols. Each token maps to a single vector in high-dimensional embedding space.
            </p>
          </div>
        </div>
      </div>

      {/* Probability Distribution & Temperature Interactive Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Next Token Probability Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between transition-colors space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Predicted Next-Token Candidates
              </h3>
              <span className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                Click candidate to append!
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 my-2.5">
              Based on the text context so far, here is the model's simulated probability distribution:
            </p>

            <div className="space-y-3 pt-1">
              {dynamicCandidates.map((cand, idx) => (
                <div
                  key={idx}
                  onClick={() => handleAppendToken(cand.token)}
                  className="group cursor-pointer p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 dark:text-white text-sm group-hover:text-blue-600 transition-colors">
                        "{cand.token}"
                      </span>
                      <span className="text-[11px] text-slate-400">· {cand.rationale}</span>
                    </div>
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                      {cand.adjustedProb}%
                    </span>
                  </div>

                  {/* Probability Bar */}
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, cand.adjustedProb)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>
              Clicking a candidate word simulates an autoregressive step: it appends the token and recalculates probabilities for the next position.
            </span>
          </div>
        </div>

        {/* Temperature Curve Sandbox */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between transition-colors space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-blue-600" />
                Live Temperature Curve Simulator
              </h3>
              <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-md">
                Temp: {temperature.toFixed(2)}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 my-2.5">
              Drag the dial to see how temperature mathematically flattens or sharpens the candidate distribution:
            </p>

            <div className="space-y-4 py-2">
              <div>
                <input
                  type="range"
                  min="0.1"
                  max="1.5"
                  step="0.05"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1.5 font-mono">
                  <span>0.1 (Predictable)</span>
                  <span>0.7 (Balanced)</span>
                  <span>1.5 (Creative)</span>
                </div>
              </div>

              {/* Dynamic explanation card */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                <span className="font-bold text-slate-900 dark:text-white block">
                  {temperature < 0.4
                    ? '❄️ Low Temperature: Greedy / Deterministic Mode'
                    : temperature < 0.9
                    ? '⚖️ Balanced Temperature: Natural Flow'
                    : '🔥 High Temperature: Exploratory Mode'}
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {temperature < 0.4
                    ? 'The model heavily amplifies the top token. Probability concentrates almost entirely on the single safest word. Great for math, factual queries, and structured data, but can sound repetitive.'
                    : temperature < 0.9
                    ? 'The standard setting. The top choices remain favored, but secondary natural candidates have a healthy chance of selection, creating pleasant storytelling cadence.'
                    : 'The probability curve is flattened. Less common words become far more likely to be picked. This produces surprising, artistic metaphors, but increases the risk of hallucinations or nonsense.'}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 font-mono">
            Softmax formula: P(token_i) = exp(logit_i / Temperature) / sum(exp(logit_j / Temperature))
          </div>
        </div>
      </div>

      {/* Visual Autoregressive Pipeline Diagram */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs mb-4">
          The 5-Step Autoregressive Pipeline
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5">
          <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900 flex flex-col justify-between space-y-2">
            <div>
              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 block">
                STEP 01
              </span>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                User Prompt
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                You supply initial starting words (e.g. "Once upon a time in a quiet forest,").
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-blue-400 self-end hidden md:block" />
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-900 flex flex-col justify-between space-y-2">
            <div>
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 block">
                STEP 02
              </span>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                Context Attention
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Tokens become vectors; transformer self-attention weighs relationships between all words.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-indigo-400 self-end hidden md:block" />
          </div>

          <div className="p-4 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-900 flex flex-col justify-between space-y-2">
            <div>
              <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 block">
                STEP 03
              </span>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                Next-Token Scoring
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Scores all vocabulary candidates and samples one word according to temperature.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-purple-400 self-end hidden md:block" />
          </div>

          <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900 flex flex-col justify-between space-y-2">
            <div>
              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 block">
                STEP 04
              </span>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                Append & Loop
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                The chosen token is appended to the context, becoming input for the very next cycle.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-400 self-end hidden md:block" />
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900 flex flex-col justify-between space-y-2">
            <div>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 block">
                STEP 05
              </span>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                Final Continuation
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Generation halts when token length or an End-of-Sequence (EOS) token is produced.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
