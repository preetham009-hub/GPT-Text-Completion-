export type OutputLength = 'short' | 'medium' | 'long';
export type CreativityLevel = 'predictable' | 'balanced' | 'creative';
export type OutputCount = 1 | 2 | 3;

export interface GenerationSettings {
  length: OutputLength;
  creativity: CreativityLevel;
  numOutputs: OutputCount;
  temperature: number;
  maxOutputTokens: number;
  model: string;
}

export interface CompletionItem {
  id: string;
  continuation: string;
  fullText: string;
  estimatedTokens: number;
}

export interface EducationalExplanation {
  promptAnalysis: string;
  continuationTopic: string;
  characteristics: string;
  suggestions: string;
}

export interface GenerationResult {
  id: string;
  prompt: string;
  completions: CompletionItem[];
  settings: GenerationSettings;
  explanation?: EducationalExplanation;
  timestamp: string;
}

export interface ComparisonItem {
  id: string;
  prompt: string;
  continuation: string;
  fullText: string;
  estimatedTokens: number;
  status: 'success' | 'error';
  error?: string;
}

export interface ComparisonResult {
  results: ComparisonItem[];
  comparisonAnalysis: string;
  settings: GenerationSettings;
  timestamp: string;
}

export interface TokenItem {
  id: number;
  text: string;
  length: number;
  isWhitespace: boolean;
}

export interface TokenCandidate {
  token: string;
  probability: number;
  rationale: string;
}

export interface TokenAnalysis {
  text: string;
  tokenCount: number;
  tokens: TokenItem[];
  candidates: TokenCandidate[];
}

export interface PromptExample {
  id: string;
  category: 'Story Writing' | 'Technology' | 'Education' | 'Everyday Life' | 'Creative Writing' | 'Science';
  prompt: string;
  description: string;
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  summary: string;
  content: string[];
  analogy: string;
  takeaway: string;
  practicalExample?: {
    label: string;
    before: string;
    after: string;
    explanation: string;
  };
}
