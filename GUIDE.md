# GPT Text Completion Playground - Educational Guide

Welcome to the **GPT Text Completion Playground**! This application is designed to teach beginners and students how generative language models predict and complete text from starting prompts.

---

## 1. Project Overview

- **Core Goal**: Demonstrate how GPT-style autoregressive language models take starting text ("prompts") and generate natural continuations token by token.
- **Underlying Engine**: Powered by **Google Gemini** (`gemini-3.8-flash` with resilient fallback to `gemini-3.1-flash-lite`).
- **Architecture Note**: Explains that Gemini is a modern *GPT-style* (Generative Pre-trained Transformer) language model alternative developed by Google, operating on the same fundamental principles of attention context and next-token prediction.

---

## 2. Key Features

1. **Text Completion Playground**:
   - Single-prompt interactive generation with customizable token limits and temperatures.
   - **Separated View**: Clearly delineates the original starting prompt from the AI-generated continuation so students can see where human guidance ends and AI generation begins.
   - **Full Combined View**: Shows how the prompt and continuation merge into one continuous story or essay.
   - **Educational Result Explanations**: Generates a beginner-friendly analysis breaking down the prompt premise, continuation topic, observable characteristics, and steering tips.
   - One-click copy, regeneration, and variation tabs (1, 2, or 3 simultaneous outputs).

2. **Prompt Comparison Workspace**:
   - Compare 2 or 3 prompts concurrently (e.g. Tone shifts, Specificity differences, Perspective changes).
   - Generates side-by-side completions with an AI-generated comparative summary analyzing tone, topic, specificity, and style.
   - Independent failure recovery (if one prompt errors, successful outputs remain visible).

3. **Token Lab & Next-Token Predictor**:
   - Visual tokenizer breaking sentences into color-coded token tiles with unique IDs and character lengths.
   - Real-time candidate probability distribution showing likely next tokens.
   - **Live Temperature Simulator**: Interactive slider showing how temperature mathematically reshapes the probability curve (low temperature = predictable/greedy; high temperature = adventurous/creative).
   - **5-Step Visual Generation Diagram**: `User Prompt → Model Processes Context → Predicts Next Token → Continues Generating → Final Text`.

4. **Curated Prompt Library**:
   - Categorized into: *Story Writing*, *Technology*, *Education*, *Everyday Life*, *Creative Writing*, and *Science*.
   - Includes "Try a Random Prompt" for instant inspiration.

5. **Beginner AI Curriculum ("Learn How AI Generates Text")**:
   - 8 lessons with plain-English explanations, real-world analogies, and key takeaways:
     1. What is a language model?
     2. What is a prompt?
     3. What is a token?
     4. What is next-token prediction?
     5. How does a Transformer use context?
     6. What is temperature?
     7. Why can the same prompt produce different results?
     8. What are the limitations of AI-generated text?
   - Architectural comparison between GPT and Gemini.
   - Transparent accuracy & hallucinations disclaimer.

6. **Recent Generation History**:
   - Preserves prompts, outputs, settings, and timestamps in local browser storage (`localStorage`).
   - One-click reopen, reuse prompt, copy text, individual deletion, and clear all.

7. **Visual Polish & Ergonomics**:
   - Light and dark mode with persistent user preference.
   - WCAG AA contrast compliance and responsive layout for mobile and desktop.
   - Anti-slop zero-pill typographic discipline.

---

## 3. Technology Stack & File Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons.
- **Backend**: Node.js, Express, Vite development middleware (`tsx server.ts`).
- **AI SDK**: Official `@google/genai` TypeScript SDK on the server with telemetry headers.

### File Structure:
```
├── server.ts                    # Express server, Gemini API endpoints, fallback logic
├── package.json                 # Dependencies and dev/start/build scripts
├── vite.config.ts               # Vite configuration with Tailwind CSS v4 plugin
├── index.html                   # HTML entry point with synchronized title and fonts
├── metadata.json                # AI Studio capabilities and app title
├── src/
│   ├── main.tsx                 # React DOM mount point
│   ├── App.tsx                  # Root application state & tab orchestration
│   ├── types.ts                 # TypeScript type definitions
│   ├── index.css                # Tailwind CSS v4 setup and typography
│   ├── data/
│   │   ├── prompts.ts           # 6-category prompt library & random picker
│   │   └── lessons.ts           # 8 beginner AI lessons with analogies
│   └── components/
│       ├── Navbar.tsx           # 3-zone header contract, theme toggle, nav links
│       ├── SettingsPanel.tsx    # Length, temperature, and variation controls
│       ├── PromptLibrary.tsx    # Categorized clickable example prompts
│       ├── OutputCard.tsx       # Prompt/continuation separation & explanations
│       ├── CompareWorkspace.tsx # Multi-prompt comparison lab & comparative analysis
│       ├── TokenLab.tsx         # Interactive tokenizer & temperature probability slider
│       ├── LearningSection.tsx  # 8 lessons & Gemini-GPT architecture explainer
│       └── HistoryDrawer.tsx    # Local history drawer with reopen and clear
```

---

## 4. API Endpoints

- `POST /api/complete`: Generates text continuations for a prompt with specified length and temperature + educational explanation.
- `POST /api/compare`: Generates completions for 2–3 prompts concurrently + comparative style analysis.
- `POST /api/tokenize`: Returns estimated token segmentation and candidate next-token probabilities.
- `GET /api/health`: Health status, active model, and API key readiness check.

---

## 5. Security & Reliability

- **API Key Secrecy**: The `GEMINI_API_KEY` is accessed exclusively in `server.ts` via server-side environment secrets. It is never exposed to the client bundle or browser network tabs.
- **Input Validation**: Prompts are validated, sanitized, and trimmed to 1,000 characters to prevent buffer overflow or malformed payloads.
- **Resilient Fallback**: Automatic exponential backoff and dual-model redundancy (`gemini-3.8-flash` → `gemini-3.1-flash-lite`) if a single model encounters momentary high-demand surges.
- **Local Storage Transparency**: Generation history is saved in the user's browser `localStorage` and never transferred to third-party databases.
