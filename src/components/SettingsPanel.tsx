import React, { useState } from 'react';
import { HelpCircle, Sliders, Layers, Compass, Zap } from 'lucide-react';
import { OutputLength, CreativityLevel, OutputCount } from '../types';

interface SettingsPanelProps {
  length: OutputLength;
  setLength: (len: OutputLength) => void;
  creativity: CreativityLevel;
  setCreativity: (cr: CreativityLevel) => void;
  numOutputs: OutputCount;
  setNumOutputs: (cnt: OutputCount) => void;
  disabled?: boolean;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  length,
  setLength,
  creativity,
  setCreativity,
  numOutputs,
  setNumOutputs,
  disabled = false,
}) => {
  const [activeHelp, setActiveHelp] = useState<string | null>(null);

  const lengthDetails: Record<OutputLength, { label: string; desc: string; tokens: number }> = {
    short: {
      label: 'Short',
      desc: '1–2 punchy sentences (~64 tokens). Ideal for quick continuations.',
      tokens: 64,
    },
    medium: {
      label: 'Medium',
      desc: 'A full paragraph (~160 tokens). Balanced narrative depth.',
      tokens: 160,
    },
    long: {
      label: 'Long',
      desc: 'Extended continuation (~320 tokens). Deep story or explanation.',
      tokens: 320,
    },
  };

  const creativityDetails: Record<CreativityLevel, { label: string; temp: number; desc: string }> = {
    predictable: {
      label: 'Predictable',
      temp: 0.2,
      desc: 'Low randomness. Model chooses highest-probability tokens. Consistent, focused, and factual.',
    },
    balanced: {
      label: 'Balanced',
      temp: 0.7,
      desc: 'Moderate randomness. Standard natural flow combining coherence with variety.',
    },
    creative: {
      label: 'Creative',
      temp: 1.1,
      desc: 'Higher randomness. More diverse vocabulary and surprising twists. Does not guarantee quality.',
    },
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs transition-colors">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Generation Settings
          </h3>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
          Model: gemini-3.8-flash
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {/* Setting 1: Length */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-slate-500" />
              <span>Output Length</span>
            </label>
            <button
              type="button"
              onClick={() => setActiveHelp(activeHelp === 'length' ? null : 'length')}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              title="Help on Output Length"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
            {(['short', 'medium', 'long'] as OutputLength[]).map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={disabled}
                onClick={() => setLength(opt)}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                  length === opt
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {lengthDetails[opt].label}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
            {lengthDetails[length].desc}
          </p>

          {activeHelp === 'length' && (
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-lg text-[11px] text-blue-900 dark:text-blue-200">
              Output length sets the maximum number of tokens (words and word-pieces) the model is allowed to generate before stopping.
            </div>
          )}
        </div>

        {/* Setting 2: Creativity (Temperature) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-slate-500" />
              <span>Creativity (Temperature)</span>
            </label>
            <button
              type="button"
              onClick={() => setActiveHelp(activeHelp === 'creativity' ? null : 'creativity')}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              title="Help on Temperature"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
            {(['predictable', 'balanced', 'creative'] as CreativityLevel[]).map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={disabled}
                onClick={() => setCreativity(opt)}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                  creativity === opt
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {creativityDetails[opt].label}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
            {creativityDetails[creativity].desc}
          </p>

          {activeHelp === 'creativity' && (
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-lg text-[11px] text-blue-900 dark:text-blue-200">
              Temperature changes the randomness of token choices. Lower values pick the top-ranked candidate words; higher values allow lower-ranked words to be picked. It influences randomness, not intelligence or guaranteed writing quality.
            </div>
          )}
        </div>

        {/* Setting 3: Number of Outputs */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-500" />
              <span>Number of Variations</span>
            </label>
            <button
              type="button"
              onClick={() => setActiveHelp(activeHelp === 'outputs' ? null : 'outputs')}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              title="Help on Variations"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
            {([1, 2, 3] as OutputCount[]).map((cnt) => (
              <button
                key={cnt}
                type="button"
                disabled={disabled}
                onClick={() => setNumOutputs(cnt)}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                  numOutputs === cnt
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {cnt === 1 ? 'One' : cnt === 2 ? 'Two' : 'Three'}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
            {numOutputs === 1
              ? 'Generates 1 completion.'
              : `Generates ${numOutputs} parallel real AI completions to demonstrate how the same prompt can branch.`}
          </p>

          {activeHelp === 'outputs' && (
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-lg text-[11px] text-blue-900 dark:text-blue-200">
              Generating multiple outputs from the exact same prompt lets you directly witness how probabilistic sampling leads to completely distinct continuations each time!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
