import { PromptExample } from '../types';

export const PROMPT_EXAMPLES: PromptExample[] = [
  // Story Writing
  {
    id: 'story-1',
    category: 'Story Writing',
    prompt: 'Once upon a time in a quiet village surrounded by misty mountains,',
    description: 'Classic fairytale narrative hook setting a gentle, atmospheric opening.',
  },
  {
    id: 'story-2',
    category: 'Story Writing',
    prompt: 'The lighthouse keeper noticed a strange green flicker across the stormy ocean,',
    description: 'Mystery opening that invites suspense and curious plot developments.',
  },
  {
    id: 'story-3',
    category: 'Story Writing',
    prompt: 'Deep inside the ancient forest, a hidden door carved into a giant redwood',
    description: 'Fantasy adventure starter that prompts an exploratory discovery.',
  },

  // Technology
  {
    id: 'tech-1',
    category: 'Technology',
    prompt: 'Artificial Intelligence can help students learn by',
    description: 'Positive framing exploring educational applications of AI.',
  },
  {
    id: 'tech-2',
    category: 'Technology',
    prompt: 'Python is a popular programming language because',
    description: 'Direct explanatory prompt prompting technical rationale and clarity.',
  },
  {
    id: 'tech-3',
    category: 'Technology',
    prompt: 'The future of clean renewable energy relies heavily on',
    description: 'Forward-looking prompt on modern engineering and green infrastructure.',
  },

  // Education
  {
    id: 'edu-1',
    category: 'Education',
    prompt: 'When learning a new language, the most effective daily practice is',
    description: 'Pedagogical advice prompt testing practical instructional output.',
  },
  {
    id: 'edu-2',
    category: 'Education',
    prompt: 'Reading books regularly transforms how the human brain thinks by',
    description: 'Cognitive growth prompt exploring the benefits of deep reading.',
  },
  {
    id: 'edu-3',
    category: 'Education',
    prompt: 'A good science teacher does not merely give answers, but instead',
    description: 'Inspiring educational philosophy prompt about curiosity and guidance.',
  },

  // Everyday Life
  {
    id: 'life-1',
    category: 'Everyday Life',
    prompt: 'On a peaceful Sunday morning, brewing a warm cup of coffee feels like',
    description: 'Sensory everyday reflection exploring cozy, mindful imagery.',
  },
  {
    id: 'life-2',
    category: 'Everyday Life',
    prompt: 'The secret to building lasting daily habits is starting with',
    description: 'Actionable lifestyle and self-improvement prompt.',
  },
  {
    id: 'life-3',
    category: 'Everyday Life',
    prompt: 'Walking through a bustling farmers market, the sights and smells of',
    description: 'Descriptive narrative of community, fresh produce, and local culture.',
  },

  // Creative Writing
  {
    id: 'creative-1',
    category: 'Creative Writing',
    prompt: 'If humans could communicate with ocean whales, the first question we should ask is',
    description: 'Whimsical thought experiment touching on consciousness and nature.',
  },
  {
    id: 'creative-2',
    category: 'Creative Writing',
    prompt: 'The clock in the antique shop did not measure minutes; instead, it ticked away',
    description: 'Poetic, surreal metaphor inviting philosophical imagination.',
  },
  {
    id: 'creative-3',
    category: 'Creative Writing',
    prompt: 'Shadows whispered secrets to the moonlight whenever the city fell completely asleep,',
    description: 'Lyrical nighttime fantasy exploring vivid personification.',
  },

  // Science
  {
    id: 'sci-1',
    category: 'Science',
    prompt: 'If astronomers discovered liquid water beneath the icy crust of Europa,',
    description: 'Astrophysics hypothesis exploring potential extraterrestrial biosignatures.',
  },
  {
    id: 'sci-2',
    category: 'Science',
    prompt: 'Photosynthesis is essential to Earth\'s biosphere because it converts',
    description: 'Foundational biology explanation of solar energy and oxygen production.',
  },
  {
    id: 'sci-3',
    category: 'Science',
    prompt: 'Gravity bends both space and time around massive cosmic bodies, meaning that',
    description: 'Relativity concept prompt introducing gravitational time dilation.',
  },
];

export const CATEGORIES = [
  'Story Writing',
  'Technology',
  'Education',
  'Everyday Life',
  'Creative Writing',
  'Science',
] as const;

export function getRandomPrompt(): PromptExample {
  const randomIndex = Math.floor(Math.random() * PROMPT_EXAMPLES.length);
  return PROMPT_EXAMPLES[randomIndex];
}
