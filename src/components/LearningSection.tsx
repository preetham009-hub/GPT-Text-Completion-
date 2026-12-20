import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  AlertTriangle,
  ShieldCheck,
  Cpu,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  Search,
  Sliders,
  Code2,
  Layers,
  Sparkles,
  BookMarked,
  Info,
} from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { GLOSSARY_TERMS, GlossaryTerm } from '../data/glossary';
import { Lesson } from '../types';

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    question: 'How do autoregressive language models generate paragraphs of text?',
    options: [
      'They generate the entire text instantly as one single completed block.',
      'They predict text one token at a time, each new token influenced by all previous tokens.',
      'They search Google and copy the best matching Wikipedia article.',
      'They consult an internal database of memorized human conversations.',
    ],
    correctIndex: 1,
    explanation:
      'Language models generate text token by token. For every step, the model looks at the prompt plus everything written so far to calculate which token comes next.',
  },
  {
    question: 'What happens when you increase the "Temperature" setting in text generation?',
    options: [
      'The model generates text faster by using less computational power.',
      'The model becomes guaranteed to write more factual, verified information.',
      'The probability distribution flattens, making less common, more adventurous tokens more likely to be selected.',
      'The model automatically increases the length of the prompt.',
    ],
    correctIndex: 2,
    explanation:
      'Higher temperature increases randomness by flattening the probability curve over candidate tokens. It introduces variety and unexpected word choices, but does not guarantee quality.',
  },
  {
    question: 'Why is Google Gemini considered a "GPT-style" language model?',
    options: [
      'Because it is licensed directly from OpenAI.',
      'Because both models share the same fundamental Transformer architecture: attending to prompt context and autoregressively predicting next tokens.',
      'Because it only works on Python code.',
      'Because it does not use tokens to process language.',
    ],
    correctIndex: 1,
    explanation:
      '"GPT" stands for Generative Pre-trained Transformer. Google Gemini is Google\'s family of transformer models built on the same core principles of attention context and token-by-token prediction.',
  },
];

interface FlowStage {
  id: string;
  stepNumber: string;
  title: string;
  subtitle: string;
  inputExample: string;
  transformation: string;
  outputExample: string;
  concept: string;
}

const FLOW_STAGES: FlowStage[] = [
  {
    id: 'stage-1',
    stepNumber: '01',
    title: 'User Prompt Input',
    subtitle: 'Setting the starting context',
    inputExample: '"The ancient door creaked open, revealing"',
    transformation: 'Raw human text is received and validated by the application server.',
    outputExample: 'Context string: 42 characters, 6 words',
    concept: 'The prompt acts as the rudder. It sets the linguistic boundary and direction for everything that follows.',
  },
  {
    id: 'stage-2',
    stepNumber: '02',
    title: 'Tokenization & Embeddings',
    subtitle: 'Converting text to numbers',
    inputExample: '"The ancient door creaked open, revealing"',
    transformation: 'Tokenizer chunks text into subword tokens and maps each to high-dimensional numerical vectors.',
    outputExample: '[The: 464] [ ancient: 10452] [ door: 4125] [ creaked: 28914] [ open: 1290] [,: 11] [ revealing: 18451]',
    concept: 'Computers cannot calculate words; they calculate numbers. Embeddings capture mathematical relationships between concepts.',
  },
  {
    id: 'stage-3',
    stepNumber: '03',
    title: 'Transformer Attention',
    subtitle: 'Connecting context relationships',
    inputExample: 'Token vectors: [The, ancient, door, creaked, open, revealing]',
    transformation: 'Multi-head self-attention links "creaked" with "door", and "ancient" with "door" to understand the setting.',
    outputExample: 'Attention weights calculate a combined context representation for the next position.',
    concept: 'Attention allows the model to connect related words across the prompt simultaneously, ignoring irrelevant noise.',
  },
  {
    id: 'stage-4',
    stepNumber: '04',
    title: 'Next-Token Probability Scoring',
    subtitle: 'Logits, Softmax & Temperature',
    inputExample: 'Context vector representation of the phrase',
    transformation: 'The model scores all vocabulary words and applies Softmax with your chosen Temperature setting.',
    outputExample: '"a" (45%), "nothing" (22%), "an" (18%), "secrets" (9%), "darkness" (6%)',
    concept: 'Temperature sharpens or flattens this distribution. Low temperature picks top words; high temperature samples creative alternatives.',
  },
  {
    id: 'stage-5',
    stepNumber: '05',
    title: 'Autoregressive Loop & Stop Condition',
    subtitle: 'Appending token and repeating',
    inputExample: 'Selected token: "a"',
    transformation: '"a" is added to the text. The new text becomes context for step 2 to predict the subsequent token.',
    outputExample: 'Loops until reaching Max Output Length (e.g. 160 tokens) or generating an End-of-Sequence <EOS> token.',
    concept: 'This feedback loop is why language models are called "autoregressive"—each output becomes the next input.',
  },
];

export const LearningSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'lessons' | 'flow' | 'glossary' | 'quiz'>('lessons');
  const [openLessonId, setOpenLessonId] = useState<string>('lesson-prompt');
  const [lessonSearch, setLessonSearch] = useState<string>('');
  const [glossarySearch, setGlossarySearch] = useState<string>('');
  const [glossaryCategory, setGlossaryCategory] = useState<string>('All');
  const [selectedFlowStage, setSelectedFlowStage] = useState<FlowStage>(FLOW_STAGES[0]);

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showQuizResults, setShowQuizResults] = useState<boolean>(false);

  const toggleLesson = (id: string) => {
    setOpenLessonId(openLessonId === id ? '' : id);
  };

  const handleSelectAnswer = (qIndex: number, oIndex: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [qIndex]: oIndex }));
  };

  const filteredLessons = LESSONS.filter(
    (l) =>
      l.title.toLowerCase().includes(lessonSearch.toLowerCase()) ||
      l.summary.toLowerCase().includes(lessonSearch.toLowerCase()) ||
      l.takeaway.toLowerCase().includes(lessonSearch.toLowerCase())
  );

  const filteredGlossary = GLOSSARY_TERMS.filter((t) => {
    const matchesCategory = glossaryCategory === 'All' || t.category === glossaryCategory;
    const matchesSearch =
      glossarySearch.trim() === '' ||
      t.term.toLowerCase().includes(glossarySearch.toLowerCase()) ||
      t.simpleDefinition.toLowerCase().includes(glossarySearch.toLowerCase()) ||
      t.analogy.toLowerCase().includes(glossarySearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Module Navigation & Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              Beginner Learning Module
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Master the foundational concepts of generative AI: prompts, tokens, next-token prediction, transformer context, and temperature.
            </p>
          </div>

          {/* Module Mode Switcher */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs overflow-x-auto no-scrollbar font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('lessons')}
              className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'lessons'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Lessons ({LESSONS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('flow')}
              className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'flow'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Visual Flow (5 Steps)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('glossary')}
              className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'glossary'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Interactive Glossary
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'quiz'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Concept Quiz
            </button>
          </div>
        </div>

        {/* Gemini vs GPT Architecture Banner */}
        <div className="p-5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 flex flex-col sm:flex-row items-start gap-4">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shrink-0 mt-0.5 shadow-xs">
            <Cpu className="w-5 h-5" />
          </div>
          <div className="space-y-1 text-xs">
            <h4 className="font-bold text-blue-950 dark:text-blue-100 text-sm">
              Important Concept: Gemini Demonstrates GPT-Style Architecture
            </h4>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              "GPT" stands for <em>Generative Pre-trained Transformer</em>, an open neural network architecture popularized by OpenAI. <strong>Google Gemini</strong> is an independent, state-of-the-art transformer model family built by Google on the exact same theoretical principles: subword tokenization, multi-head self-attention, and autoregressive next-token prediction. This application uses Google's Gemini models to demonstrate universal GPT-style text completion principles in action.
            </p>
          </div>
        </div>
      </div>

      {/* VIEW 1: Lessons Tab */}
      {activeTab === 'lessons' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              Core Lessons & Practical Guides
            </span>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search lessons..."
                value={lessonSearch}
                onChange={(e) => setLessonSearch(e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans"
              />
            </div>
          </div>

          <div className="space-y-3.5">
            {filteredLessons.map((lesson: Lesson) => {
              const isOpen = openLessonId === lesson.id;
              return (
                <div
                  key={lesson.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleLesson(lesson.id)}
                    className="w-full p-5 text-left flex items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center text-xs font-bold font-mono shrink-0 mt-0.5">
                        0{lesson.number}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {lesson.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          {lesson.summary}
                        </p>
                      </div>
                    </div>

                    <div className="text-slate-400 shrink-0 p-1">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 space-y-4 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm">
                      {/* Explanatory Paragraphs */}
                      <div className="space-y-3 text-slate-700 dark:text-slate-300 leading-relaxed pt-2">
                        {lesson.content.map((paragraph, pIdx) => (
                          <p key={pIdx}>{paragraph}</p>
                        ))}
                      </div>

                      {/* Practical Real-World Example Box */}
                      {lesson.practicalExample && (
                        <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900/60 space-y-2 text-xs">
                          <span className="font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                            <Code2 className="w-3.5 h-3.5" />
                            {lesson.practicalExample.label}
                          </span>
                          <div className="space-y-1 font-mono text-[11px]">
                            <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                              <span className="text-slate-400 font-sans mr-2">Input/Setup:</span>
                              {lesson.practicalExample.before}
                            </div>
                            <div className="p-2 rounded bg-blue-100/70 dark:bg-blue-900/40 border border-blue-300 dark:border-blue-800 text-blue-900 dark:text-blue-200 font-semibold">
                              <span className="text-blue-600 dark:text-blue-400 font-sans mr-2">Output/Observation:</span>
                              {lesson.practicalExample.after}
                            </div>
                          </div>
                          <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed pt-1">
                            {lesson.practicalExample.explanation}
                          </p>
                        </div>
                      )}

                      {/* Analogy Callout */}
                      <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 flex items-start gap-3">
                        <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="text-xs space-y-1">
                          <span className="font-bold text-amber-900 dark:text-amber-300">
                            Everyday Analogy:
                          </span>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            {lesson.analogy}
                          </p>
                        </div>
                      </div>

                      {/* Takeaway */}
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
                        <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                        <div className="text-xs space-y-1">
                          <span className="font-bold text-slate-900 dark:text-white">
                            Key Takeaway:
                          </span>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            {lesson.takeaway}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: Visual Learning Flow */}
      {activeTab === 'flow' && (
        <div className="space-y-6">
          {/* Stepper Selector Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {FLOW_STAGES.map((stage) => {
              const isSelected = selectedFlowStage.id === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedFlowStage(stage)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span className={`text-[10px] font-bold font-mono uppercase ${isSelected ? 'text-blue-200' : 'text-blue-600 dark:text-blue-400'}`}>
                    STEP {stage.stepNumber}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold leading-snug">{stage.title}</h4>
                    <p className={`text-[11px] mt-1 ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                      {stage.subtitle}
                    </p>
                  </div>
                  <div className="text-right pt-1">
                    <ArrowRight className={`w-3.5 h-3.5 inline ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detailed Stage Deep-Dive Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5 transition-colors">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs font-mono">
                  {selectedFlowStage.stepNumber}
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Step {selectedFlowStage.stepNumber}: {selectedFlowStage.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedFlowStage.subtitle}
                  </p>
                </div>
              </div>

              <span className="text-xs text-slate-400 hidden sm:inline">
                Click any step above to explore that phase
              </span>
            </div>

            {/* Visual Transformation Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Stage Input Representation:
                </span>
                <p className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                  {selectedFlowStage.inputExample}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/60 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 block">
                  Stage Output / Calculated Result:
                </span>
                <p className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-blue-200 dark:border-blue-900 font-mono text-xs text-blue-900 dark:text-blue-200 leading-relaxed">
                  {selectedFlowStage.outputExample}
                </p>
              </div>
            </div>

            {/* Explanation & Concept Callouts */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2 leading-relaxed">
              <span className="font-bold text-slate-800 dark:text-slate-200 block">
                What Happens Under the Hood:
              </span>
              <p className="text-slate-600 dark:text-slate-400">
                {selectedFlowStage.transformation}
              </p>
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 flex items-start gap-2">
                <Info className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-slate-900 dark:text-white">Core Insight:</strong> {selectedFlowStage.concept}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: Interactive Glossary */}
      {activeTab === 'glossary' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              AI & Language Model Glossary ({filteredGlossary.length} Terms)
            </span>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search glossary terms..."
                value={glossarySearch}
                onChange={(e) => setGlossarySearch(e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans"
              />
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar text-xs">
            {['All', 'Core Concepts', 'Architecture', 'Generation Controls', 'Safety & Limits'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGlossaryCategory(cat)}
                className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap shrink-0 font-medium ${
                  glossaryCategory === cat
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Glossary Terms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {filteredGlossary.map((termItem: GlossaryTerm) => (
              <div
                key={termItem.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      {termItem.category}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {termItem.term}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {termItem.simpleDefinition}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  {/* Analogy */}
                  <div className="flex items-start gap-2 text-slate-600 dark:text-slate-400 text-[11px]">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-700 dark:text-slate-300">Analogy:</strong> {termItem.analogy}
                    </span>
                  </div>

                  {/* Example */}
                  <div className="flex items-start gap-2 text-slate-600 dark:text-slate-400 text-[11px]">
                    <Code2 className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-700 dark:text-slate-300">Example:</strong> {termItem.example}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 4: Interactive Concept Quiz */}
      {activeTab === 'quiz' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Interactive Concept Check
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Test your understanding of prompts, tokens, next-token prediction, and temperature
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowQuizResults(!showQuizResults)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 transition-colors cursor-pointer"
            >
              {showQuizResults ? 'Hide Explanations' : 'Check Answers'}
            </button>
          </div>

          <div className="space-y-6">
            {QUIZ_QUESTIONS.map((q, qIdx) => {
              const userChoice = selectedAnswers[qIdx];
              const isAnswered = userChoice !== undefined;
              const isCorrect = isAnswered && userChoice === q.correctIndex;

              return (
                <div
                  key={qIdx}
                  className="p-5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                    <span>Question {qIdx + 1}: {q.question}</span>
                    {showQuizResults && isAnswered && (
                      <span className="shrink-0 flex items-center gap-1 text-xs">
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500" />
                        )}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {q.options.map((opt, oIdx) => {
                      const isSelected = userChoice === oIdx;
                      let style = 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400';

                      if (isSelected) {
                        style = 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-900 dark:text-blue-200 font-semibold';
                      }
                      if (showQuizResults) {
                        if (oIdx === q.correctIndex) {
                          style = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                        } else if (isSelected && !isCorrect) {
                          style = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200';
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => handleSelectAnswer(qIdx, oIdx)}
                          className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {showQuizResults && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 p-3 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/60 leading-relaxed">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Accuracy & Limitations Reminder */}
      <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 p-5 flex items-start gap-3.5 text-xs text-rose-950 dark:text-rose-200">
        <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-sm">Critical Notice on AI Limitations & Hallucinations</span>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
            Language models operate through statistical word prediction rather than conscious understanding or empirical fact verification. Even the most advanced models can output fluent, confident statements that are factually false. Always independently verify dates, citations, medical instructions, and mathematical calculations generated by AI.
          </p>
        </div>
      </div>
    </div>
  );
};
