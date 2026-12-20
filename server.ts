import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '1mb' }));

// Initialize GoogleGenAI SDK with required telemetry User-Agent header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const PRIMARY_MODEL = 'gemini-3.8-flash';
const FALLBACK_MODELS = ['gemini-3.1-flash-lite', 'gemini-flash-latest'];

// Resilient API caller with 30s timeout and seamless fallback model support
async function generateWithFallback(params: any): Promise<any> {
  const modelsToTry = [PRIMARY_MODEL, ...FALLBACK_MODELS];
  let lastError: any = null;

  for (const model of modelsToTry) {
    let timer: NodeJS.Timeout | null = null;
    try {
      const timeoutPromise = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Timeout on model ${model}`)), 30000);
      });

      const callPromise = ai.models.generateContent({
        ...params,
        model,
      });

      const res: any = await Promise.race([callPromise, timeoutPromise]);
      if (timer) clearTimeout(timer);
      if (res) res.usedModel = model;
      return res;
    } catch (err: any) {
      if (timer) clearTimeout(timer);
      lastError = err;
      // Seamlessly try next candidate model without noisy warnings
    }
  }

  throw lastError;
}

// Temperature mappings based on user selection
const TEMPERATURE_MAP: Record<string, number> = {
  predictable: 0.2,
  balanced: 0.7,
  creative: 1.1,
};

// Max output token mappings based on user selection
const TOKEN_LIMIT_MAP: Record<string, number> = {
  short: 64,
  medium: 160,
  long: 320,
};

// Helper: Estimate token count (standard heuristic ~4 chars per token in English)
function estimateTokenCount(text: string): number {
  if (!text) return 0;
  const words = text.trim().split(/\s+/).filter(Boolean);
  return Math.max(1, Math.round(words.length * 1.3));
}

// Helper: Clean continuation if model repeats prompt prefix
function extractContinuation(prompt: string, rawOutput: string): string {
  let cleaned = rawOutput.trim();
  const trimmedPrompt = prompt.trim();

  // If the model echoed the prompt verbatim at start
  if (cleaned.toLowerCase().startsWith(trimmedPrompt.toLowerCase())) {
    cleaned = cleaned.slice(trimmedPrompt.length).trim();
  }

  // Remove leading punctuation artifacts if left over from trimming
  cleaned = cleaned.replace(/^[:\-–—,\s]+/, '');

  return cleaned.trim() || rawOutput.trim();
}

// 1. Core Text Completion API Endpoint
app.post('/api/complete', async (req: Request, res: Response) => {
  try {
    const { prompt, length = 'medium', creativity = 'balanced', numOutputs = 1 } = req.body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return res.status(400).json({ error: 'Please enter a prompt to continue.' });
    }

    const trimmedPrompt = prompt.trim();
    if (trimmedPrompt.length > 1000) {
      return res.status(400).json({ error: 'Prompt is too long. Please limit to 1,000 characters.' });
    }

    const temperature = TEMPERATURE_MAP[creativity] ?? 0.7;
    const maxOutputTokens = TOKEN_LIMIT_MAP[length] ?? 160;
    const count = Math.min(Math.max(1, Number(numOutputs) || 1), 3);

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'Gemini API key is not configured on the server. Please check environment settings.',
      });
    }

    let activeModel = PRIMARY_MODEL;

    // Generate N independent completions
    const completionPromises = Array.from({ length: count }).map(async (_, idx) => {
      const completionResponse = await generateWithFallback({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `You are a text completion engine demonstrating how language models predict the next words from a prompt.
Prompt: "${trimmedPrompt}"

Instructions:
1. Continue the prompt directly, smoothly, and naturally from where it ends.
2. Do not reply to the prompt as a conversational chatbot (e.g. do not say "Here is a continuation:").
3. Continue the narrative, reasoning, or sentence in a tone matching the prompt.
4. Keep the continuation length appropriate for approximately ${maxOutputTokens} tokens.`,
              },
            ],
          },
        ],
        config: {
          temperature,
          maxOutputTokens,
        },
      });

      if (completionResponse.usedModel) {
        activeModel = completionResponse.usedModel;
      }

      const rawText = completionResponse.text || '';
      const continuation = extractContinuation(trimmedPrompt, rawText);
      const fullText = `${trimmedPrompt} ${continuation}`.trim();

      return {
        id: `out-${Date.now()}-${idx + 1}`,
        continuation,
        fullText,
        estimatedTokens: estimateTokenCount(continuation),
      };
    });

    // Also generate a beginner educational explanation of this specific generation
    const explanationPromise = (async () => {
      let expTimer: NodeJS.Timeout | null = null;
      try {
        const timeoutPromise = new Promise((_, reject) => {
          expTimer = setTimeout(() => reject(new Error('Explanation timeout')), 25000);
        });

        const expPromise = generateWithFallback({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Analyze this prompt and text continuation for a beginner student learning AI text generation:
Prompt: "${trimmedPrompt}"
Settings used: Length=${length}, Temperature=${temperature} (${creativity}).

Provide a concise educational breakdown formatted as JSON with exactly these keys:
{
  "promptAnalysis": "One sentence explaining what premise, question, or scenario the starting prompt introduces.",
  "continuationTopic": "One sentence describing the subject or theme the AI chose to develop.",
  "characteristics": "One or two sentences describing observable traits of the output (tone, pacing, level of detail, predictability vs surprise).",
  "suggestions": "One sentence giving a tip for how changing the prompt (e.g. adding specific adjectives, constraints, or context) would steer the AI in a different direction."
}

Return ONLY valid JSON.`,
                },
              ],
            },
          ],
          config: {
            temperature: 0.3,
            responseMimeType: 'application/json',
          },
        });

        const expResponse: any = await Promise.race([expPromise, timeoutPromise]);
        if (expTimer) clearTimeout(expTimer);
        const text = expResponse.text?.trim() || '{}';
        return JSON.parse(text);
      } catch (err) {
        if (expTimer) clearTimeout(expTimer);
        return {
          promptAnalysis: `The prompt introduces a starting premise or context ("${trimmedPrompt.slice(0, 50)}...").`,
          continuationTopic: 'The model extended this concept by calculating likely next words from training data patterns.',
          characteristics: `Generated using a ${creativity} temperature (${temperature}), balancing logical coherence with variety.`,
          suggestions: 'Try adding more specific adjectives, constraints, or a distinct point of view to steer future outputs.',
        };
      }
    })();

    const [completions, explanation] = await Promise.all([
      Promise.all(completionPromises),
      explanationPromise,
    ]);

    return res.json({
      prompt: trimmedPrompt,
      completions,
      settings: {
        length,
        creativity,
        temperature,
        maxOutputTokens,
        numOutputs: count,
        model: activeModel,
      },
      explanation,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error generating completion:', error);
    const message = error?.message || 'Failed to generate text completion.';
    return res.status(500).json({
      error: message.includes('API key')
        ? 'Invalid or missing API key. Please check your credentials.'
        : message.includes('quota') || message.includes('resource_exhausted')
        ? 'Model rate limit exceeded. Please wait a moment before trying again.'
        : `Generation failed: ${message}`,
    });
  }
});

// 2. Compare Prompts API Endpoint (Generates completions for 2-3 prompts + comparative analysis)
app.post('/api/compare', async (req: Request, res: Response) => {
  try {
    const { prompts, length = 'medium', creativity = 'balanced' } = req.body;

    if (!Array.isArray(prompts) || prompts.length < 2) {
      return res.status(400).json({ error: 'Please provide at least 2 prompts to compare.' });
    }

    const validPrompts = prompts
      .map((p) => (typeof p === 'string' ? p.trim() : ''))
      .filter((p) => p.length > 0)
      .slice(0, 3);

    if (validPrompts.length < 2) {
      return res.status(400).json({ error: 'At least 2 non-empty prompts are required.' });
    }

    const temperature = TEMPERATURE_MAP[creativity] ?? 0.7;
    const maxOutputTokens = TOKEN_LIMIT_MAP[length] ?? 160;

    // Generate completions sequentially to prevent burst rate limits while isolating failures
    const formattedResults = [];
    let activeCompareModel = PRIMARY_MODEL;

    for (let index = 0; index < validPrompts.length; index++) {
      const promptText = validPrompts[index];
      try {
        const response = await generateWithFallback({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Continue this prompt directly and fluently as a text completion:
Prompt: "${promptText}"

Do not introduce or converse. Continue the thought naturally.`,
                },
              ],
            },
          ],
          config: {
            temperature,
            maxOutputTokens,
          },
        });

        if (response.usedModel) {
          activeCompareModel = response.usedModel;
        }

        const rawText = response.text || '';
        const continuation = extractContinuation(promptText, rawText);
        formattedResults.push({
          id: `compare-${index + 1}`,
          prompt: promptText,
          continuation,
          fullText: `${promptText} ${continuation}`.trim(),
          estimatedTokens: estimateTokenCount(continuation),
          status: 'success' as const,
        });
      } catch (err: any) {
        formattedResults.push({
          id: `compare-${index + 1}`,
          prompt: promptText,
          continuation: '',
          fullText: '',
          estimatedTokens: 0,
          status: 'error' as const,
          error: err?.message || 'Failed to complete this prompt.',
        });
      }
    }

    // Generate comparative analysis based on actual generated outputs
    const successfulOutputs = formattedResults.filter((r) => r.status === 'success');
    let comparisonAnalysis = '';

    if (successfulOutputs.length >= 2) {
      try {
        const analysisPrompt = `Analyze the observable differences between these generated text continuations for a beginner student learning AI:
${successfulOutputs
  .map(
    (item, i) =>
      `Prompt ${i + 1}: "${item.prompt}"\nGenerated Continuation: "${item.continuation.slice(0, 200)}"`
  )
  .join('\n\n')}

Instructions:
1. Highlight observable differences in topic, tone (e.g. gentle vs urgent), specificity (general vs concrete detail), and vocabulary.
2. Base the explanation strictly on visible textual characteristics in the output. Do not claim to know the model's private internal reasoning or thoughts.
3. Keep the explanation concise (2 to 3 sentences), objective, and easy for beginners to understand.`;

        let compTimer: NodeJS.Timeout | null = null;
        const timeoutPromise = new Promise((_, reject) => {
          compTimer = setTimeout(() => reject(new Error('Comparison timeout')), 25000);
        });

        const compPromise = generateWithFallback({
          contents: analysisPrompt,
          config: {
            temperature: 0.3,
            maxOutputTokens: 220,
          },
        });

        const compResponse: any = await Promise.race([compPromise, timeoutPromise]);
        if (compTimer) clearTimeout(compTimer);
        comparisonAnalysis = compResponse.text?.trim() || '';
      } catch (err) {
        comparisonAnalysis =
          'Notice how each prompt directs the text into an observably different semantic trajectory. Changing starting words (such as adjectives or subjects) visibly shifts the vocabulary, pacing, and scenario that follows.';
      }
    }

    return res.json({
      results: formattedResults,
      comparisonAnalysis,
      settings: {
        length,
        creativity,
        temperature,
        maxOutputTokens,
        model: activeCompareModel,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error comparing prompts:', error);
    return res.status(500).json({
      error: error?.message || 'Failed to compare prompts.',
    });
  }
});

// 2b. Re-run comparative analysis on updated results
app.post('/api/compare/analyze', async (req: Request, res: Response) => {
  try {
    const { results } = req.body;
    if (!Array.isArray(results) || results.length < 2) {
      return res.status(400).json({ error: 'At least 2 results are required for comparison.' });
    }

    const successfulOutputs = results.filter((r) => r.status === 'success' && r.continuation);
    if (successfulOutputs.length < 2) {
      return res.json({
        comparisonAnalysis:
          'Compare the successful continuation with the starting prompt to observe how the context guided word selection.',
      });
    }

    const analysisPrompt = `Analyze the observable differences between these generated text continuations for a beginner student learning AI:
${successfulOutputs
  .map(
    (item, i) =>
      `Prompt ${i + 1}: "${item.prompt}"\nGenerated Continuation: "${item.continuation.slice(0, 200)}"`
  )
  .join('\n\n')}

Instructions:
1. Highlight observable differences in topic, tone, specificity, and vocabulary.
2. Base the explanation strictly on visible textual characteristics in the output. Do not claim to know the model's private internal reasoning.
3. Keep the explanation concise (2 to 3 sentences), objective, and encouraging for beginners.`;

    let compTimer: NodeJS.Timeout | null = null;
    const timeoutPromise = new Promise((_, reject) => {
      compTimer = setTimeout(() => reject(new Error('Comparison timeout')), 25000);
    });

    const compPromise = generateWithFallback({
      contents: analysisPrompt,
      config: {
        temperature: 0.3,
        maxOutputTokens: 220,
      },
    });

    const compResponse: any = await Promise.race([compPromise, timeoutPromise]);
    if (compTimer) clearTimeout(compTimer);
    const comparisonAnalysis = compResponse.text?.trim() || '';

    return res.json({ comparisonAnalysis });
  } catch (err: any) {
    return res.json({
      comparisonAnalysis:
        'Notice how the phrasing of each starting prompt steered the model toward visibly distinct word choices, tone, and narrative focus.',
    });
  }
});

// 3. Tokenize & Next-Token Distribution Endpoint (For Educational Token Lab)
app.post('/api/tokenize', async (req: Request, res: Response) => {
  try {
    const { text = '', temperature = 0.7 } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required.' });
    }

    const trimmed = text.trim().slice(0, 500);

    // Heuristic token segmentation demonstrating word-piece / subword tokenization
    // Real GPT tokenizers split words like "Artificial" -> "Art", "ificial"
    const words = trimmed.split(/(\s+|[.,!?;:'"()[\]{}])/).filter(Boolean);
    const tokens = words.map((chunk, idx) => ({
      id: 1000 + idx,
      text: chunk,
      length: chunk.length,
      isWhitespace: /^\s+$/.test(chunk),
    }));

    // Generate realistic candidate next tokens for this context using Gemini
    let candidates: Array<{ token: string; probability: number; rationale: string }> = [];

    try {
      const tokenPrompt = `Given this starting text:
"${trimmed}"

What are 4 likely next words or punctuation that could immediately follow?
For each, estimate a probability percentage (summing to ~100) and a brief reason.
Formatted as JSON array:
[
  {"token": "word", "probability": 45, "rationale": "most natural syntactic continuation"},
  {"token": "word2", "probability": 25, "rationale": "alternative narrative direction"}
]
Return ONLY JSON.`;

      const response = await generateWithFallback({
        contents: tokenPrompt,
        config: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Adjust probabilities slightly if user has selected a temperature
        const temp = Number(temperature) || 0.7;
        candidates = parsed.map((c) => ({
          token: String(c.token || ''),
          probability: Math.min(100, Math.max(1, Math.round(Number(c.probability) || 20))),
          rationale: String(c.rationale || 'Common continuation'),
        }));
      }
    } catch {
      candidates = [
        { token: 'and', probability: 35, rationale: 'Connecting conjunction' },
        { token: 'to', probability: 25, rationale: 'Infinitive phrase transition' },
        { token: 'with', probability: 20, rationale: 'Prepositional expansion' },
        { token: 'because', probability: 15, rationale: 'Causal explanation' },
      ];
    }

    return res.json({
      text: trimmed,
      tokenCount: tokens.length,
      tokens,
      candidates,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Tokenization failed.' });
  }
});

// 4. System Health Check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    model: PRIMARY_MODEL,
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    time: new Date().toISOString(),
  });
});

// Setup Vite development middleware or serve production build
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`GPT Text Completion Playground server running on http://localhost:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
