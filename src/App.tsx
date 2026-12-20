import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ArrowRight,
  RotateCw,
  AlertCircle,
  Copy,
  Check,
  Info,
  BookOpen,
  Code2,
  GitCompare,
  Zap,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { PromptEditor } from './components/PromptEditor';
import { PromptLibrary } from './components/PromptLibrary';
import { OutputCard } from './components/OutputCard';
import { CompareWorkspace } from './components/CompareWorkspace';
import { TokenLab } from './components/TokenLab';
import { LearningSection } from './components/LearningSection';
import { HistoryDrawer } from './components/HistoryDrawer';
import { getRandomPrompt } from './data/prompts';
import {
  OutputLength,
  CreativityLevel,
  OutputCount,
  GenerationResult,
  ComparisonResult,
} from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'playground' | 'compare' | 'tokenlab' | 'learn'>('playground');
  const [prompt, setPrompt] = useState<string>('Once upon a time in a quiet village surrounded by misty mountains,');
  const [length, setLength] = useState<OutputLength>('medium');
  const [creativity, setCreativity] = useState<CreativityLevel>('balanced');
  const [numOutputs, setNumOutputs] = useState<OutputCount>(1);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRegenerating, setIsRegenerating] = useState<boolean>(false);
  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [currentResult, setCurrentResult] = useState<GenerationResult | null>(null);
  const [history, setHistory] = useState<GenerationResult[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  // Theme state
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Apply dark class to document root
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('gpt_completion_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Could not read history from localStorage:', e);
    }
  }, []);

  // Save history to localStorage
  const saveToHistory = (newResult: GenerationResult) => {
    setHistory((prev) => {
      const updated = [newResult, ...prev.filter((item) => item.id !== newResult.id)].slice(0, 30);
      try {
        localStorage.setItem('gpt_completion_history', JSON.stringify(updated));
      } catch (e) {
        console.warn('Could not save history:', e);
      }
      return updated;
    });
  };

  const handleGenerate = async (customPrompt?: string) => {
    const textToSubmit = (customPrompt ?? prompt).trim();
    if (!textToSubmit) {
      setErrorMessage('Please enter a prompt to begin text completion.');
      return;
    }

    if (textToSubmit.length > 1000) {
      setErrorMessage('Prompt is too long. Please limit to 1,000 characters.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSubmit,
          length,
          creativity,
          numOutputs,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate text completion.');
      }

      const newResult: GenerationResult = {
        id: `gen-${Date.now()}`,
        prompt: data.prompt,
        completions: data.completions,
        settings: data.settings,
        explanation: data.explanation,
        timestamp: data.timestamp,
      };

      setCurrentResult(newResult);
      saveToHistory(newResult);
    } catch (err: any) {
      console.error('Generation error:', err);
      setErrorMessage(err.message || 'An unexpected error occurred while communicating with the AI model.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = async () => {
    if (!currentResult) return;
    setIsRegenerating(true);
    try {
      await handleGenerate(currentResult.prompt);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleRunComparison = async (
    comparisonPrompts: string[],
    cmpLength: OutputLength,
    cmpCreativity: CreativityLevel
  ): Promise<ComparisonResult | null> => {
    setIsComparing(true);
    try {
      const response = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompts: comparisonPrompts,
          length: cmpLength,
          creativity: cmpCreativity,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to compare prompts.');
      }
      return data as ComparisonResult;
    } catch (err: any) {
      console.error('Comparison error:', err);
      alert(err.message || 'Comparison request failed.');
      return null;
    } finally {
      setIsComparing(false);
    }
  };

  const handleRandomPrompt = () => {
    const random = getRandomPrompt();
    setPrompt(random.prompt);
    setActiveTab('playground');
  };

  const handleDeleteHistoryEntry = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      localStorage.setItem('gpt_completion_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear your entire generation history?')) {
      setHistory([]);
      localStorage.removeItem('gpt_completion_history');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* 3-Zone Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDark={isDark}
        toggleTheme={() => setIsDark(!isDark)}
        onRandomPrompt={handleRandomPrompt}
        historyCount={history.length}
        openHistory={() => setIsHistoryOpen(true)}
      />

      {/* Main Educational Dashboard Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* TAB 1: Core Playground */}
        {activeTab === 'playground' && (
          <div className="space-y-8">
            {/* Hero Banner */}
            <div className="text-center max-w-3xl mx-auto space-y-2.5">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                GPT Text Completion Playground
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 font-medium">
                Start with a few words. Discover how AI continues your text.
              </p>
              <div className="pt-1 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Interactive Learning Studio</span>
                <span aria-hidden="true">·</span>
                <span>Next-Token Prediction</span>
                <span aria-hidden="true">·</span>
                <span>Powered by Gemini</span>
              </div>
            </div>

            {/* Component 1: Large Dedicated Prompt Editor */}
            <PromptEditor
              prompt={prompt}
              setPrompt={setPrompt}
              onGenerate={() => handleGenerate()}
              isLoading={isLoading}
              errorMessage={errorMessage}
              length={length}
              setLength={setLength}
              creativity={creativity}
              setCreativity={setCreativity}
              numOutputs={numOutputs}
              setNumOutputs={setNumOutputs}
              onSelectStarter={(text) => setPrompt(text)}
            />

            {/* Component 2: Generated Output Card OR Helpful Empty State */}
            {currentResult ? (
              <OutputCard
                result={currentResult}
                onRegenerate={handleRegenerate}
                isRegenerating={isRegenerating}
              />
            ) : (
              /* Polished Educational Empty State */
              <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl p-8 sm:p-12 text-center space-y-5 transition-colors">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center shadow-2xs">
                  <Sparkles className="w-7 h-7" />
                </div>
                <div className="space-y-1.5 max-w-lg mx-auto">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Ready to Generate Text Continuations
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    Type a starting sentence in the Prompt Editor above, or click any starter prompt below. When you click <strong>Generate Text Continuation</strong>, Google's Gemini model will predict what words come next.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                  <span className="text-xs text-slate-400">Quick 1-Click Starters:</span>
                  <button
                    type="button"
                    onClick={() => {
                      const text = 'The lighthouse keeper noticed a strange green flicker across the ocean,';
                      setPrompt(text);
                      handleGenerate(text);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 transition-colors"
                  >
                    "The lighthouse keeper noticed..."
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const text = 'The future of clean renewable energy relies heavily on';
                      setPrompt(text);
                      handleGenerate(text);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 transition-colors"
                  >
                    "The future of clean energy..."
                  </button>
                </div>
              </div>
            )}

            {/* Component 3: Curated Prompt Library */}
            <PromptLibrary
              onSelectPrompt={(p) => setPrompt(p)}
              disabled={isLoading}
            />
          </div>
        )}

        {/* TAB 2: Compare Prompts Workspace */}
        {activeTab === 'compare' && (
          <CompareWorkspace
            onRunComparison={handleRunComparison}
            isLoading={isComparing}
            isDark={isDark}
          />
        )}

        {/* TAB 3: Token Lab */}
        {activeTab === 'tokenlab' && <TokenLab isDark={isDark} />}

        {/* TAB 4: Beginner Learning Section */}
        {activeTab === 'learn' && <LearningSection />}
      </main>

      {/* Generation History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectResult={(item) => {
          setCurrentResult(item);
          setPrompt(item.prompt);
          setActiveTab('playground');
        }}
        onReusePrompt={(p) => {
          setPrompt(p);
          setActiveTab('playground');
        }}
        onDeleteEntry={handleDeleteHistoryEntry}
        onClearHistory={handleClearHistory}
      />

      {/* Accessible Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 text-xs text-slate-500 dark:text-slate-400 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              GPT Text Completion Playground
            </span>
            <span aria-hidden="true">·</span>
            <span>Educational Edition</span>
          </div>

          <div className="text-[11px] text-center sm:text-right text-slate-400">
            Powered by Google Gemini · Demonstrating Next-Token Language Model Architecture
          </div>
        </div>
      </footer>
    </div>
  );
}
