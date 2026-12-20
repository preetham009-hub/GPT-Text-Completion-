export interface GlossaryTerm {
  id: string;
  term: string;
  category: 'Core Concepts' | 'Architecture' | 'Generation Controls' | 'Safety & Limits';
  simpleDefinition: string;
  analogy: string;
  example: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'term-prompt',
    term: 'Prompt',
    category: 'Core Concepts',
    simpleDefinition: 'The starting text, question, or instruction you provide to the AI model to begin text completion.',
    analogy: 'Like the opening sentence of a conversation or the first musical note in an improvised melody.',
    example: '"Once upon a time in a quiet forest..." or "Explain photosynthesis in two sentences:"',
  },
  {
    id: 'term-token',
    term: 'Token',
    category: 'Core Concepts',
    simpleDefinition: 'A bite-sized chunk of text (a single letter, punctuation mark, or common word) that the model reads and processes as an integer ID.',
    analogy: 'Individual LEGO bricks that snap together to build complete words and sentences.',
    example: 'The word "unbelievable" is often split into 3 tokens: "un", "believ", and "able".',
  },
  {
    id: 'term-next-token',
    term: 'Next-Token Prediction',
    category: 'Architecture',
    simpleDefinition: 'The core process of generative models: calculating the statistical probability of what single token should come next after all preceding tokens.',
    analogy: 'An ultra-smart smartphone autocomplete that understands entire books and storylines.',
    example: 'Given "The cat sat on the...", the model calculates high probabilities for "mat", "floor", and "couch".',
  },
  {
    id: 'term-transformer',
    term: 'Transformer',
    category: 'Architecture',
    simpleDefinition: 'A neural network architecture introduced by Google researchers in 2017 that uses self-attention to process all words in a prompt simultaneously.',
    analogy: 'A conductor who can listen to all instruments in an orchestra at once instead of one instrument at a time.',
    example: 'Both OpenAI\'s GPT models and Google\'s Gemini models are built on Transformer architecture.',
  },
  {
    id: 'term-context-window',
    term: 'Context Window',
    category: 'Architecture',
    simpleDefinition: 'The maximum amount of text (prompt + output tokens) that the model can keep in memory at one time while generating.',
    analogy: 'A student\'s desk space: you can only spread out so many open notebook pages before you have to pack some away.',
    example: 'If your prompt is 1,000 tokens and the model limit is 4,000 tokens, the model can generate up to 3,000 tokens of continuation.',
  },
  {
    id: 'term-self-attention',
    term: 'Self-Attention',
    category: 'Architecture',
    simpleDefinition: 'The mechanism that allows the model to connect related words across distant parts of a sentence regardless of where they sit.',
    analogy: 'Shining a spotlight between pronouns and nouns (e.g. connecting "it" with "the bicycle" three lines earlier).',
    example: 'In "The trophy didn\'t fit in the suitcase because it was too large", attention connects "it" to "trophy".',
  },
  {
    id: 'term-temperature',
    term: 'Temperature',
    category: 'Generation Controls',
    simpleDefinition: 'A mathematical parameter that controls how strictly the model chooses top-ranked tokens versus adventurous, less probable alternatives.',
    analogy: 'A cooking spice dial: 0 is mild and predictable; higher values add creative flair but risk overpowering the dish.',
    example: 'Temp 0.2 almost always chooses "mat" after "cat sat on the"; Temp 1.2 might choose "windowsill" or "moonbeam".',
  },
  {
    id: 'term-output-length',
    term: 'Output Length (Max Tokens)',
    category: 'Generation Controls',
    simpleDefinition: 'The hard upper limit on how many tokens the AI is permitted to generate before stopping.',
    analogy: 'A word count limit on an essay or a timer on a speech.',
    example: 'Setting Short (~64 tokens) stops the model after 1–2 sentences; Long (~320 tokens) allows a detailed multi-paragraph narrative.',
  },
  {
    id: 'term-stop-token',
    term: 'End-of-Sequence Token (EOS)',
    category: 'Generation Controls',
    simpleDefinition: 'A special invisible token that tells the model the thought, story, or answer is naturally finished.',
    analogy: 'The final period at the end of a book or the "The End" title card in a movie.',
    example: 'When the model finishes answering a brief question, it generates `<EOS>` and stops even if max tokens remain.',
  },
  {
    id: 'term-autoregressive',
    term: 'Autoregressive',
    category: 'Architecture',
    simpleDefinition: 'A generation method where previous output tokens become the new input context for generating the subsequent token in a continuous loop.',
    analogy: 'Laying train tracks one sleeper at a time directly in front of the advancing locomotive.',
    example: 'Prompt -> Token 1 -> [Prompt + Token 1] -> Token 2 -> [Prompt + Token 1 + Token 2] -> Token 3.',
  },
  {
    id: 'term-hallucination',
    term: 'Hallucination',
    category: 'Safety & Limits',
    simpleDefinition: 'When a language model produces fluent, convincing text containing false, fabricated, or unverified claims.',
    analogy: 'A confident storyteller who invents historical dates on the spot without realizing they are incorrect.',
    example: 'Inventing a fake court case or attributing a famous quotation to the wrong historical figure.',
  },
  {
    id: 'term-bias',
    term: 'Model Bias',
    category: 'Safety & Limits',
    simpleDefinition: 'Unintended societal stereotypes or skewed viewpoints present in training text that surface in the generated completions.',
    analogy: 'A mirror reflecting the imperfect, biased literature written throughout human history.',
    example: 'Assuming certain professions belong to a specific gender or culture because historical training data reflected that pattern.',
  },
];
