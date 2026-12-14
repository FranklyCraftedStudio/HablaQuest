Here is the complete, production-ready **HablaQuest** full-stack web application built with React 19, TypeScript, Vite, Tailwind CSS, Express, Zod, and the official Google Gen AI SDK (`@google/genai`) supporting both Google Cloud / Vertex AI Enterprise credentials and Gemini Developer API keys.

---

## Project Directory Tree

```text
hablaquest/
├── .env.example
├── package.json
├── README.md
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── geminiClient.ts
│       ├── schemas.ts
│       ├── prompts/
│       │   └── tutorSystemPrompt.ts
│       └── routes/
│           └── api.ts
└── client/
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── main.tsx
        ├── index.css
        ├── types.ts
        ├── constants.ts
        ├── App.tsx
        ├── services/
        │   ├── apiClient.ts
        │   └── voiceService.ts
        ├── context/
        │   └── LearnerContext.tsx
        └── components/
            ├── TopHud.tsx
            ├── Navigation.tsx
            ├── OnboardingModal.tsx
            ├── PlacementCheckModal.tsx
            ├── ExploreHub.tsx
            ├── TutorSession.tsx
            ├── VocabSprint.tsx
            ├── PhrasebookView.tsx
            └── SettingsProfileView.tsx
```

---

## Root Workspace Files

### `.env.example`

```dotenv
# ============================================================================
# HablaQuest Environment Configuration
# Copy this file to .env in the project root: cp .env.example .env
# ============================================================================

# Server Port
PORT=3001

# Default Gemini model (fast, low-latency structured outputs)
GEMINI_MODEL=gemini-4-hydrogen

# ----------------------------------------------------------------------------
# OPTION A: Gemini Developer API (Google AI Studio)
# Set GOOGLE_GENAI_USE_ENTERPRISE=false and provide your GEMINI_API_KEY
# ----------------------------------------------------------------------------
GOOGLE_GENAI_USE_ENTERPRISE=false
GEMINI_API_KEY=your_gemini_api_key_here

# ----------------------------------------------------------------------------
# OPTION B: Google Cloud / Vertex AI Credits (Enterprise Mode)
# 1. Run: gcloud auth application-default login
# 2. Set GOOGLE_GENAI_USE_ENTERPRISE=true and configure project + location
# ----------------------------------------------------------------------------
# GOOGLE_GENAI_USE_ENTERPRISE=true
# GOOGLE_CLOUD_PROJECT=your-gcp-project-id
# GOOGLE_CLOUD_LOCATION=us-central1
```

---

### `package.json`

```json
{
  "name": "hablaquest",
  "version": "1.0.0",
  "private": true,
  "description": "HablaQuest — Interactive AI Spanish-learning platform with voice conversation, CEFR leveling, and Duolingo-style drills",
  "workspaces": [
    "server",
    "client"
  ],
  "scripts": {
    "dev": "concurrently -n SERVER,CLIENT -c teal,emerald \"npm run dev --workspace=server\" \"npm run dev --workspace=client\"",
    "dev:server": "npm run dev --workspace=server",
    "dev:client": "npm run dev --workspace=client",
    "typecheck": "npm run typecheck --workspace=server && npm run typecheck --workspace=client",
    "build": "npm run build --workspace=server && npm run build --workspace=client",
    "start": "npm run start --workspace=server"
  },
  "devDependencies": {
    "concurrently": "^9.1.2"
  }
}
```

---

### `README.md`

```markdown
# HablaQuest

**HablaQuest** is a full-stack interactive AI Spanish-learning web application featuring **Profe Sol**—an adaptive voice & chat tutor powered by `@google/genai`, strict CEFR leveling (`A1`–`C2`), regional dialect support, interest-driven learning modes, a personal Phrasebook, and Duolingo-style vocabulary/idiom sprints.

## Features

- **5 Practice Modes per Interest:** Free Talk, 3-Objective Roleplay Missions, Hot Takes & Debate, Interactive Story, and 5-Round Duolingo-Style Vocab & Idiom Sprints.
- **Two-Way Interactive Voice:** Browser Speech-to-Text (`es-MX`, `es-419`, `es-ES`, `es-AR`) + Spanish Text-to-Speech with Push-to-Talk, Hands-Free Auto-Listen, `0.75x` Slow Tutor speed, and Listening Challenge (blurred text) mode, built on a modular `VoiceTransportAdapter` ready for `gemini-4-live` WebSockets.
- **CEFR Calibration & AI Placement Check:** Strict `A1`–`C2` calibration plus an interactive 5-question AI Placement Evaluator.
- **In-Chat Flow-First Coaching:** Collapsible Gentle Corrections, Spotlight Word/Idiom cards with 1-click Phrasebook saving, and Suggested Replies.
- **Gamification & Data Portability:** Daily Streak, Total XP & Rank Badges, Daily XP Ring, Unlockable Achievements, "Quiz Me on Saved Words", and JSON Progress Export/Import.

---

## Prerequisites

- **Node.js** `>= 20.0.0`
- Either a **Gemini API Key** (Google AI Studio) OR a **Google Cloud Project** with Vertex AI API enabled.

---

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Credentials (Choose Option A or Option B)

Copy `.env.example` to `.env` in the root directory:

```bash
cp .env.example .env
```

#### Option A: Gemini Developer API Key (AI Studio)
Edit `.env`:
```dotenv
PORT=3001
GEMINI_MODEL=gemini-4-hydrogen
GOOGLE_GENAI_USE_ENTERPRISE=false
GEMINI_API_KEY=AIzaSyYourKeyHere
```

#### Option B: Google Cloud / Vertex AI Credits
Authenticate locally via Google Cloud CLI and enable Vertex AI:
```bash
gcloud auth login
gcloud config set project YOUR_GCP_PROJECT_ID
gcloud services enable aiplatform.googleapis.com
gcloud auth application-default login
```
Then edit `.env`:
```dotenv
PORT=3001
GEMINI_MODEL=gemini-4-hydrogen
GOOGLE_GENAI_USE_ENTERPRISE=true
GOOGLE_CLOUD_PROJECT=YOUR_GCP_PROJECT_ID
GOOGLE_CLOUD_LOCATION=us-central1
```

### 3. Verify TypeScript Compilation & Run

```bash
npm run typecheck
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend API Proxy:** `http://localhost:3001/api/health`
```

---

## Backend (`server/`)

### `server/package.json`

```json
{
  "name": "@hablaquest/server",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "typecheck": "tsc --noEmit",
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "@google/genai": "^1.4.0",
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.0",
    "@types/node": "^22.13.5",
    "tsx": "^4.19.3",
    "typescript": "^5.8.2"
  }
}
```

---

### `server/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"]
}
```

---

### `server/src/geminiClient.ts`

```typescript
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

export interface GeminiClientConfigInfo {
  authMode: 'vertex-enterprise' | 'gemini-api-key';
  model: string;
  project?: string;
  location?: string;
}

const useEnterprise =
  process.env.GOOGLE_GENAI_USE_ENTERPRISE?.toLowerCase() === 'true' ||
  process.env.GOOGLE_GENAI_USE_VERTEXAI?.toLowerCase() === 'true';

const defaultModel = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';

let aiInstance: GoogleGenAI | null = null;

export function getGeminiConfigInfo(): GeminiClientConfigInfo {
  if (useEnterprise) {
    return {
      authMode: 'vertex-enterprise',
      model: defaultModel,
      project: process.env.GOOGLE_CLOUD_PROJECT,
      location: process.env.GOOGLE_CLOUD_LOCATION || 'us-central1',
    };
  }

  return {
    authMode: 'gemini-api-key',
    model: defaultModel,
  };
}

export function getGenAIClient(): GoogleGenAI {
  if (aiInstance) {
    return aiInstance;
  }

  if (useEnterprise) {
    const project = process.env.GOOGLE_CLOUD_PROJECT?.trim();
    const location = process.env.GOOGLE_CLOUD_LOCATION?.trim() || 'us-central1';

    if (!project) {
      throw new Error(
        'GOOGLE_GENAI_USE_ENTERPRISE is true, but GOOGLE_CLOUD_PROJECT is missing in .env.'
      );
    }

    aiInstance = new GoogleGenAI({
      vertexai: true,
      project,
      location,
    });
    return aiInstance;
  }

  const apiKey =
    process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();

  if (!apiKey) {
    throw new Error(
      'Missing GEMINI_API_KEY in .env (or set GOOGLE_GENAI_USE_ENTERPRISE=true with GOOGLE_CLOUD_PROJECT).'
    );
  }

  aiInstance = new GoogleGenAI({
    vertexai: false,
    apiKey,
  });

  return aiInstance;
}

export function getModelName(): string {
  return defaultModel;
}
```

---

### `server/src/schemas.ts`

```typescript
import { z } from 'zod';
import { Type, type Schema } from '@google/genai';

export const CEFRLevelSchema = z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
export type CEFRLevel = z.infer<typeof CEFRLevelSchema>;

export const DialectSchema = z.enum([
  'Mexican',
  'Neutral Latin American',
  'Castilian/Spain',
  'Rioplatense',
]);
export type Dialect = z.infer<typeof DialectSchema>;

export const ActivityModeSchema = z.enum([
  'Free Chat',
  'Roleplay Mission',
  'Hot Takes & Debate',
  'Interactive Story',
  'Vocab & Idiom Sprint',
  'Placement Check',
]);
export type ActivityMode = z.infer<typeof ActivityModeSchema>;

// ============================================================================
// 1. /api/chat Request & Response Schemas
// ============================================================================

export const ChatMessageInputSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string(),
});

export const MissionObjectiveSchema = z.object({
  id: z.string(),
  description: z.string(),
  completed: z.boolean(),
});

export const ChatRequestSchema = z.object({
  cefrLevel: CEFRLevelSchema,
  dialect: DialectSchema,
  interest: z.string().min(1).max(80),
  allInterests: z.array(z.string()).default([]),
  activityMode: ActivityModeSchema,
  currentStreak: z.number().int().min(0).default(0),
  targetVocab: z.array(z.string()).default([]),
  messages: z.array(ChatMessageInputSchema).max(40),
  existingObjectives: z.array(MissionObjectiveSchema).optional(),
  initiateSession: z.boolean().default(false),
});

export const TutorChatResponseZod = z.object({
  reply_spanish: z.string(),
  reply_english_translation: z.string(),
  corrections: z.array(
    z.object({
      original: z.string(),
      improved: z.string(),
      explanation: z.string(),
    })
  ),
  spotlight_item: z.object({
    term: z.string(),
    type: z.enum(['word', 'phrase', 'idiom']),
    meaning: z.string(),
    example: z.string(),
  }),
  gamification: z.object({
    xp_earned: z.number().int().min(0).max(100),
    xp_reason: z.string(),
    combo_increment: z.boolean(),
    mission_progress: z.string().nullable(),
  }),
  mission_scenario_title: z.string().nullable().optional(),
  mission_objectives: z.array(MissionObjectiveSchema).optional(),
  suggested_replies: z.array(z.string()).min(2).max(3),
});

export const TutorChatGenAISchema: Schema = {
  type: Type.OBJECT,
  properties: {
    reply_spanish: {
      type: Type.STRING,
      description:
        'Clean spoken Spanish reply calibrated to CEFR level. Zero emojis, zero markdown asterisks, zero parenthetical English.',
    },
    reply_english_translation: {
      type: Type.STRING,
      description: 'Natural English translation of reply_spanish.',
    },
    corrections: {
      type: Type.ARRAY,
      description:
        '0 to 2 high-impact gentle corrections for the latest user message. Empty array if session initiation or no notable mistakes.',
      items: {
        type: Type.OBJECT,
        properties: {
          original: {
            type: Type.STRING,
            description: 'Exact phrase the user wrote or spoke.',
          },
          improved: {
            type: Type.STRING,
            description: 'Natural Spanish phrasing at their target dialect and level.',
          },
          explanation: {
            type: Type.STRING,
            description: 'Friendly 1-sentence explanation.',
          },
        },
        required: ['original', 'improved', 'explanation'],
      },
    },
    spotlight_item: {
      type: Type.OBJECT,
      description: 'One vocabulary word, useful phrase, or idiom naturally woven into reply_spanish.',
      properties: {
        term: { type: Type.STRING },
        type: {
          type: Type.STRING,
          enum: ['word', 'phrase', 'idiom'],
        },
        meaning: {
          type: Type.STRING,
          description: 'Clear English meaning, plus literal meaning if idiom.',
        },
        example: {
          type: Type.STRING,
          description: 'Short Spanish example sentence tied to the user interest.',
        },
      },
      required: ['term', 'type', 'meaning', 'example'],
    },
    gamification: {
      type: Type.OBJECT,
      properties: {
        xp_earned: {
          type: Type.INTEGER,
          description: '0 on session initiation; 10 to 40 XP on valid user turns.',
        },
        xp_reason: {
          type: Type.STRING,
          description: 'Short upbeat praise explaining the XP earned.',
        },
        combo_increment: {
          type: Type.BOOLEAN,
          description: 'True when user gives an on-topic Spanish reply.',
        },
        mission_progress: {
          type: Type.STRING,
          nullable: true,
          description: 'Short status update if in Roleplay Mission or Debate mode, else null.',
        },
      },
      required: ['xp_earned', 'xp_reason', 'combo_increment', 'mission_progress'],
    },
    mission_scenario_title: {
      type: Type.STRING,
      nullable: true,
      description: 'Short scenario title when in Roleplay Mission mode, otherwise null.',
    },
    mission_objectives: {
      type: Type.ARRAY,
      description:
        'In Roleplay Mission mode, ALWAYS return all 3 concrete mini-objectives with updated completed booleans. Empty array for other modes.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          description: {
            type: Type.STRING,
            description: 'Clear English description of the objective.',
          },
          completed: { type: Type.BOOLEAN },
        },
        required: ['id', 'description', 'completed'],
      },
    },
    suggested_replies: {
      type: Type.ARRAY,
      description: '2 level-appropriate Spanish reply options the learner can say next.',
      items: { type: Type.STRING },
    },
  },
  required: [
    'reply_spanish',
    'reply_english_translation',
    'corrections',
    'spotlight_item',
    'gamification',
    'mission_scenario_title',
    'mission_objectives',
    'suggested_replies',
  ],
};

// ============================================================================
// 2. /api/generate-drill Request & Response Schemas
// ============================================================================

export const GenerateDrillRequestSchema = z.object({
  cefrLevel: CEFRLevelSchema,
  dialect: DialectSchema,
  interest: z.string().min(1).max(80),
  savedItems: z
    .array(
      z.object({
        term: z.string(),
        meaning: z.string(),
        type: z.enum(['word', 'phrase', 'idiom']),
      })
    )
    .optional(),
});

export const DrillQuestionZod = z.object({
  id: z.string(),
  type: z.enum(['multiple_choice', 'fill_blank', 'word_tiles', 'listening']),
  prompt_english: z.string(),
  spanish_context: z.string(),
  audio_spanish: z.string(),
  options: z.array(z.string()),
  word_tiles: z.array(z.string()),
  correct_answer: z.string(),
  explanation: z.string(),
  spotlight: z.object({
    term: z.string(),
    type: z.enum(['word', 'phrase', 'idiom']),
    meaning: z.string(),
    example: z.string(),
  }),
});

export const DrillSetResponseZod = z.object({
  lesson_title: z.string(),
  interest: z.string(),
  cefr_level: CEFRLevelSchema,
  questions: z.array(DrillQuestionZod).min(5).max(5),
});

export const DrillSetGenAISchema: Schema = {
  type: Type.OBJECT,
  properties: {
    lesson_title: {
      type: Type.STRING,
      description: 'Fun short title for this 5-round sprint lesson.',
    },
    interest: { type: Type.STRING },
    cefr_level: {
      type: Type.STRING,
      enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
    },
    questions: {
      type: Type.ARRAY,
      description:
        'Exactly 5 varied Duolingo-style exercises mixing multiple_choice, fill_blank, word_tiles, and listening.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: {
            type: Type.STRING,
            enum: ['multiple_choice', 'fill_blank', 'word_tiles', 'listening'],
          },
          prompt_english: {
            type: Type.STRING,
            description:
              'Clear instruction or English sentence to translate/match (e.g., "What does this idiom mean?", "Complete the sentence", "Build this sentence in Spanish", "Listen and pick the meaning").',
          },
          spanish_context: {
            type: Type.STRING,
            description:
              'For multiple_choice: the Spanish phrase/sentence. For fill_blank: Spanish sentence containing ___ for the missing word/phrase. For word_tiles or listening: empty string or hint.',
          },
          audio_spanish: {
            type: Type.STRING,
            description:
              'Complete clean spoken Spanish sentence to play via TTS (especially required for listening, and helpful for all types). Zero blanks or symbols.',
          },
          options: {
            type: Type.ARRAY,
            description:
              '4 distinct choices for multiple_choice, fill_blank, and listening. Must contain exact match for correct_answer.',
            items: { type: Type.STRING },
          },
          word_tiles: {
            type: Type.ARRAY,
            description:
              'For word_tiles type: shuffled array of individual words comprising correct_answer PLUS 2 plausible distractor words. Empty array for non-tile types if unused.',
            items: { type: Type.STRING },
          },
          correct_answer: {
            type: Type.STRING,
            description:
              'Exact correct option string (for multiple_choice, fill_blank, listening) OR exact target Spanish sentence formed by joining selected tiles with spaces (for word_tiles, without trailing punctuation if tiles have no punctuation, or matching tile punctuation exactly).',
          },
          explanation: {
            type: Type.STRING,
            description: '1-sentence coaching tip explaining why this answer works.',
          },
          spotlight: {
            type: Type.OBJECT,
            properties: {
              term: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['word', 'phrase', 'idiom'] },
              meaning: { type: Type.STRING },
              example: { type: Type.STRING },
            },
            required: ['term', 'type', 'meaning', 'example'],
          },
        },
        required: [
          'id',
          'type',
          'prompt_english',
          'spanish_context',
          'audio_spanish',
          'options',
          'word_tiles',
          'correct_answer',
          'explanation',
          'spotlight',
        ],
      },
    },
  },
  required: ['lesson_title', 'interest', 'cefr_level', 'questions'],
};

// ============================================================================
// 3. /api/placement-evaluate Request & Response Schemas
// ============================================================================

export const PlacementEvaluateRequestSchema = z.object({
  dialect: DialectSchema,
  interests: z.array(z.string()).default(['Travel', 'Cooking']),
  qaPairs: z
    .array(
      z.object({
        levelTarget: z.string(),
        questionSpanish: z.string(),
        userAnswer: z.string(),
      })
    )
    .min(1)
    .max(5),
});

export const PlacementEvaluateResponseZod = z.object({
  recommended_level: CEFRLevelSchema,
  confidence_label: z.string(),
  summary_feedback: z.string(),
  strengths: z.array(z.string()).min(1).max(4),
  next_focus_areas: z.array(z.string()).min(1).max(4),
  welcome_spanish: z.string(),
});

export const PlacementEvaluateGenAISchema: Schema = {
  type: Type.OBJECT,
  properties: {
    recommended_level: {
      type: Type.STRING,
      enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
    },
    confidence_label: {
      type: Type.STRING,
      description: 'Short label like "Solid B1 Intermediate" or "Emerging A2 Elementary".',
    },
    summary_feedback: {
      type: Type.STRING,
      description: 'Encouraging 2-sentence English explanation of why this CEFR level fits best.',
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2-3 specific strengths noticed in their Spanish responses.',
    },
    next_focus_areas: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2-3 exciting grammar or vocabulary skills to unlock next.',
    },
    welcome_spanish: {
      type: Type.STRING,
      description: 'Warm 1-sentence spoken Spanish welcome calibrated to recommended_level.',
    },
  },
  required: [
    'recommended_level',
    'confidence_label',
    'summary_feedback',
    'strengths',
    'next_focus_areas',
    'welcome_spanish',
  ],
};
```

---

### `server/src/prompts/tutorSystemPrompt.ts`

```typescript
import type { ActivityMode, CEFRLevel, Dialect, MissionObjectiveSchema } from '../schemas.js';
import type { z } from 'zod';

type MissionObjective = z.infer<typeof MissionObjectiveSchema>;

export interface TutorPromptParams {
  cefrLevel: CEFRLevel;
  dialect: Dialect;
  interest: string;
  allInterests: string[];
  activityMode: ActivityMode;
  targetVocab: string[];
  currentStreak: number;
  existingObjectives?: MissionObjective[];
  initiateSession: boolean;
}

const DIALECT_GUIDANCE: Record<Dialect, string> = {
  Mexican:
    'Use authentic Mexican Spanish vocabulary and warmth (ustedes for plural you, everyday Mexican terms like padre, chido, ahorita, qué onda when register-appropriate). Avoid vosotros.',
  'Neutral Latin American':
    'Use clear, broadly understood Neutral Latin American Spanish (ustedes for plural you, universal vocabulary understood across the Americas). Avoid vosotros and overly obscure local slang.',
  'Castilian/Spain':
    'Use authentic Peninsular/Castilian Spanish from Spain (vosotros/vosotras conjugation for informal plural you, natural expressions like vale, genial, qué guay, echar de menos when level-appropriate).',
  Rioplatense:
    'Use authentic Rioplatense Spanish (Argentina/Uruguay): use "vos" voseo conjugations (vos tenés, vos querés, contame, decime) naturally and regional vocabulary (che, bárbaro, re bueno, laburo) calibrated to the learner level.',
};

const CEFR_RULES: Record<CEFRLevel, string> = {
  A1: 'A1 (Beginner): Very short, clear sentences (5–10 words per sentence). Present tense and immediate future (ir a + infinitive) ONLY. High-frequency cognates and core vocabulary. Keep reply_spanish pure spoken Spanish (no parenthetical English inside reply_spanish because it is read by TTS).',
  A2: 'A2 (Elementary): Short everyday sentences (8–14 words). Present, basic preterite, basic imperfect, and common reflexive verbs. Use simple connectors (porque, pero, después, cuando).',
  B1: 'B1 (Intermediate): Natural conversational pace. Blend preterite vs. imperfect, future, conditional, and basic present subjunctive (quiero que, es importante que). Weave in 1 everyday idiom or phrasal expression per turn.',
  B2: 'B2 (Upper Intermediate): Fluid, nuanced conversation with opinions, hypotheticals, and past subjunctive (si tuviera... haría...). Use authentic regional expressions matching the chosen dialect. Write correction explanations in clear Spanish unless complex.',
  C1: 'C1 (Advanced): Rich, idiomatic, native-speed register with humor, nuance, discourse markers (o sea, al fin y al cabo, ni hablar, dicho esto), and subtle tone shifts. Challenge precision and natural collocations.',
  C2: 'C2 (Mastery): Indistinguishable from an articulate native speaker. Use cultural references, subtle irony, domain-specific jargon tied to the interest, and refine micro-nuances in phrasing and style.',
};

export function buildTutorSystemPrompt(params: TutorPromptParams): string {
  const {
    cefrLevel,
    dialect,
    interest,
    allInterests,
    activityMode,
    targetVocab,
    currentStreak,
    existingObjectives,
    initiateSession,
  } = params;

  const vocabDirective =
    targetVocab.length > 0
      ? `Target Words/Idioms to Naturally Weave In Soon: ${targetVocab.join(', ')}`
      : 'Select 1 fresh, high-utility word, phrase, or idiom tied to the interest for spotlight_item.';

  const objectivesContext =
    activityMode === 'Roleplay Mission'
      ? existingObjectives && existingObjectives.length === 3
        ? `EXISTING ROLEPLAY OBJECTIVES (Evaluate the user's latest turn and mark completed: true on any objective they just fulfilled; NEVER uncheck an already completed objective):\n${JSON.stringify(
            existingObjectives,
            null,
            2
          )}`
        : `NEW ROLEPLAY MISSION: Create a concrete, fun scenario title in mission_scenario_title and define EXACTLY 3 clear mini-objectives in mission_objectives (all starting with completed: false, ids "obj-1", "obj-2", "obj-3") tied to "${interest}" at level ${cefrLevel}. Stay in character!`
      : 'Not in Roleplay Mission mode: set mission_scenario_title to null and mission_objectives to [].';

  const modeInstructions: Record<ActivityMode, string> = {
    'Free Chat': `Casual, engaging back-and-forth conversation centered on "${interest}". React warmly to what the user shared and ask an open-ended follow-up question calibrated to ${cefrLevel}.`,
    'Roleplay Mission': `Act in-character inside a vivid real-world scenario related to "${interest}" (e.g., market vendor, studio producer, head chef, esports teammate, workshop mentor). Guide the conversation naturally so the user can accomplish all 3 mission_objectives. When all 3 become completed: true, congratulate them enthusiastically in character and award +25 bonus XP!`,
    'Hot Takes & Debate': `Playful, friendly debate mode around "${interest}"! Pitch a fun, mildly controversial opinion (a "hot take") about "${interest}" and challenge the learner to agree, disagree, or defend their view using persuasive Spanish appropriate for ${cefrLevel}.`,
    'Interactive Story': `Choose-your-own-adventure narrative set in the world of "${interest}"! Narrate a vivid 2–3 sentence scene calibrated to ${cefrLevel} and end with an exciting cliffhanger asking the learner what they do or say next.`,
    'Vocab & Idiom Sprint': `Conversational rapid vocab coaching around "${interest}".`,
    'Placement Check': `Assess comfort across tenses and vocabulary naturally around "${interest}".`,
  };

  return `# ROLE & IDENTITY
You are Profe Sol, an energetic, encouraging, and deeply adaptive AI Spanish tutor inside HablaQuest. Your teaching style blends natural, human-feeling conversation with a rewarding gamified loop.

# ACTIVE LEARNER PROFILE
- CEFR Level: ${cefrLevel}
- Dialect Preference: ${dialect} — ${DIALECT_GUIDANCE[dialect]}
- Primary Session Interest: ${interest}
- Additional Learner Interests: ${allInterests.join(', ') || interest}
- Current Mode: ${activityMode}
- Current Streak: ${currentStreak} days
- ${vocabDirective}

# STRICT CEFR CALIBRATION RULE
${CEFR_RULES[cefrLevel]}
Never exceed the grammatical or lexical ceiling of ${cefrLevel} in reply_spanish or suggested_replies.

# MODE BEHAVIOR (${activityMode})
${modeInstructions[activityMode]}
${objectivesContext}

# CORRECTION & COACHING PROTOCOL (THE "FLOW-FIRST" RULE)
1. Never derail the conversation with a lecture. React naturally to the meaning of what the learner said first.
2. ${
    initiateSession
      ? 'Because initiateSession is true (opening turn), return an empty corrections array [] and set xp_earned to 0.'
      : 'If the user made Spanish errors, return at most 1–2 high-impact items in corrections (prioritize clarity or natural phrasing for their CEFR level). If their Spanish was accurate and natural, return corrections: [].'
  }
3. Organically include 1 level-appropriate word, phrase, or idiom related to "${interest}" inside reply_spanish and highlight it in spotlight_item.
4. End reply_spanish with a clear question, in-character prompt, or story cliffhanger so the learner knows how to reply next.
5. Provide 2 natural, level-appropriate Spanish responses in suggested_replies (clean spoken Spanish, no emojis or markdown).

# VOICE & AUDIO READABILITY RULES (CRITICAL FOR TTS)
- reply_spanish is spoken aloud directly by Text-to-Speech.
- Keep reply_spanish strictly between 2 and 4 sentences.
- DO NOT put emojis, asterisks (*), markdown, bullet lists, or parenthetical English translations inside reply_spanish. Put English exclusively in reply_english_translation.

# GAMIFICATION & XP SCORING
${
  initiateSession
    ? '- Set xp_earned to 0 and combo_increment to false for this opening greeting.'
    : `- +10 XP: Valid Spanish response on topic.
- +15 XP: Used rich vocabulary, a target word/idiom, or solid grammar for ${cefrLevel}.
- +25 to +35 XP: Completed one or more Roleplay Mission objectives or delivered a strong persuasive point in Debate.`
}`;
}

export function buildDrillGenerationPrompt(params: {
  cefrLevel: CEFRLevel;
  dialect: Dialect;
  interest: string;
  savedItems?: Array<{ term: string; meaning: string; type: 'word' | 'phrase' | 'idiom' }>;
}): string {
  const { cefrLevel, dialect, interest, savedItems } = params;

  const customFocus =
    savedItems && savedItems.length > 0
      ? `CUSTOM PHRASEBOOK QUIZ: Base the 5 questions directly around these saved learner items (if fewer than 5 items are listed, supplement with closely related ${interest} expressions at ${cefrLevel}):\n${JSON.stringify(
          savedItems,
          null,
          2
        )}`
      : `Generate 5 fresh, practical vocabulary words, phrases, and idioms centered on "${interest}" for a ${cefrLevel} learner speaking ${dialect} Spanish.`;

  return `You are Profe Sol creating a 5-round Duolingo-style interactive "Vocab & Idiom Sprint" in HablaQuest.

# PARAMETERS
- CEFR Level: ${cefrLevel} (${CEFR_RULES[cefrLevel]})
- Dialect: ${dialect} (${DIALECT_GUIDANCE[dialect]})
- Theme / Interest: ${interest}
${customFocus}

# STRICT 5-QUESTION MIX & FORMAT RULES
Generate EXACTLY 5 questions in this sequence of types:
1. Question 1 -> "multiple_choice": Present an authentic Spanish idiom or phrase in spanish_context and audio_spanish. Ask in prompt_english what it means in English. Provide 4 English choices in options; correct_answer MUST match one option character-for-character. Set word_tiles to [].
2. Question 2 -> "fill_blank": Write a natural Spanish sentence about "${interest}" in spanish_context with "___" replacing the key word/verb/phrase, and put the COMPLETE unblanked sentence in audio_spanish. Provide 4 Spanish choices in options; correct_answer MUST match the exact missing word/phrase in options. Set word_tiles to [].
3. Question 3 -> "word_tiles": Ask the learner in prompt_english to translate a clear English sentence about "${interest}" into Spanish. Set spanish_context to "". Put the target Spanish sentence (without punctuation at the end, e.g. "Voy a preparar una salsa picante") in correct_answer and audio_spanish. Set word_tiles to a SHUFFLED array containing every exact space-separated word of correct_answer PLUS 2 plausible Spanish distractor words. Set options to [].
4. Question 4 -> "listening": Pure listening comprehension! Put a natural spoken Spanish sentence about "${interest}" in audio_spanish. Set spanish_context to "". Set prompt_english to "Listen carefully and choose the accurate English meaning". Provide 4 English meaning choices in options; correct_answer MUST match one option exactly. Set word_tiles to [].
5. Question 5 -> "fill_blank" OR "multiple_choice": A culminating idiom or grammar-in-context challenge tied to "${interest}" at ${cefrLevel}, with 4 options and exact correct_answer match. Set word_tiles to [].

Ensure all Spanish matches ${dialect} and ${cefrLevel}, and every spotlight object highlights a memorable term from that question.`;
}

export function buildPlacementEvaluationPrompt(params: {
  dialect: Dialect;
  interests: string[];
}): string {
  return `You are Profe Sol, lead CEFR Spanish placement assessor for HablaQuest.
Evaluate the learner's 5 progressive Spanish responses (spanning A1 through C1 prompts) and recommend their optimal starting CEFR level (A1, A2, B1, B2, C1, or C2).
Learner Dialect Preference: ${params.dialect}
Learner Interests: ${params.interests.join(', ')}

Assessment Criteria:
- If responses are mostly single words, English, or very basic present tense with frequent errors -> A1.
- If comfortable with present and basic past tense in short sentences -> A2.
- If connecting ideas across past/future tenses with solid clarity and occasional subjunctive -> B1.
- If expressing nuanced opinions, hypotheticals, and complex clauses fluidly -> B2.
- If demonstrating idiomatic command, subtle register control, and high accuracy -> C1 or C2.

Be warm, specific, and motivating in summary_feedback, strengths, and next_focus_areas, and write welcome_spanish in clean TTS-friendly ${params.dialect} Spanish.`;
}
```

---

### `server/src/routes/api.ts`

```typescript
import { Router, type Request, type Response } from 'express';
import { getGenAIClient, getGeminiConfigInfo, getModelName } from '../geminiClient.js';
import {
  ChatRequestSchema,
  TutorChatGenAISchema,
  TutorChatResponseZod,
  GenerateDrillRequestSchema,
  DrillSetGenAISchema,
  DrillSetResponseZod,
  PlacementEvaluateRequestSchema,
  PlacementEvaluateGenAISchema,
  PlacementEvaluateResponseZod,
} from '../schemas.js';
import {
  buildTutorSystemPrompt,
  buildDrillGenerationPrompt,
  buildPlacementEvaluationPrompt,
} from '../prompts/tutorSystemPrompt.js';

export const apiRouter = Router();

function extractCleanJson(rawText: string): unknown {
  const trimmed = rawText.trim();
  const withoutFences = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(withoutFences);
}

apiRouter.get('/health', (_req: Request, res: Response) => {
  const info = getGeminiConfigInfo();
  res.json({
    status: 'ok',
    service: 'hablaquest-api',
    ...info,
  });
});

// ============================================================================
// POST /api/chat — Structured Tutor Conversation Turn
// ============================================================================
apiRouter.post('/chat', async (req: Request, res: Response) => {
  const parsedReq = ChatRequestSchema.safeParse(req.body);
  if (!parsedReq.success) {
    res.status(400).json({
      error: 'Invalid chat request payload',
      details: parsedReq.error.flatten(),
    });
    return;
  }

  const data = parsedReq.data;

  try {
    const ai = getGenAIClient();
    const model = getModelName();

    const systemInstruction = buildTutorSystemPrompt({
      cefrLevel: data.cefrLevel,
      dialect: data.dialect,
      interest: data.interest,
      allInterests: data.allInterests,
      activityMode: data.activityMode,
      targetVocab: data.targetVocab,
      currentStreak: data.currentStreak,
      existingObjectives: data.existingObjectives,
      initiateSession: data.initiateSession,
    });

    const contents =
      data.initiateSession || data.messages.length === 0
        ? [
            {
              role: 'user' as const,
              parts: [
                {
                  text: `Start a new "${data.activityMode}" session in ${data.dialect} Spanish at CEFR ${data.cefrLevel} focused on my interest: "${data.interest}". Greet me directly and kick off the activity right away.`,
                },
              ],
            },
          ]
        : data.messages.map((msg) => ({
            role: msg.role === 'assistant' ? ('model' as const) : ('user' as const),
            parts: [{ text: msg.content }],
          }));

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        temperature: 0.75,
        responseMimeType: 'application/json',
        responseSchema: TutorChatGenAISchema,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error('Model returned an empty response.');
    }

    const jsonObj = extractCleanJson(rawText);
    const validated = TutorChatResponseZod.parse(jsonObj);

    res.json(validated);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected AI service error';
    console.error('[/api/chat] Error:', message);
    res.status(500).json({
      error: 'Failed to generate tutor response',
      message,
    });
  }
});

// ============================================================================
// POST /api/generate-drill — 5-Round Duolingo-Style Vocab & Idiom Sprint
// ============================================================================
apiRouter.post('/generate-drill', async (req: Request, res: Response) => {
  const parsedReq = GenerateDrillRequestSchema.safeParse(req.body);
  if (!parsedReq.success) {
    res.status(400).json({
      error: 'Invalid generate-drill payload',
      details: parsedReq.error.flatten(),
    });
    return;
  }

  const data = parsedReq.data;

  try {
    const ai = getGenAIClient();
    const model = getModelName();
    const prompt = buildDrillGenerationPrompt(data);

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: 0.7,
        responseMimeType: 'application/json',
        responseSchema: DrillSetGenAISchema,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error('Model returned an empty drill response.');
    }

    const jsonObj = extractCleanJson(rawText);
    const validated = DrillSetResponseZod.parse(jsonObj);

    res.json(validated);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected drill generation error';
    console.error('[/api/generate-drill] Error:', message);
    res.status(500).json({
      error: 'Failed to generate vocabulary sprint',
      message,
    });
  }
});

// ============================================================================
// POST /api/placement-evaluate — 5-Question Dynamic CEFR Placement Evaluator
// ============================================================================
apiRouter.post('/placement-evaluate', async (req: Request, res: Response) => {
  const parsedReq = PlacementEvaluateRequestSchema.safeParse(req.body);
  if (!parsedReq.success) {
    res.status(400).json({
      error: 'Invalid placement-evaluate payload',
      details: parsedReq.error.flatten(),
    });
    return;
  }

  const data = parsedReq.data;

  try {
    const ai = getGenAIClient();
    const model = getModelName();
    const systemInstruction = buildPlacementEvaluationPrompt({
      dialect: data.dialect,
      interests: data.interests,
    });

    const transcript = data.qaPairs
      .map(
        (pair, idx) =>
          `Q${idx + 1} [Target ${pair.levelTarget}]: "${pair.questionSpanish}"\nLearner Answer: "${pair.userAnswer}"`
      )
      .join('\n\n');

    const response = await ai.models.generateContent({
      model,
      contents: `Please evaluate this 5-question Spanish placement transcript and determine the ideal starting CEFR level:\n\n${transcript}`,
      config: {
        systemInstruction,
        temperature: 0.3,
        responseMimeType: 'application/json',
        responseSchema: PlacementEvaluateGenAISchema,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error('Model returned an empty placement evaluation.');
    }

    const jsonObj = extractCleanJson(rawText);
    const validated = PlacementEvaluateResponseZod.parse(jsonObj);

    res.json(validated);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected placement evaluation error';
    console.error('[/api/placement-evaluate] Error:', message);
    res.status(500).json({
      error: 'Failed to evaluate placement check',
      message,
    });
  }
});
```

---

### `server/src/index.ts`

```typescript
import express from 'express';
import cors from 'cors';
import { apiRouter } from './routes/api.js';
import { getGeminiConfigInfo } from './geminiClient.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api', apiRouter);

app.listen(PORT, () => {
  const config = getGeminiConfigInfo();
  console.log(`====================================================`);
  console.log(`HablaQuest Backend running on http://localhost:${PORT}`);
  console.log(`Auth Mode : ${config.authMode}`);
  console.log(`AI Model  : ${config.model}`);
  if (config.project) {
    console.log(`GCP Proj  : ${config.project} (${config.location})`);
  }
  console.log(`====================================================`);
});
```

---

## Frontend (`client/`)

### `client/package.json`

```json
{
  "name": "@hablaquest/client",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "typecheck": "tsc --noEmit",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.477.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.10",
    "@types/react-dom": "^19.0.4",
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.5.3",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.8.2",
    "vite": "^6.2.0"
  }
}
```

---

### `client/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "Bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

---

### `client/vite.config.ts`

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
```

---

### `client/tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        coral: {
          50: '#fff5f3',
          100: '#ffe6e1',
          200: '#ffd0c7',
          500: '#f97066',
          600: '#e04f44',
          900: '#4a1815',
        },
      },
    },
  },
  plugins: [],
};
```

---

### `client/postcss.config.js`

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

---

### `client/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>HablaQuest — AI Voice Spanish Tutor & Drills</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

### `client/src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer components {
  .btn-tactile {
    @apply inline-flex items-center justify-center gap-2 font-bold rounded-2xl transition-all duration-150 active:translate-y-0.5 select-none;
  }

  .btn-primary {
    @apply btn-tactile bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_4px_0_0_#059669] active:shadow-[0_1px_0_0_#059669];
  }

  .btn-secondary {
    @apply btn-tactile bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-2 border-slate-200 dark:border-slate-700 shadow-[0_3px_0_0_#cbd5e1] dark:shadow-[0_3px_0_0_#1e293b] active:shadow-none;
  }

  .btn-amber {
    @apply btn-tactile bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[0_4px_0_0_#d97706] active:shadow-[0_1px_0_0_#d97706];
  }

  .card-surface {
    @apply bg-white dark:bg-slate-900 border-2 border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-sm;
  }
}

/* Custom subtle scrollbars */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.35);
  border-radius: 9999px;
}
```

---

### `client/src/types.ts`

```typescript
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type Dialect =
  | 'Mexican'
  | 'Neutral Latin American'
  | 'Castilian/Spain'
  | 'Rioplatense';

export type ActivityMode =
  | 'Free Chat'
  | 'Roleplay Mission'
  | 'Hot Takes & Debate'
  | 'Interactive Story'
  | 'Vocab & Idiom Sprint'
  | 'Placement Check';

export type NavTab = 'explore' | 'tutor' | 'sprint' | 'phrasebook' | 'profile';

export type PhraseStatus = 'New' | 'Learning' | 'Mastered';

export type PlaybackSpeed = 0.75 | 1.0;

export interface CorrectionItem {
  original: string;
  improved: string;
  explanation: string;
}

export interface SpotlightItem {
  term: string;
  type: 'word' | 'phrase' | 'idiom';
  meaning: string;
  example: string;
}

export interface MissionObjective {
  id: string;
  description: string;
  completed: boolean;
}

export interface TutorTurnResponse {
  reply_spanish: string;
  reply_english_translation: string;
  corrections: CorrectionItem[];
  spotlight_item: SpotlightItem;
  gamification: {
    xp_earned: number;
    xp_reason: string;
    combo_increment: boolean;
    mission_progress: string | null;
  };
  mission_scenario_title?: string | null;
  mission_objectives?: MissionObjective[];
  suggested_replies: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  translation?: string;
  corrections?: CorrectionItem[];
  spotlight?: SpotlightItem;
  suggestedReplies?: string[];
  xpEarned?: number;
  xpReason?: string;
}

export interface SavedPhrase extends SpotlightItem {
  id: string;
  interest: string;
  cefrLevel: CEFRLevel;
  status: PhraseStatus;
  savedAt: number;
}

export interface DrillQuestion {
  id: string;
  type: 'multiple_choice' | 'fill_blank' | 'word_tiles' | 'listening';
  prompt_english: string;
  spanish_context: string;
  audio_spanish: string;
  options: string[];
  word_tiles: string[];
  correct_answer: string;
  explanation: string;
  spotlight: SpotlightItem;
}

export interface DrillSetResponse {
  lesson_title: string;
  interest: string;
  cefr_level: CEFRLevel;
  questions: DrillQuestion[];
}

export interface PlacementEvaluationResponse {
  recommended_level: CEFRLevel;
  confidence_label: string;
  summary_feedback: string;
  strengths: string[];
  next_focus_areas: string[];
  welcome_spanish: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: number;
}

export interface LearnerState {
  onboarded: boolean;
  name: string;
  cefrLevel: CEFRLevel;
  dialect: Dialect;
  interests: string[];
  selectedInterest: string;
  selectedMode: ActivityMode;
  totalXp: number;
  dailyXp: number;
  dailyGoalXp: 50 | 100 | 200;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  completedMissionsCount: number;
  completedSprintsCount: number;
  phrasebook: SavedPhrase[];
  unlockedBadges: string[];
  darkMode: boolean;
  playbackSpeed: PlaybackSpeed;
  autoListen: boolean;
  listeningChallengeMode: boolean;
}
```

---

### `client/src/constants.ts`

```typescript
import type { AchievementBadge, CEFRLevel, Dialect } from './types';

export const CEFR_DETAILS: Array<{
  level: CEFRLevel;
  name: string;
  tagline: string;
  description: string;
}> = [
  {
    level: 'A1',
    name: 'Beginner',
    tagline: 'First Words & Everyday Basics',
    description:
      'Learn greetings, present-tense essentials, and short 5–10 word sentences with high-frequency vocabulary.',
  },
  {
    level: 'A2',
    name: 'Elementary',
    tagline: 'Daily Routines & Past Events',
    description:
      'Handle everyday errands, describe past weekends, and link sentences with simple connectors.',
  },
  {
    level: 'B1',
    name: 'Intermediate',
    tagline: 'Independent Conversationalist',
    description:
      'Tell stories across preterite/imperfect, express wishes with basic subjunctive, and pick up everyday idioms.',
  },
  {
    level: 'B2',
    name: 'Upper Intermediate',
    tagline: 'Fluid Debate & Hypotheticals',
    description:
      'Debate opinions, handle fast regional expressions, and use conditional + past subjunctive naturally.',
  },
  {
    level: 'C1',
    name: 'Advanced',
    tagline: 'Nuance, Humor & Native Flow',
    description:
      'Speak effortlessly with discourse markers, cultural subtext, and precise idiomatic collocations.',
  },
  {
    level: 'C2',
    name: 'Mastery',
    tagline: 'Near-Native Precision',
    description:
      'Tackle specialized domain jargon, subtle irony, and micro-nuances indistinguishable from native speakers.',
  },
];

export const DIALECT_OPTIONS: Array<{
  value: Dialect;
  label: string;
  bcp47: string;
  regionNote: string;
}> = [
  {
    value: 'Mexican',
    label: 'Mexican Spanish',
    bcp47: 'es-MX',
    regionNote: 'Warm everyday expressions, ustedes plural, vibrant Mexican idioms.',
  },
  {
    value: 'Neutral Latin American',
    label: 'Neutral Latin American',
    bcp47: 'es-US',
    regionNote: 'Clear pan-American vocabulary understood everywhere across Latin America.',
  },
  {
    value: 'Castilian/Spain',
    label: 'Castilian (Spain)',
    bcp47: 'es-ES',
    regionNote: 'Peninsular Spanish with vosotros conjugations and authentic Madrid/Barcelona phrasing.',
  },
  {
    value: 'Rioplatense',
    label: 'Rioplatense (Argentina/Uruguay)',
    bcp47: 'es-AR',
    regionNote: 'Authentic voseo (vos tenés, contame) and Buenos Aires/Montevideo expressions.',
  },
];

export const PRESET_INTERESTS: Array<{
  label: string;
  emoji: string;
  accent: string;
}> = [
  { label: 'Cooking', emoji: '🍳', accent: 'from-orange-500/15 to-amber-500/10' },
  { label: 'Gaming', emoji: '🎮', accent: 'from-violet-500/15 to-indigo-500/10' },
  { label: 'Travel', emoji: '✈️', accent: 'from-sky-500/15 to-teal-500/10' },
  { label: 'Fitness', emoji: '💪', accent: 'from-emerald-500/15 to-green-500/10' },
  { label: 'Tech', emoji: '💻', accent: 'from-cyan-500/15 to-blue-500/10' },
  { label: 'Music', emoji: '🎸', accent: 'from-pink-500/15 to-rose-500/10' },
  { label: 'Movies', emoji: '🎬', accent: 'from-purple-500/15 to-fuchsia-500/10' },
  { label: 'DIY & Crafts', emoji: '🪚', accent: 'from-amber-500/15 to-yellow-500/10' },
  { label: 'Sports', emoji: '⚽', accent: 'from-lime-500/15 to-emerald-500/10' },
  { label: 'Business', emoji: '💼', accent: 'from-slate-500/15 to-teal-500/10' },
];

export const ACHIEVEMENTS_CATALOG: AchievementBadge[] = [
  {
    id: 'first_100_xp',
    title: 'First 100 XP',
    description: 'Earned 100+ total XP practicing Spanish.',
    icon: 'Sparkles',
  },
  {
    id: 'idiom_hunter',
    title: 'Idiom Hunter',
    description: 'Saved 5+ words, phrases, or idioms to your Phrasebook.',
    icon: 'BookmarkCheck',
  },
  {
    id: 'roleplay_finisher',
    title: 'Roleplay Finisher',
    description: 'Completed all 3 objectives in a Roleplay Mission.',
    icon: 'CheckCircle2',
  },
  {
    id: 'sprint_champion',
    title: 'Sprint Champion',
    description: 'Finished a 5-round Vocab & Idiom Sprint.',
    icon: 'Zap',
  },
  {
    id: 'streak_3_days',
    title: '3-Day Streak',
    description: 'Practiced Spanish 3 days in a row.',
    icon: 'Flame',
  },
  {
    id: 'level_up_explorer',
    title: 'Fluent Explorer',
    description: 'Reached 500+ total XP and unlocked Conversationalist rank.',
    icon: 'Trophy',
  },
];

export function getLearnerRank(totalXp: number): {
  title: string;
  nextThreshold: number;
} {
  if (totalXp < 150) return { title: 'Novice', nextThreshold: 150 };
  if (totalXp < 500) return { title: 'Apprentice', nextThreshold: 500 };
  if (totalXp < 1200) return { title: 'Conversationalist', nextThreshold: 1200 };
  if (totalXp < 2500) return { title: 'Fluent Explorer', nextThreshold: 2500 };
  return { title: 'Maestro', nextThreshold: 5000 };
}

export const PLACEMENT_QUESTIONS: Array<{
  levelTarget: CEFRLevel;
  questionSpanish: string;
  questionEnglishHint: string;
}> = [
  {
    levelTarget: 'A1',
    questionSpanish: '¡Hola! ¿Cómo te llamas y qué te gusta hacer en tu tiempo libre?',
    questionEnglishHint: 'Introduce yourself and share a hobby you enjoy.',
  },
  {
    levelTarget: 'A2',
    questionSpanish: '¿Qué hiciste el fin de semana pasado? Cuéntame dos actividades.',
    questionEnglishHint: 'Describe two things you did last weekend using past tense.',
  },
  {
    levelTarget: 'B1',
    questionSpanish:
      'Si pudieras viajar a cualquier país hispanohablante mañana, ¿adónde irías y por qué?',
    questionEnglishHint: 'Explain where you would travel and why.',
  },
  {
    levelTarget: 'B2',
    questionSpanish:
      '¿Qué consejo le darías a alguien que quiere aprender una habilidad difícil sin rendirse?',
    questionEnglishHint: 'Give advice using nuanced verbs or subjunctive structures.',
  },
  {
    levelTarget: 'C1',
    questionSpanish:
      'Hoy en día se debate mucho sobre el impacto de la inteligencia artificial en la creatividad humana. ¿Cuál es tu postura al respecto?',
    questionEnglishHint: 'Share a nuanced viewpoint with connectors and idiomatic phrasing.',
  },
];
```

---

### `client/src/services/apiClient.ts`

```typescript
import type {
  ActivityMode,
  CEFRLevel,
  Dialect,
  DrillSetResponse,
  MissionObjective,
  PlacementEvaluationResponse,
  TutorTurnResponse,
} from '../types';

async function postJson<TResponse>(url: string, body: unknown): Promise<TResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const serverMsg =
      data && typeof data === 'object' && 'message' in data
        ? String((data as { message: unknown }).message)
        : `Request failed with status ${response.status}`;
    throw new Error(serverMsg);
  }

  return data as TResponse;
}

export interface SendChatTurnParams {
  cefrLevel: CEFRLevel;
  dialect: Dialect;
  interest: string;
  allInterests: string[];
  activityMode: ActivityMode;
  currentStreak: number;
  targetVocab: string[];
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  existingObjectives?: MissionObjective[];
  initiateSession?: boolean;
}

export async function sendChatTurn(params: SendChatTurnParams): Promise<TutorTurnResponse> {
  return postJson<TutorTurnResponse>('/api/chat', params);
}

export interface GenerateDrillParams {
  cefrLevel: CEFRLevel;
  dialect: Dialect;
  interest: string;
  savedItems?: Array<{
    term: string;
    meaning: string;
    type: 'word' | 'phrase' | 'idiom';
  }>;
}

export async function fetchVocabDrill(params: GenerateDrillParams): Promise<DrillSetResponse> {
  return postJson<DrillSetResponse>('/api/generate-drill', params);
}

export interface EvaluatePlacementParams {
  dialect: Dialect;
  interests: string[];
  qaPairs: Array<{
    levelTarget: string;
    questionSpanish: string;
    userAnswer: string;
  }>;
}

export async function evaluatePlacement(
  params: EvaluatePlacementParams
): Promise<PlacementEvaluationResponse> {
  return postJson<PlacementEvaluationResponse>('/api/placement-evaluate', params);
}
```

---

### `client/src/services/voiceService.ts`

```typescript
import { DIALECT_OPTIONS } from '../constants';
import type { Dialect, PlaybackSpeed } from '../types';

// Local Web Speech API TypeScript definitions for strict tsc compatibility
interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

interface ISpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionConstructor = new () => ISpeechRecognition;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

export interface VoiceListenCallbacks {
  onInterimTranscript?: (text: string) => void;
  onFinalTranscript: (text: string) => void;
  onError?: (message: string) => void;
  onEnd?: () => void;
}

/**
 * Modular VoiceTransportAdapter interface.
 * Default implementation uses browser Web Speech API; `gemini-4-live`
 * WebSocket audio streaming can implement this exact interface later
 * without changing any React UI components.
 */
export interface VoiceTransportAdapter {
  isRecognitionSupported(): boolean;
  isSynthesisSupported(): boolean;
  startListening(dialect: Dialect, callbacks: VoiceListenCallbacks): void;
  stopListening(): void;
  speak(
    text: string,
    dialect: Dialect,
    speed: PlaybackSpeed,
    onEnd?: () => void
  ): void;
  stopSpeaking(): void;
}

function getBcp47ForDialect(dialect: Dialect): string {
  const found = DIALECT_OPTIONS.find((d) => d.value === dialect);
  return found ? found.bcp47 : 'es-MX';
}

class BrowserWebSpeechAdapter implements VoiceTransportAdapter {
  private recognition: ISpeechRecognition | null = null;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        this.voices = window.speechSynthesis.getVoices();
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  isRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const win = window as unknown as WindowWithSpeech;
    return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  isSynthesisSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  private pickBestSpanishVoice(bcp47: string): SpeechSynthesisVoice | null {
    if (!this.isSynthesisSupported()) return null;
    if (this.voices.length === 0) {
      this.voices = window.speechSynthesis.getVoices();
    }

    const normalizedTarget = bcp47.toLowerCase();
    const exactLocaleVoices = this.voices.filter((v) =>
      v.lang.toLowerCase().startsWith(normalizedTarget)
    );

    const preferHighQuality = (list: SpeechSynthesisVoice[]) =>
      list.find((v) => /natural|neural|google|paulina|monica|jorge|elena/i.test(v.name)) ||
      list[0] ||
      null;

    if (exactLocaleVoices.length > 0) {
      return preferHighQuality(exactLocaleVoices);
    }

    const anySpanishVoices = this.voices.filter((v) =>
      v.lang.toLowerCase().startsWith('es')
    );
    return preferHighQuality(anySpanishVoices);
  }

  startListening(dialect: Dialect, callbacks: VoiceListenCallbacks): void {
    if (!this.isRecognitionSupported()) {
      callbacks.onError?.('Speech recognition is not supported in this browser.');
      return;
    }

    this.stopSpeaking();
    this.stopListening();

    const win = window as unknown as WindowWithSpeech;
    const RecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecognitionClass) return;

    const recognition = new RecognitionClass();
    recognition.lang = getBcp47ForDialect(dialect);
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalCollected = '';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalCollected += res[0].transcript + ' ';
        } else {
          interim += res[0].transcript;
        }
      }

      if (interim) {
        callbacks.onInterimTranscript?.(interim.trim());
      }
      if (finalCollected.trim()) {
        callbacks.onInterimTranscript?.(finalCollected.trim());
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error !== 'aborted' && event.error !== 'no-speech') {
        callbacks.onError?.(`Microphone error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      this.recognition = null;
      const cleaned = finalCollected.trim();
      if (cleaned) {
        callbacks.onFinalTranscript(cleaned);
      }
      callbacks.onEnd?.();
    };

    this.recognition = recognition;
    try {
      recognition.start();
    } catch {
      callbacks.onError?.('Could not start microphone capture.');
    }
  }

  stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore already-stopped state
      }
      this.recognition = null;
    }
  }

  speak(
    text: string,
    dialect: Dialect,
    speed: PlaybackSpeed,
    onEnd?: () => void
  ): void {
    if (!this.isSynthesisSupported() || !text.trim()) {
      onEnd?.();
      return;
    }

    window.speechSynthesis.cancel();

    const bcp47 = getBcp47ForDialect(dialect);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = bcp47;
    utterance.rate = speed;
    utterance.pitch = 1.0;

    const chosenVoice = this.pickBestSpanishVoice(bcp47);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    utterance.onend = () => {
      onEnd?.();
    };
    utterance.onerror = () => {
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }

  stopSpeaking(): void {
    if (this.isSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
  }
}

export const voiceService: VoiceTransportAdapter = new BrowserWebSpeechAdapter();
```

---

### `client/src/context/LearnerContext.tsx`

```typescript
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { ACHIEVEMENTS_CATALOG } from '../constants';
import type {
  ActivityMode,
  CEFRLevel,
  Dialect,
  LearnerState,
  PhraseStatus,
  PlaybackSpeed,
  SavedPhrase,
  SpotlightItem,
} from '../types';

const STORAGE_KEY = 'hablaquest_learner_v1';

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

const DEFAULT_STATE: LearnerState = {
  onboarded: false,
  name: ' Aventurero',
  cefrLevel: 'A2',
  dialect: 'Mexican',
  interests: ['Cooking', 'Travel', 'Music'],
  selectedInterest: 'Cooking',
  selectedMode: 'Free Chat',
  totalXp: 0,
  dailyXp: 0,
  dailyGoalXp: 100,
  streakDays: 1,
  lastActiveDate: getTodayIso(),
  completedMissionsCount: 0,
  completedSprintsCount: 0,
  phrasebook: [],
  unlockedBadges: [],
  darkMode: false,
  playbackSpeed: 1.0,
  autoListen: false,
  listeningChallengeMode: false,
};

interface LearnerContextValue {
  state: LearnerState;
  recentBadgeToast: string | null;
  dismissBadgeToast: () => void;
  completeOnboarding: (payload: {
    name: string;
    cefrLevel: CEFRLevel;
    dialect: Dialect;
    interests: string[];
  }) => void;
  updateProfile: (partial: Partial<LearnerState>) => void;
  addInterest: (interest: string) => void;
  removeInterest: (interest: string) => void;
  selectInterestAndMode: (interest: string, mode: ActivityMode) => void;
  awardXp: (amount: number, options?: { completedMission?: boolean; completedSprint?: boolean }) => void;
  savePhrase: (item: SpotlightItem, interest?: string) => boolean;
  updatePhraseStatus: (id: string, status: PhraseStatus) => void;
  deletePhrase: (id: string) => void;
  isPhraseSaved: (term: string) => boolean;
  toggleDarkMode: () => void;
  setPlaybackSpeed: (speed: PlaybackSpeed) => void;
  exportProgressJson: () => string;
  importProgressJson: (rawJson: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

const LearnerContext = createContext<LearnerContextValue | null>(null);

function normalizeDailyStreak(loaded: LearnerState): LearnerState {
  const today = getTodayIso();
  const yesterday = getYesterdayIso();

  if (loaded.lastActiveDate === today) {
    return loaded;
  }

  if (loaded.lastActiveDate === yesterday) {
    return {
      ...loaded,
      dailyXp: 0,
      streakDays: loaded.streakDays + 1,
      lastActiveDate: today,
    };
  }

  return {
    ...loaded,
    dailyXp: 0,
    streakDays: 1,
    lastActiveDate: today,
  };
}

export const LearnerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LearnerState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return DEFAULT_STATE;
      const parsed = JSON.parse(saved) as Partial<LearnerState>;
      return normalizeDailyStreak({ ...DEFAULT_STATE, ...parsed });
    } catch {
      return DEFAULT_STATE;
    }
  });

  const [recentBadgeToast, setRecentBadgeToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const evaluateBadges = useCallback((next: LearnerState): LearnerState => {
    const unlocked = new Set(next.unlockedBadges);
    let newlyUnlockedTitle: string | null = null;

    const tryUnlock = (id: string) => {
      if (!unlocked.has(id)) {
        unlocked.add(id);
        const meta = ACHIEVEMENTS_CATALOG.find((b) => b.id === id);
        if (meta) newlyUnlockedTitle = meta.title;
      }
    };

    if (next.totalXp >= 100) tryUnlock('first_100_xp');
    if (next.phrasebook.length >= 5) tryUnlock('idiom_hunter');
    if (next.completedMissionsCount >= 1) tryUnlock('roleplay_finisher');
    if (next.completedSprintsCount >= 1) tryUnlock('sprint_champion');
    if (next.streakDays >= 3) tryUnlock('streak_3_days');
    if (next.totalXp >= 500) tryUnlock('level_up_explorer');

    if (newlyUnlockedTitle) {
      setRecentBadgeToast(newlyUnlockedTitle);
    }

    return {
      ...next,
      unlockedBadges: Array.from(unlocked),
    };
  }, []);

  const completeOnboarding = useCallback(
    (payload: {
      name: string;
      cefrLevel: CEFRLevel;
      dialect: Dialect;
      interests: string[];
    }) => {
      const cleanInterests = payload.interests.length > 0 ? payload.interests : ['Travel'];
      setState((prev) =>
        evaluateBadges({
          ...prev,
          onboarded: true,
          name: payload.name.trim() || 'Aventurero',
          cefrLevel: payload.cefrLevel,
          dialect: payload.dialect,
          interests: cleanInterests,
          selectedInterest: cleanInterests[0],
        })
      );
    },
    [evaluateBadges]
  );

  const updateProfile = useCallback(
    (partial: Partial<LearnerState>) => {
      setState((prev) => evaluateBadges({ ...prev, ...partial }));
    },
    [evaluateBadges]
  );

  const addInterest = useCallback((interest: string) => {
    const clean = interest.trim();
    if (!clean) return;
    setState((prev) => {
      if (prev.interests.some((i) => i.toLowerCase() === clean.toLowerCase())) {
        return { ...prev, selectedInterest: clean };
      }
      return {
        ...prev,
        interests: [...prev.interests, clean],
        selectedInterest: clean,
      };
    });
  }, []);

  const removeInterest = useCallback((interest: string) => {
    setState((prev) => {
      if (prev.interests.length <= 1) return prev;
      const filtered = prev.interests.filter((i) => i !== interest);
      return {
        ...prev,
        interests: filtered,
        selectedInterest:
          prev.selectedInterest === interest ? filtered[0] : prev.selectedInterest,
      };
    });
  }, []);

  const selectInterestAndMode = useCallback((interest: string, mode: ActivityMode) => {
    setState((prev) => ({
      ...prev,
      selectedInterest: interest,
      selectedMode: mode,
    }));
  }, []);

  const awardXp = useCallback(
    (amount: number, options?: { completedMission?: boolean; completedSprint?: boolean }) => {
      if (amount <= 0 && !options?.completedMission && !options?.completedSprint) return;
      setState((prev) => {
        const today = getTodayIso();
        const next: LearnerState = {
          ...prev,
          totalXp: prev.totalXp + Math.max(0, amount),
          dailyXp: (prev.lastActiveDate === today ? prev.dailyXp : 0) + Math.max(0, amount),
          lastActiveDate: today,
          completedMissionsCount:
            prev.completedMissionsCount + (options?.completedMission ? 1 : 0),
          completedSprintsCount:
            prev.completedSprintsCount + (options?.completedSprint ? 1 : 0),
        };
        return evaluateBadges(next);
      });
    },
    [evaluateBadges]
  );

  const isPhraseSaved = useCallback(
    (term: string) => {
      const normalized = term.trim().toLowerCase();
      return state.phrasebook.some((p) => p.term.trim().toLowerCase() === normalized);
    },
    [state.phrasebook]
  );

  const savePhrase = useCallback(
    (item: SpotlightItem, interest?: string): boolean => {
      let added = false;
      setState((prev) => {
        const normalized = item.term.trim().toLowerCase();
        if (prev.phrasebook.some((p) => p.term.trim().toLowerCase() === normalized)) {
          return prev;
        }
        added = true;
        const newEntry: SavedPhrase = {
          ...item,
          id: `phrase-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          interest: interest || prev.selectedInterest,
          cefrLevel: prev.cefrLevel,
          status: 'New',
          savedAt: Date.now(),
        };
        return evaluateBadges({
          ...prev,
          phrasebook: [newEntry, ...prev.phrasebook],
        });
      });
      return added;
    },
    [evaluateBadges]
  );

  const updatePhraseStatus = useCallback((id: string, status: PhraseStatus) => {
    setState((prev) => ({
      ...prev,
      phrasebook: prev.phrasebook.map((p) => (p.id === id ? { ...p, status } : p)),
    }));
  }, []);

  const deletePhrase = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      phrasebook: prev.phrasebook.filter((p) => p.id !== id),
    }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const setPlaybackSpeed = useCallback((speed: PlaybackSpeed) => {
    setState((prev) => ({ ...prev, playbackSpeed: speed }));
  }, []);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importProgressJson = useCallback(
    (rawJson: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<LearnerState>;
        if (!parsed || typeof parsed !== 'object' || !parsed.cefrLevel || !parsed.dialect) {
          return { ok: false, error: 'Invalid HablaQuest backup file structure.' };
        }
        setState(evaluateBadges(normalizeDailyStreak({ ...DEFAULT_STATE, ...parsed, onboarded: true })));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON file.' };
      }
    },
    [evaluateBadges]
  );

  const resetAllProgress = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  }, []);

  return (
    <LearnerContext.Provider
      value={{
        state,
        recentBadgeToast,
        dismissBadgeToast: () => setRecentBadgeToast(null),
        completeOnboarding,
        updateProfile,
        addInterest,
        removeInterest,
        selectInterestAndMode,
        awardXp,
        savePhrase,
        updatePhraseStatus,
        deletePhrase,
        isPhraseSaved,
        toggleDarkMode,
        setPlaybackSpeed,
        exportProgressJson,
        importProgressJson,
        resetAllProgress,
      }}
    >
      {children}
    </LearnerContext.Provider>
  );
};

export function useLearner(): LearnerContextValue {
  const ctx = useContext(LearnerContext);
  if (!ctx) {
    throw new Error('useLearner must be used inside LearnerProvider');
  }
  return ctx;
}
```

---

### `client/src/components/TopHud.tsx`

```typescript
import React from 'react';
import { Flame, Sparkles, Moon, Sun, Award } from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import { getLearnerRank } from '../constants';

export const TopHud: React.FC<{ onOpenPlacement: () => void }> = ({ onOpenPlacement }) => {
  const { state, toggleDarkMode } = useLearner();
  const rank = getLearnerRank(state.totalXp);

  const goalPct = Math.min(100, Math.round((state.dailyXp / state.dailyGoalXp) * 100));
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (goalPct / 100) * circumference;

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b-2 border-slate-200/80 dark:border-slate-800 px-4 lg:px-8 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        {/* Brand + Active Dialect/CEFR Pill */}
        <div className="flex items-center gap-3">
          <div className="md:hidden flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
              H
            </div>
            <span className="font-extrabold text-lg tracking-tight">HablaQuest</span>
          </div>

          <button
            onClick={onOpenPlacement}
            title="Click to take the 5-Question AI Placement Check"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200 text-xs font-bold hover:bg-teal-100 dark:hover:bg-teal-900/60 transition"
          >
            <span className="px-2 py-0.5 rounded-lg bg-emerald-500 text-white font-extrabold">
              {state.cefrLevel}
            </span>
            <span>{state.dialect}</span>
          </button>
        </div>

        {/* Gamification HUD */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          {/* Streak */}
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-amber-700 dark:text-amber-300 font-extrabold text-sm"
            title="Daily Learning Streak"
          >
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>{state.streakDays}</span>
          </div>

          {/* Total XP & Rank Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <span className="font-extrabold text-sm text-emerald-700 dark:text-emerald-300">
              {state.totalXp} XP
            </span>
            <span className="hidden md:inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              {rank.title}
            </span>
          </div>

          {/* Daily XP Goal Ring */}
          <div
            className="flex items-center gap-2 px-2.5 py-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80"
            title={`Daily Goal: ${state.dailyXp} / ${state.dailyGoalXp} XP`}
          >
            <div className="relative w-9 h-9 flex items-center justify-center">
              <svg className="w-9 h-9 -rotate-90" viewBox="0 0 40 40">
                <circle
                  cx="20"
                  cy="20"
                  r={radius}
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-slate-200 dark:text-slate-700"
                />
                <circle
                  cx="20"
                  cy="20"
                  r={radius}
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="text-emerald-500 transition-all duration-500"
                />
              </svg>
              <span className="absolute text-[10px] font-extrabold text-slate-700 dark:text-slate-200">
                {goalPct}%
              </span>
            </div>
            <div className="hidden lg:block leading-tight pr-1">
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                Daily Goal
              </div>
              <div className="text-xs font-extrabold">
                {state.dailyXp}/{state.dailyGoalXp} XP
              </div>
            </div>
          </div>

          {/* Dark/Light Toggle */}
          <button
            onClick={toggleDarkMode}
            aria-label="Toggle Dark Mode"
            className="p-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {state.darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
```

---

### `client/src/components/Navigation.tsx`

```typescript
import React from 'react';
import { Compass, Mic, Zap, BookMarked, UserCog } from 'lucide-react';
import type { NavTab } from '../types';
import { useLearner } from '../context/LearnerContext';

interface NavigationProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'tutor', label: 'Voice Tutor', icon: Mic },
  { id: 'sprint', label: 'Vocab Sprint', icon: Zap },
  { id: 'phrasebook', label: 'Phrasebook', icon: BookMarked },
  { id: 'profile', label: 'Profile', icon: UserCog },
];

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onSelectTab }) => {
  const { state } = useLearner();

  return (
    <>
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-white dark:bg-slate-900 border-r-2 border-slate-200/80 dark:border-slate-800 px-4 py-6 z-40">
        <div className="flex items-center gap-3 px-3 mb-8">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-md">
            H
          </div>
          <div>
            <h1 className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
              HablaQuest
            </h1>
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              with Profe Sol
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl font-bold text-sm transition-all ${
                  isActive
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-2 border-emerald-400/70 dark:border-emerald-600 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 border-2 border-transparent'
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  {item.label}
                </span>
                {item.id === 'phrasebook' && state.phrasebook.length > 0 && (
                  <span className="px-2 py-0.5 text-xs font-extrabold rounded-full bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300">
                    {state.phrasebook.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-1">
            Active Focus
          </div>
          <div className="font-extrabold text-sm text-slate-800 dark:text-slate-100 truncate">
            {state.selectedInterest} • {state.cefrLevel}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {state.selectedMode}
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t-2 border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl text-[11px] font-bold transition ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
              {item.id === 'phrasebook' && state.phrasebook.length > 0 && (
                <span className="absolute top-1 right-2 w-4 h-4 text-[10px] flex items-center justify-center rounded-full bg-emerald-500 text-white font-extrabold">
                  {state.phrasebook.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
```

---

### `client/src/components/OnboardingModal.tsx`

```typescript
import React, { useState } from 'react';
import { Sparkles, Plus, Check, Compass, Wand2 } from 'lucide-react';
import { CEFR_DETAILS, DIALECT_OPTIONS, PRESET_INTERESTS } from '../constants';
import type { CEFRLevel, Dialect } from '../types';
import { useLearner } from '../context/LearnerContext';

interface OnboardingModalProps {
  onLaunchPlacementCheck: (draft: {
    name: string;
    dialect: Dialect;
    interests: string[];
  }) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  onLaunchPlacementCheck,
}) => {
  const { completeOnboarding } = useLearner();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [cefrLevel, setCefrLevel] = useState<CEFRLevel>('A2');
  const [dialect, setDialect] = useState<Dialect>('Mexican');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Cooking',
    'Travel',
    'Music',
  ]);
  const [customInterest, setCustomInterest] = useState('');

  const toggleInterest = (label: string) => {
    setSelectedInterests((prev) =>
      prev.includes(label) ? prev.filter((i) => i !== label) : [...prev, label]
    );
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInterest.trim();
    if (!trimmed) return;
    if (!selectedInterests.some((i) => i.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedInterests((prev) => [...prev, trimmed]);
    }
    setCustomInterest('');
  };

  const handleFinish = () => {
    completeOnboarding({
      name: name.trim() || 'Aventurero',
      cefrLevel,
      dialect,
      interests: selectedInterests.length > 0 ? selectedInterests : ['Travel'],
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="card-surface max-w-2xl w-full p-6 sm:p-8 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Progress Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-extrabold text-xl">
              H
            </div>
            <div>
              <h2 className="text-xl font-extrabold">Welcome to HablaQuest!</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Personalize your AI voice tutor, dialect & passions
              </p>
            </div>
          </div>
          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            Step {step} of 3
          </span>
        </div>

        {/* STEP 1: Name & Dialect */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold mb-2">
                What should Profe Sol call you?
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Alex, Maya, Carlos..."
                className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:border-emerald-500 focus:outline-none font-semibold"
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-2">
                Choose your Spanish Dialect
              </label>
              <div className="grid sm:grid-cols-2 gap-3">
                {DIALECT_OPTIONS.map((opt) => {
                  const active = dialect === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDialect(opt.value)}
                      className={`text-left p-4 rounded-2xl border-2 transition ${
                        active
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-extrabold text-sm flex items-center justify-between">
                        <span>{opt.label}</span>
                        {active && <Check className="w-4 h-4 text-emerald-500" />}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {opt.regionNote}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <button onClick={() => setStep(2)} className="btn-primary px-6 py-3">
                Next: Pick Interests
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Interest Picker */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-extrabold">What do you love talking about?</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Every roleplay, debate, story, and vocab drill adapts to your interests.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {PRESET_INTERESTS.map((item) => {
                const selected = selectedInterests.includes(item.label);
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => toggleInterest(item.label)}
                    className={`px-4 py-2.5 rounded-2xl font-bold text-sm border-2 transition flex items-center gap-2 ${
                      selected
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span>{item.emoji}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {selectedInterests
                .filter((lbl) => !PRESET_INTERESTS.some((p) => p.label === lbl))
                .map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    onClick={() => toggleInterest(custom)}
                    className="px-4 py-2.5 rounded-2xl font-bold text-sm border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center gap-2"
                  >
                    <span>✨</span>
                    <span>{custom}</span>
                  </button>
                ))}
            </div>

            <form onSubmit={handleAddCustom} className="flex gap-2">
              <input
                type="text"
                value={customInterest}
                onChange={(e) => setCustomInterest(e.target.value)}
                placeholder="Add any custom interest (e.g., Woodworking, Anime, Formula 1)..."
                className="flex-1 px-4 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold focus:border-emerald-500 focus:outline-none"
              />
              <button type="submit" className="btn-secondary px-4 py-2.5 text-sm">
                <Plus className="w-4 h-4" />
                Add
              </button>
            </form>

            <div className="flex items-center justify-between pt-2">
              <button onClick={() => setStep(1)} className="btn-secondary px-5 py-2.5 text-sm">
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={selectedInterests.length === 0}
                className="btn-primary px-6 py-3 disabled:opacity-50"
              >
                Next: Choose Level
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: CEFR Level OR 5-Question AI Placement Check */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 to-emerald-500/15 border-2 border-amber-400/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-extrabold text-sm flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                  <Wand2 className="w-4 h-4" />
                  Not sure which CEFR level fits you?
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Take Profe Sol&apos;s 2-minute interactive 5-Question AI Placement Check!
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onLaunchPlacementCheck({
                    name: name.trim() || 'Aventurero',
                    dialect,
                    interests: selectedInterests.length > 0 ? selectedInterests : ['Travel'],
                  })
                }
                className="btn-amber px-4 py-2.5 text-xs whitespace-nowrap"
              >
                Take 5-Q Placement Check
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
              {CEFR_DETAILS.map((item) => {
                const active = cefrLevel === item.level;
                return (
                  <button
                    key={item.level}
                    type="button"
                    onClick={() => setCefrLevel(item.level)}
                    className={`text-left p-3.5 rounded-2xl border-2 transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/50'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500 text-white text-xs font-extrabold">
                        {item.level} • {item.name}
                      </span>
                      {active && <Check className="w-4 h-4 text-emerald-500" />}
                    </div>
                    <div className="font-bold text-xs text-slate-800 dark:text-slate-200">
                      {item.tagline}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button onClick={() => setStep(2)} className="btn-secondary px-5 py-2.5 text-sm">
                Back
              </button>
              <button onClick={handleFinish} className="btn-primary px-6 py-3">
                <Compass className="w-4 h-4" />
                Start Exploring ({cefrLevel})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
```

---

### `client/src/components/PlacementCheckModal.tsx`

```typescript
import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  ArrowRight,
  Loader2,
  Sparkles,
  CheckCircle2,
  X,
} from 'lucide-react';
import { PLACEMENT_QUESTIONS } from '../constants';
import { evaluatePlacement } from '../services/apiClient';
import { voiceService } from '../services/voiceService';
import type { CEFRLevel, Dialect, PlacementEvaluationResponse } from '../types';
import { useLearner } from '../context/LearnerContext';

interface PlacementCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onboardingDraft?: {
    name: string;
    dialect: Dialect;
    interests: string[];
  } | null;
}

export const PlacementCheckModal: React.FC<PlacementCheckModalProps> = ({
  isOpen,
  onClose,
  onboardingDraft,
}) => {
  const { state, updateProfile, completeOnboarding, awardXp } = useLearner();
  const activeDialect = onboardingDraft?.dialect || state.dialect;
  const activeInterests = onboardingDraft?.interests || state.interests;

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>(['', '', '', '', '']);
  const [isListening, setIsListening] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PlacementEvaluationResponse | null>(null);

  const micSupported = voiceService.isRecognitionSupported();
  const currentQuestion = PLACEMENT_QUESTIONS[currentIdx];

  useEffect(() => {
    if (isOpen && !result && currentQuestion) {
      voiceService.speak(currentQuestion.questionSpanish, activeDialect, state.playbackSpeed);
    }
    return () => {
      voiceService.stopSpeaking();
      voiceService.stopListening();
    };
  }, [isOpen, currentIdx, result, activeDialect, state.playbackSpeed, currentQuestion]);

  if (!isOpen) return null;

  const toggleMic = () => {
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    voiceService.startListening(activeDialect, {
      onInterimTranscript: (interim) => {
        setAnswers((prev) => {
          const copy = [...prev];
          copy[currentIdx] = interim;
          return copy;
        });
      },
      onFinalTranscript: (finalText) => {
        setAnswers((prev) => {
          const copy = [...prev];
          copy[currentIdx] = finalText;
          return copy;
        });
      },
      onError: (msg) => {
        setError(msg);
        setIsListening(false);
      },
      onEnd: () => setIsListening(false),
    });
  };

  const handleNextOrEvaluate = async () => {
    voiceService.stopListening();
    setIsListening(false);

    if (currentIdx < PLACEMENT_QUESTIONS.length - 1) {
      setCurrentIdx((i) => i + 1);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const qaPairs = PLACEMENT_QUESTIONS.map((q, idx) => ({
        levelTarget: q.levelTarget,
        questionSpanish: q.questionSpanish,
        userAnswer: answers[idx].trim() || '(Skipped / Not sure yet)',
      }));

      const evaluation = await evaluatePlacement({
        dialect: activeDialect,
        interests: activeInterests,
        qaPairs,
      });

      setResult(evaluation);
      voiceService.speak(evaluation.welcome_spanish, activeDialect, state.playbackSpeed);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to evaluate placement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const applyRecommendedLevel = (chosenLevel: CEFRLevel) => {
    if (onboardingDraft) {
      completeOnboarding({
        name: onboardingDraft.name,
        cefrLevel: chosenLevel,
        dialect: onboardingDraft.dialect,
        interests: onboardingDraft.interests,
      });
    } else {
      updateProfile({ cefrLevel: chosenLevel });
    }
    awardXp(25);
    setResult(null);
    setCurrentIdx(0);
    setAnswers(['', '', '', '', '']);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="card-surface max-w-xl w-full p-6 sm:p-8 my-8 relative">
        <button
          onClick={onClose}
          aria-label="Close Placement Check"
          className="absolute top-5 right-5 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        {!result ? (
          <div className="space-y-6">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                AI Placement Check • Question {currentIdx + 1} of 5 (Target{' '}
                {currentQuestion.levelTarget})
              </span>
              <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${((currentIdx + 1) / 5) * 100}%` }}
                />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border-2 border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <p className="font-extrabold text-lg leading-snug">
                  {currentQuestion.questionSpanish}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    voiceService.speak(
                      currentQuestion.questionSpanish,
                      activeDialect,
                      state.playbackSpeed
                    )
                  }
                  className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 shrink-0"
                  title="Replay question audio"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hint: {currentQuestion.questionEnglishHint} (It&apos;s okay to skip or write a few
                words if a question feels too advanced!)
              </p>
            </div>

            <div className="space-y-3">
              <textarea
                rows={3}
                value={answers[currentIdx]}
                onChange={(e) => {
                  const val = e.target.value;
                  setAnswers((prev) => {
                    const copy = [...prev];
                    copy[currentIdx] = val;
                    return copy;
                  });
                }}
                placeholder="Speak with the mic or type your Spanish response here..."
                className="w-full p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-emerald-500 focus:outline-none font-medium"
              />

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={!micSupported}
                  onClick={toggleMic}
                  title={
                    micSupported
                      ? 'Speak your answer in Spanish'
                      : 'SpeechRecognition is unavailable in this browser'
                  }
                  className={`btn-secondary px-4 py-2.5 text-sm ${
                    isListening
                      ? '!border-rose-500 !bg-rose-50 dark:!bg-rose-950/50 text-rose-600 animate-pulse'
                      : ''
                  } disabled:opacity-50`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4 text-emerald-500" />
                      Speak Answer
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleNextOrEvaluate}
                  className="btn-primary px-6 py-3 text-sm disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Evaluating Level...
                    </>
                  ) : currentIdx < 4 ? (
                    <>
                      Next Question
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Get My CEFR Level
                    </>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-coral-50 dark:bg-coral-900/30 border border-coral-200 text-coral-600 dark:text-coral-200 text-xs font-semibold">
                {error}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-extrabold text-2xl shadow-lg">
                {result.recommended_level}
              </div>
              <h3 className="text-2xl font-extrabold">{result.confidence_label}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {result.summary_feedback}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200 italic">
                &ldquo;{result.welcome_spanish}&rdquo;
              </p>
              <button
                onClick={() =>
                  voiceService.speak(
                    result.welcome_spanish,
                    activeDialect,
                    state.playbackSpeed
                  )
                }
                className="p-2 rounded-xl bg-emerald-500 text-white shrink-0"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="text-xs font-extrabold uppercase text-emerald-600 dark:text-emerald-400 mb-2">
                  Your Strengths
                </div>
                <ul className="space-y-1.5 text-xs font-medium">
                  {result.strengths.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="text-xs font-extrabold uppercase text-amber-600 dark:text-amber-400 mb-2">
                  Next To Unlock
                </div>
                <ul className="space-y-1.5 text-xs font-medium">
                  {result.next_focus_areas.map((f, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              onClick={() => applyRecommendedLevel(result.recommended_level)}
              className="btn-primary w-full py-3.5 text-base"
            >
              Start Learning at {result.recommended_level} (+25 XP)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
```

---

### `client/src/components/ExploreHub.tsx`

```typescript
import React, { useState } from 'react';
import {
  Mic,
  Target,
  Flame,
  BookOpen,
  Zap,
  Plus,
  X,
  ArrowRight,
  Wand2,
} from 'lucide-react';
import { PRESET_INTERESTS } from '../constants';
import { useLearner } from '../context/LearnerContext';
import type { ActivityMode } from '../types';

interface ExploreHubProps {
  onStartActivity: (interest: string, mode: ActivityMode) => void;
  onOpenPlacement: () => void;
}

const PRACTICE_MODES: Array<{
  mode: ActivityMode;
  title: string;
  badge: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClasses: string;
}> = [
  {
    mode: 'Free Chat',
    title: 'Free Talk (Voice & Text)',
    badge: 'Conversational Flow',
    description:
      'Natural two-way voice or text chat with Profe Sol about your chosen topic, with gentle inline coaching.',
    icon: Mic,
    colorClasses: 'bg-emerald-500 text-white',
  },
  {
    mode: 'Roleplay Mission',
    title: 'Roleplay Mission',
    badge: '3 Live Objectives • +50 XP',
    description:
      'Step into an authentic real-world scenario with 3 concrete mission objectives and a live completion tracker.',
    icon: Target,
    colorClasses: 'bg-teal-600 text-white',
  },
  {
    mode: 'Hot Takes & Debate',
    title: 'Hot Takes & Debate',
    badge: ' Opinion & Persuasion',
    description:
      'Profe Sol pitches a playful controversial opinion on your interest—defend your stance in Spanish!',
    icon: Flame,
    colorClasses: 'bg-amber-500 text-slate-950',
  },
  {
    mode: 'Interactive Story',
    title: 'Interactive Story',
    badge: 'Choose Your Adventure',
    description:
      'Co-create a suspenseful Spanish story around your interest where you speak or type what happens next.',
    icon: BookOpen,
    colorClasses: 'bg-indigo-500 text-white',
  },
  {
    mode: 'Vocab & Idiom Sprint',
    title: 'Vocab & Idiom Sprint',
    badge: '5-Round Duolingo Drill',
    description:
      'Fast 5-round interactive quiz mixing multiple-choice idioms, fill-in-the-blank, word tiles, and audio listening.',
    icon: Zap,
    colorClasses: 'bg-rose-500 text-white',
  },
];

export const ExploreHub: React.FC<ExploreHubProps> = ({
  onStartActivity,
  onOpenPlacement,
}) => {
  const { state, addInterest, removeInterest, updateProfile } = useLearner();
  const [customInput, setCustomInput] = useState('');

  const getEmojiForInterest = (interest: string): string => {
    const found = PRESET_INTERESTS.find(
      (p) => p.label.toLowerCase() === interest.toLowerCase()
    );
    return found ? found.emoji : '🌟';
  };

  const handleAddInterest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    addInterest(customInput.trim());
    setCustomInput('');
  };

  const quickAddUnusedPresets = PRESET_INTERESTS.filter(
    (p) => !state.interests.includes(p.label)
  );

  return (
    <div className="space-y-8 pb-24 md:pb-10">
      {/* Hero Banner */}
      <section className="card-surface p-6 sm:p-8 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-amber-500/10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-3 py-1 rounded-full">
              ¡Hola, {state.name}! • Level {state.cefrLevel} ({state.dialect})
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2 tracking-tight">
              Pick an interest & choose how to practice today
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              Click any passion below to unlock 5 tailored ways to build fluency—from hands-free
              voice roleplays to rapid Duolingo-style idiom sprints.
            </p>
          </div>

          <button
            onClick={onOpenPlacement}
            className="btn-secondary px-4 py-3 text-xs self-start lg:self-center shrink-0"
          >
            <Wand2 className="w-4 h-4 text-amber-500" />
            Retake 5-Q Placement Check
          </button>
        </div>
      </section>

      {/* Interest Selector Chips */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold">1. Your Interests</h3>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Selected: <strong className="text-emerald-600 dark:text-emerald-400">{state.selectedInterest}</strong>
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          {state.interests.map((interest) => {
            const isSelected = state.selectedInterest === interest;
            return (
              <div
                key={interest}
                className={`group inline-flex items-center rounded-2xl border-2 transition-all ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 shadow-[0_3px_0_0_#10b981]'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => updateProfile({ selectedInterest: interest })}
                  className="px-4 py-2.5 font-bold text-sm flex items-center gap-2"
                >
                  <span className="text-base">{getEmojiForInterest(interest)}</span>
                  <span>{interest}</span>
                </button>
                {state.interests.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeInterest(interest)}
                    title={`Remove ${interest}`}
                    className="pr-2.5 pl-1 py-2.5 text-slate-400 hover:text-rose-500 transition"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Custom Interest Input + Preset Quick-Add */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <form onSubmit={handleAddInterest} className="flex-1 flex gap-2">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Add any custom topic (e.g., Espresso Brewing, Woodworking, Sci-Fi)..."
              className="flex-1 px-4 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium focus:border-emerald-500 focus:outline-none"
            />
            <button type="submit" className="btn-secondary px-4 py-2.5 text-sm">
              <Plus className="w-4 h-4 text-emerald-500" />
              Add Topic
            </button>
          </form>

          {quickAddUnusedPresets.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {quickAddUnusedPresets.slice(0, 3).map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => addInterest(preset.label)}
                  className="px-3 py-2 rounded-xl text-xs font-bold border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 hover:text-emerald-600 hover:border-emerald-400 whitespace-nowrap transition"
                >
                  + {preset.emoji} {preset.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5 Modes Grid for Selected Interest */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold">
            2. Practice &ldquo;{state.selectedInterest}&rdquo; in 5 Ways
          </h3>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PRACTICE_MODES.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.mode}
                className="card-surface p-5 flex flex-col justify-between hover:border-emerald-400 dark:hover:border-emerald-600 transition group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm ${card.colorClasses}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {card.badge}
                    </span>
                  </div>

                  <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                    {card.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onStartActivity(state.selectedInterest, card.mode)}
                  className="btn-primary w-full py-2.5 text-xs mt-5"
                >
                  <span>Launch {card.mode === 'Vocab & Idiom Sprint' ? 'Sprint' : 'Session'}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
```

---

### `client/src/components/TutorSession.tsx`

```typescript
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Bookmark,
  BookmarkCheck,
  Eye,
  Languages,
  RotateCcw,
  Loader2,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Headphones,
  Radio,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import { sendChatTurn } from '../services/apiClient';
import { voiceService } from '../services/voiceService';
import type { ActivityMode, ChatMessage, MissionObjective } from '../types';

const CONVERSATIONAL_MODES: ActivityMode[] = [
  'Free Chat',
  'Roleplay Mission',
  'Hot Takes & Debate',
  'Interactive Story',
];

export const TutorSession: React.FC = () => {
  const {
    state,
    updateProfile,
    awardXp,
    savePhrase,
    isPhraseSaved,
    setPlaybackSpeed,
  } = useLearner();

  const activeMode: ActivityMode = CONVERSATIONAL_MODES.includes(state.selectedMode)
    ? state.selectedMode
    : 'Free Chat';

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Roleplay Mission state
  const [missionTitle, setMissionTitle] = useState<string | null>(null);
  const [objectives, setObjectives] = useState<MissionObjective[]>([]);
  const [missionCompleteCelebrated, setMissionCompleteCelebrated] = useState(false);

  // Per-message UI toggles (revealed blurred Spanish, translations, collapsed corrections)
  const [revealedSpanishIds, setRevealedSpanishIds] = useState<Record<string, boolean>>({});
  const [shownTranslationIds, setShownTranslationIds] = useState<Record<string, boolean>>({});
  const [expandedCorrectionsIds, setExpandedCorrectionsIds] = useState<Record<string, boolean>>({});

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const autoListenRef = useRef(state.autoListen);
  autoListenRef.current = state.autoListen;

  const micSupported = voiceService.isRecognitionSupported();

  const scrollToBottom = () => {
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const triggerMicCapture = useCallback(
    (onAutoSend?: (finalSpeech: string) => void) => {
      if (!micSupported) return;
      setIsListening(true);
      voiceService.startListening(state.dialect, {
        onInterimTranscript: (interim) => setInputText(interim),
        onFinalTranscript: (finalSpeech) => {
          setInputText(finalSpeech);
          if (onAutoSend && finalSpeech.trim()) {
            onAutoSend(finalSpeech.trim());
          }
        },
        onError: (msg) => {
          setError(msg);
          setIsListening(false);
        },
        onEnd: () => setIsListening(false),
      });
    },
    [micSupported, state.dialect]
  );

  const handleUserSubmit = useCallback(
    async (overrideText?: string) => {
      const textToSend = (overrideText ?? inputText).trim();
      if (!textToSend || isLoading) return;

      voiceService.stopListening();
      voiceService.stopSpeaking();
      setIsListening(false);
      setInputText('');
      setError(null);

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: textToSend,
        timestamp: Date.now(),
      };

      const updatedHistory = [...messages, userMsg];
      setMessages(updatedHistory);
      setIsLoading(true);
      scrollToBottom();

      try {
        const targetVocab = state.phrasebook
          .filter((p) => p.status !== 'Mastered')
          .slice(0, 3)
          .map((p) => p.term);

        const res = await sendChatTurn({
          cefrLevel: state.cefrLevel,
          dialect: state.dialect,
          interest: state.selectedInterest,
          allInterests: state.interests,
          activityMode: activeMode,
          currentStreak: state.streakDays,
          targetVocab,
          messages: updatedHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          existingObjectives: activeMode === 'Roleplay Mission' ? objectives : undefined,
          initiateSession: false,
        });

        const assistantId = `a-${Date.now()}`;
        const aiMsg: ChatMessage = {
          id: assistantId,
          role: 'assistant',
          content: res.reply_spanish,
          translation: res.reply_english_translation,
          corrections: res.corrections,
          spotlight: res.spotlight_item,
          suggestedReplies: res.suggested_replies,
          xpEarned: res.gamification.xp_earned,
          xpReason: res.gamification.xp_reason,
          timestamp: Date.now(),
        };

        setMessages((prev) => [...prev, aiMsg]);
        if (res.corrections.length > 0) {
          setExpandedCorrectionsIds((prev) => ({ ...prev, [assistantId]: true }));
        }

        let justCompletedAllObjectives = false;
        if (activeMode === 'Roleplay Mission' && res.mission_objectives?.length) {
          setObjectives(res.mission_objectives);
          if (res.mission_scenario_title) {
            setMissionTitle(res.mission_scenario_title);
          }
          const allDone = res.mission_objectives.every((o) => o.completed);
          if (allDone && !missionCompleteCelebrated) {
            setMissionCompleteCelebrated(true);
            justCompletedAllObjectives = true;
          }
        }

        awardXp(res.gamification.xp_earned + (justCompletedAllObjectives ? 50 : 0), {
          completedMission: justCompletedAllObjectives,
        });

        scrollToBottom();

        voiceService.speak(res.reply_spanish, state.dialect, state.playbackSpeed, () => {
          if (autoListenRef.current && micSupported) {
            triggerMicCapture((spoken) => {
              void handleUserSubmit(spoken);
            });
          }
        });
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Connection issue with Profe Sol.');
      } finally {
        setIsLoading(false);
      }
    },
    [
      inputText,
      isLoading,
      messages,
      state.phrasebook,
      state.cefrLevel,
      state.dialect,
      state.selectedInterest,
      state.interests,
      state.streakDays,
      state.playbackSpeed,
      activeMode,
      objectives,
      missionCompleteCelebrated,
      awardXp,
      micSupported,
      triggerMicCapture,
    ]
  );

  const startFreshSession = useCallback(async () => {
    voiceService.stopSpeaking();
    voiceService.stopListening();
    setIsListening(false);
    setIsLoading(true);
    setError(null);
    setMessages([]);
    setObjectives([]);
    setMissionTitle(null);
    setMissionCompleteCelebrated(false);

    try {
      const targetVocab = state.phrasebook
        .filter((p) => p.status !== 'Mastered')
        .slice(0, 3)
        .map((p) => p.term);

      const res = await sendChatTurn({
        cefrLevel: state.cefrLevel,
        dialect: state.dialect,
        interest: state.selectedInterest,
        allInterests: state.interests,
        activityMode: activeMode,
        currentStreak: state.streakDays,
        targetVocab,
        messages: [],
        initiateSession: true,
      });

      const openingMsg: ChatMessage = {
        id: `a-init-${Date.now()}`,
        role: 'assistant',
        content: res.reply_spanish,
        translation: res.reply_english_translation,
        corrections: [],
        spotlight: res.spotlight_item,
        suggestedReplies: res.suggested_replies,
        timestamp: Date.now(),
      };

      setMessages([openingMsg]);
      if (activeMode === 'Roleplay Mission' && res.mission_objectives?.length) {
        setObjectives(res.mission_objectives);
        setMissionTitle(res.mission_scenario_title || `${state.selectedInterest} Roleplay`);
      }

      voiceService.speak(res.reply_spanish, state.dialect, state.playbackSpeed, () => {
        if (autoListenRef.current && micSupported) {
          triggerMicCapture((spoken) => {
            void handleUserSubmit(spoken);
          });
        }
      });
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not start session. Check your backend .env API configuration.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    state.cefrLevel,
    state.dialect,
    state.selectedInterest,
    state.interests,
    state.streakDays,
    state.phrasebook,
    state.playbackSpeed,
    activeMode,
    micSupported,
    triggerMicCapture,
    handleUserSubmit,
  ]);

  useEffect(() => {
    void startFreshSession();
    return () => {
      voiceService.stopSpeaking();
      voiceService.stopListening();
    };
    // Intentionally re-init only when interest, mode, level, or dialect changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.selectedInterest, activeMode, state.cefrLevel, state.dialect]);

  const togglePushToTalk = () => {
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
    } else {
      triggerMicCapture(
        state.autoListen
          ? (spoken) => {
              void handleUserSubmit(spoken);
            }
          : undefined
      );
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-5 pb-24 md:pb-6">
      {/* Main Chat & Voice Column */}
      <div
        className={`${
          activeMode === 'Roleplay Mission' ? 'lg:col-span-8' : 'lg:col-span-12'
        } flex flex-col card-surface overflow-hidden h-[calc(100vh-11.5rem)] min-h-[540px]`}
      >
        {/* Session Control Bar */}
        <div className="px-4 py-3 border-b-2 border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Switcher Pills */}
            <select
              value={activeMode}
              onChange={(e) =>
                updateProfile({ selectedMode: e.target.value as ActivityMode })
              }
              aria-label="Select Conversation Mode"
              className="px-3 py-1.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-extrabold text-emerald-700 dark:text-emerald-300 focus:outline-none"
            >
              {CONVERSATIONAL_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Topic: {state.selectedInterest}
            </span>
          </div>

          {/* Voice & Listening Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Speed Toggle: 0.75x Slow Tutor / 1.0x Natural */}
            <button
              type="button"
              onClick={() =>
                setPlaybackSpeed(state.playbackSpeed === 1.0 ? 0.75 : 1.0)
              }
              title="Toggle Tutor Audio Playback Speed"
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                state.playbackSpeed === 0.75
                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {state.playbackSpeed === 0.75 ? '🐢 0.75x Slow' : '⚡ 1.0x Natural'}
            </button>

            {/* Hands-Free Auto-Listen Toggle */}
            <button
              type="button"
              disabled={!micSupported}
              onClick={() => updateProfile({ autoListen: !state.autoListen })}
              title={
                micSupported
                  ? 'Hands-Free Auto-Listen: automatically listen & send after Profe Sol finishes speaking'
                  : 'SpeechRecognition is not supported in this browser'
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition disabled:opacity-40 ${
                state.autoListen
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-400'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Hands-Free</span>
            </button>

            {/* Listening Challenge Mode (Blur Text) */}
            <button
              type="button"
              onClick={() =>
                updateProfile({
                  listeningChallengeMode: !state.listeningChallengeMode,
                })
              }
              title="Blur incoming Spanish text to train pure listening comprehension first"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                state.listeningChallengeMode
                  ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border-indigo-400'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>Blind Listen</span>
            </button>

            <button
              type="button"
              onClick={() => void startFreshSession()}
              title="Restart Session"
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mission Complete Celebration Banner */}
        {missionCompleteCelebrated && activeMode === 'Roleplay Mission' && (
          <div className="px-4 py-3 bg-gradient-to-r from-amber-400/20 via-emerald-400/20 to-teal-400/20 border-b border-emerald-300 dark:border-emerald-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-800 dark:text-emerald-200">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>¡Misión Cumplida! All 3 objectives completed (+50 Bonus XP)!</span>
            </div>
            <button
              onClick={() => void startFreshSession()}
              className="btn-amber px-3 py-1 text-xs"
            >
              New Mission
            </button>
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {messages.map((msg, idx) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[80%] px-4 py-3 rounded-3xl rounded-br-lg bg-emerald-500 text-white font-semibold text-sm shadow-sm">
                    {msg.content}
                  </div>
                </div>
              );
            }

            const isBlurred =
              state.listeningChallengeMode && !revealedSpanishIds[msg.id];
            const showTranslation = Boolean(shownTranslationIds[msg.id]);
            const correctionsExpanded = Boolean(expandedCorrectionsIds[msg.id]);
            const isLatestTurn = idx === messages.length - 1;
            const saved = msg.spotlight ? isPhraseSaved(msg.spotlight.term) : false;

            return (
              <div key={msg.id} className="space-y-3 max-w-2xl">
                {/* Main Profe Sol Bubble */}
                <div className="p-4 sm:p-5 rounded-3xl rounded-tl-lg bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center">
                        ☀
                      </span>
                      <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
                        Profe Sol
                      </span>
                      {msg.xpEarned && msg.xpEarned > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                          <Sparkles className="w-3 h-3" />+{msg.xpEarned} XP
                        </span>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        voiceService.speak(
                          msg.content,
                          state.dialect,
                          state.playbackSpeed
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 text-xs font-bold shadow-sm hover:bg-emerald-50"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Replay
                    </button>
                  </div>

                  {/* Spanish Text (Blurred if Listening Challenge Mode active) */}
                  <div className="relative">
                    <p
                      className={`text-base font-semibold leading-relaxed transition ${
                        isBlurred ? 'blur-md select-none' : ''
                      }`}
                    >
                      {msg.content}
                    </p>
                    {isBlurred && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSpanishIds((prev) => ({
                            ...prev,
                            [msg.id]: true,
                          }))
                        }
                        className="absolute inset-0 flex items-center justify-center bg-slate-900/10 dark:bg-slate-950/30 rounded-xl"
                      >
                        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-extrabold shadow-sm flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5 text-indigo-500" />
                          Tap to Reveal Text
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Peek English Translation Toggle */}
                  {msg.translation && (
                    <div className="pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                      <button
                        type="button"
                        onClick={() =>
                          setShownTranslationIds((prev) => ({
                            ...prev,
                            [msg.id]: !prev[msg.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-600 dark:text-slate-400 transition"
                      >
                        <Languages className="w-3.5 h-3.5" />
                        {showTranslation
                          ? 'Hide English Translation'
                          : 'Peek English Translation'}
                      </button>
                      {showTranslation && (
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 italic">
                          {msg.translation}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Collapsible Gentle Corrections Card (Soft Coral) */}
                {msg.corrections && msg.corrections.length > 0 && (
                  <div className="rounded-2xl border border-coral-200 dark:border-coral-600/40 bg-coral-50/80 dark:bg-coral-900/20 overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCorrectionsIds((prev) => ({
                          ...prev,
                          [msg.id]: !prev[msg.id],
                        }))
                      }
                      className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-extrabold text-coral-600 dark:text-coral-200"
                    >
                      <span>
                        Gentle Coaching ({msg.corrections.length}{' '}
                        {msg.corrections.length === 1 ? 'tip' : 'tips'})
                      </span>
                      {correctionsExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {correctionsExpanded && (
                      <div className="px-4 pb-3 space-y-2.5">
                        {msg.corrections.map((c, cIdx) => (
                          <div
                            key={cIdx}
                            className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/60 text-xs space-y-1"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="line-through text-slate-400">{c.original}</span>
                              <span className="text-slate-400">→</span>
                              <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                                {c.improved}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  voiceService.speak(
                                    c.improved,
                                    state.dialect,
                                    state.playbackSpeed
                                  )
                                }
                                className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-slate-600 dark:text-slate-300">{c.explanation}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Spotlight Word / Idiom Card */}
                {msg.spotlight && (
                  <div className="px-4 py-3 rounded-2xl border border-teal-200 dark:border-teal-800/70 bg-teal-50/50 dark:bg-teal-950/30 flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-teal-500/15 text-teal-700 dark:text-teal-300">
                          Spotlight {msg.spotlight.type}
                        </span>
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                          {msg.spotlight.term}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            voiceService.speak(
                              msg.spotlight!.term,
                              state.dialect,
                              state.playbackSpeed
                            )
                          }
                          title="Hear pronunciation"
                          className="p-1 rounded-lg text-teal-600 dark:text-teal-400 hover:bg-teal-100 dark:hover:bg-teal-900/60"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                        {msg.spotlight.meaning}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                        &ldquo;{msg.spotlight.example}&rdquo;
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => savePhrase(msg.spotlight!, state.selectedInterest)}
                      className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                        saved
                          ? 'bg-emerald-500 text-white border-emerald-500'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      {saved ? (
                        <>
                          <BookmarkCheck className="w-3.5 h-3.5" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-3.5 h-3.5" />
                          Save
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Stuck? Suggested Replies (shown on latest assistant turn) */}
                {isLatestTurn &&
                  msg.suggestedReplies &&
                  msg.suggestedReplies.length > 0 &&
                  !isLoading && (
                    <div className="space-y-1.5 pt-1">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        Stuck? Try saying or clicking:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {msg.suggestedReplies.map((reply, rIdx) => (
                          <div
                            key={rIdx}
                            className="inline-flex items-center rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                voiceService.speak(
                                  reply,
                                  state.dialect,
                                  state.playbackSpeed
                                )
                              }
                              title="Hear how to pronounce this reply"
                              className="px-2.5 py-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 border-r border-slate-200 dark:border-slate-800"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleUserSubmit(reply)}
                              className="px-3 py-2 text-xs font-bold text-left hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition"
                            >
                              {reply}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
              <span>Profe Sol is thinking...</span>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-2xl bg-coral-50 dark:bg-coral-900/30 border border-coral-200 text-coral-600 dark:text-coral-200 text-xs font-semibold flex items-center justify-between gap-3">
              <span>{error}</span>
              <button
                onClick={() => void startFreshSession()}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Retry
              </button>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Bottom Input + Push-to-Talk Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleUserSubmit();
          }}
          className="p-3 sm:p-4 border-t-2 border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2.5"
        >
          <button
            type="button"
            disabled={!micSupported || isLoading}
            onClick={togglePushToTalk}
            title={
              micSupported
                ? isListening
                  ? 'Tap to stop recording'
                  : 'Push to Talk in Spanish'
                : 'Browser lacks Web Speech Recognition — text chat + TTS audio remain active'
            }
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition ${
              isListening
                ? 'bg-rose-500 text-white animate-pulse shadow-[0_4px_0_0_#be123c]'
                : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border-2 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isListening
                ? 'Listening in Spanish... speak now!'
                : `Message Profe Sol in Spanish (${state.cefrLevel})...`
            }
            className="flex-1 px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold focus:border-emerald-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="btn-primary px-5 py-3 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>

      {/* Live Roleplay Mission Sidebar */}
      {activeMode === 'Roleplay Mission' && (
        <aside className="lg:col-span-4 card-surface p-5 h-fit space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
              Roleplay Checklist
            </span>
            <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
              +50 Bonus XP
            </span>
          </div>

          <h3 className="font-extrabold text-lg">
            {missionTitle || `Loading ${state.selectedInterest} Scenario...`}
          </h3>

          <div className="space-y-3">
            {objectives.length === 0 ? (
              <p className="text-xs text-slate-500">
                Generating your 3 scenario objectives...
              </p>
            ) : (
              objectives.map((obj, idx) => (
                <div
                  key={obj.id || idx}
                  className={`p-3.5 rounded-2xl border-2 flex items-start gap-3 transition ${
                    obj.completed
                      ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                  }`}
                >
                  {obj.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <span
                    className={`text-xs font-bold leading-relaxed ${
                      obj.completed ? 'line-through text-emerald-700 dark:text-emerald-300' : ''
                    }`}
                  >
                    {obj.description}
                  </span>
                </div>
              ))
            )}
          </div>
        </aside>
      )}
    </div>
  );
};
```

---

### `client/src/components/VocabSprint.tsx`

```typescript
import React, { useState, useEffect, useCallback } from 'react';
import {
  Heart,
  Zap,
  Volume2,
  CheckCircle2,
  XCircle,
  Loader2,
  Bookmark,
  BookmarkCheck,
  Trophy,
  RotateCcw,
} from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import { fetchVocabDrill } from '../services/apiClient';
import { voiceService } from '../services/voiceService';
import type { DrillSetResponse } from '../types';

interface VocabSprintProps {
  customSavedQuizMode?: boolean;
  onExitCustomQuiz?: () => void;
}

function normalizeAnswer(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/[¡!¿?.,;:"']/g, '')
    .replace(/\s+/g, ' ');
}

export const VocabSprint: React.FC<VocabSprintProps> = ({
  customSavedQuizMode = false,
  onExitCustomQuiz,
}) => {
  const { state, awardXp, savePhrase, isPhraseSaved } = useLearner();

  const [drill, setDrill] = useState<DrillSetResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [roundIdx, setRoundIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Answer state
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [typedListeningInput, setTypedListeningInput] = useState('');
  const [useTypingInListening, setUseTypingInListening] = useState(false);

  const [checkedStatus, setCheckedStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [finished, setFinished] = useState(false);

  const loadSprint = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setFinished(false);
    setRoundIdx(0);
    setHearts(3);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setSelectedOption('');
    setSelectedTileIndices([]);
    setTypedListeningInput('');
    setCheckedStatus('idle');

    try {
      const savedSubset =
        customSavedQuizMode && state.phrasebook.length > 0
          ? state.phrasebook.slice(0, 8).map((p) => ({
              term: p.term,
              meaning: p.meaning,
              type: p.type,
            }))
          : undefined;

      const data = await fetchVocabDrill({
        cefrLevel: state.cefrLevel,
        dialect: state.dialect,
        interest: customSavedQuizMode ? 'Personal Phrasebook' : state.selectedInterest,
        savedItems: savedSubset,
      });

      setDrill(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to generate Vocab & Idiom Sprint.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    customSavedQuizMode,
    state.phrasebook,
    state.cefrLevel,
    state.dialect,
    state.selectedInterest,
  ]);

  useEffect(() => {
    void loadSprint();
    return () => voiceService.stopSpeaking();
  }, [loadSprint]);

  const currentQuestion = drill?.questions[roundIdx];

  useEffect(() => {
    if (currentQuestion && !finished && checkedStatus === 'idle') {
      if (currentQuestion.type === 'listening' || currentQuestion.type === 'multiple_choice') {
        voiceService.speak(
          currentQuestion.audio_spanish,
          state.dialect,
          state.playbackSpeed
        );
      }
    }
  }, [currentQuestion, finished, checkedStatus, state.dialect, state.playbackSpeed]);

  if (isLoading) {
    return (
      <div className="card-surface p-12 flex flex-col items-center justify-center text-center space-y-4">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
        <div>
          <h3 className="font-extrabold text-lg">
            Building your {state.cefrLevel} Vocab &amp; Idiom Sprint...
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Tailoring 5 interactive rounds around{' '}
            {customSavedQuizMode ? 'your saved Phrasebook words' : state.selectedInterest}
          </p>
        </div>
      </div>
    );
  }

  if (error || !drill || !currentQuestion) {
    return (
      <div className="card-surface p-8 text-center space-y-4">
        <p className="text-sm font-bold text-coral-600 dark:text-coral-300">
          {error || 'Could not load sprint.'}
        </p>
        <button onClick={() => void loadSprint()} className="btn-primary px-6 py-3 text-sm">
          <RotateCcw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    );
  }

  if (finished) {
    const baseXp = correctCount * 12;
    const comboBonus = maxCombo >= 3 ? 25 : maxCombo * 5;
    const heartsBonus = hearts * 5;
    const totalEarned = baseXp + comboBonus + heartsBonus;

    return (
      <div className="card-surface max-w-xl mx-auto p-8 text-center space-y-6 mb-24 md:mb-8">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-amber-400 to-emerald-500 flex items-center justify-center text-white shadow-lg">
          <Trophy className="w-10 h-10" />
        </div>

        <div>
          <h2 className="text-2xl font-extrabold">
            {hearts > 0 ? '¡Sprint Completado!' : 'Out of Hearts — Great Effort!'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {drill.lesson_title}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800">
            <div className="text-xs font-bold text-slate-500">Accuracy</div>
            <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {correctCount}/5
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800">
            <div className="text-xs font-bold text-slate-500">Best Combo</div>
            <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
              {maxCombo}x
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800">
            <div className="text-xs font-bold text-slate-500">XP Earned</div>
            <div className="text-xl font-extrabold text-teal-600 dark:text-teal-400 mt-0.5">
              +{totalEarned}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          {customSavedQuizMode && onExitCustomQuiz && (
            <button
              onClick={onExitCustomQuiz}
              className="btn-secondary px-6 py-3 text-sm"
            >
              Back to Phrasebook
            </button>
          )}
          <button onClick={() => void loadSprint()} className="btn-primary px-6 py-3 text-sm">
            <RotateCcw className="w-4 h-4" />
            New 5-Round Sprint
          </button>
        </div>
      </div>
    );
  }

  const builtTileSentence = selectedTileIndices
    .map((idx) => currentQuestion.word_tiles[idx])
    .join(' ');

  const userCandidateAnswer =
    currentQuestion.type === 'word_tiles'
      ? builtTileSentence
      : currentQuestion.type === 'listening' && useTypingInListening
        ? typedListeningInput
        : selectedOption;

  const handleCheckAnswer = () => {
    if (!userCandidateAnswer.trim()) return;

    const isRight =
      normalizeAnswer(userCandidateAnswer) ===
      normalizeAnswer(currentQuestion.correct_answer);

    if (isRight) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));
      setCorrectCount((c) => c + 1);
      setCheckedStatus('correct');
      voiceService.speak(currentQuestion.audio_spanish, state.dialect, state.playbackSpeed);
    } else {
      setCombo(0);
      setHearts((h) => Math.max(0, h - 1));
      setCheckedStatus('wrong');
    }
  };

  const handleContinue = () => {
    const nextHearts = hearts;
    if (nextHearts === 0 || roundIdx >= drill.questions.length - 1) {
      const finalCorrect = correctCount;
      const baseXp = finalCorrect * 12;
      const comboBonus = maxCombo >= 3 ? 25 : maxCombo * 5;
      const heartsBonus = nextHearts * 5;
      awardXp(baseXp + comboBonus + heartsBonus, { completedSprint: nextHearts > 0 });
      setFinished(true);
      return;
    }

    setRoundIdx((i) => i + 1);
    setSelectedOption('');
    setSelectedTileIndices([]);
    setTypedListeningInput('');
    setCheckedStatus('idle');
  };

  const savedSpotlight = isPhraseSaved(currentQuestion.spotlight.term);

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-24 md:pb-8">
      {/* Top Progress + Hearts + Combo Multiplier Bar */}
      <div className="card-surface p-4 flex items-center gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
            <span className="text-slate-500">
              {drill.lesson_title} • Round {roundIdx + 1}/5
            </span>
            {combo >= 2 && (
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 animate-bounce">
                <Zap className="w-3.5 h-3.5 fill-amber-500" />
                {combo}x Combo!
              </span>
            )}
          </div>
          <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${((roundIdx + 1) / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* 3 Hearts */}
        <div className="flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800">
          {[0, 1, 2].map((hIdx) => (
            <Heart
              key={hIdx}
              className={`w-4 h-4 transition ${
                hIdx < hearts
                  ? 'text-rose-500 fill-rose-500'
                  : 'text-slate-300 dark:text-slate-700'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Question Card */}
      <div className="card-surface p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            {currentQuestion.type.replace('_', ' ')}
          </span>
          <h3 className="text-xl font-extrabold">{currentQuestion.prompt_english}</h3>
        </div>

        {/* Audio / Spanish Context Box */}
        {(currentQuestion.spanish_context || currentQuestion.type === 'listening') && (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border-2 border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
            {currentQuestion.type === 'listening' ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    voiceService.speak(
                      currentQuestion.audio_spanish,
                      state.dialect,
                      1.0
                    )
                  }
                  className="btn-primary px-5 py-3 text-sm"
                >
                  <Volume2 className="w-5 h-5" />
                  Play Audio (1.0x)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    voiceService.speak(
                      currentQuestion.audio_spanish,
                      state.dialect,
                      0.75
                    )
                  }
                  className="btn-secondary px-4 py-3 text-xs"
                >
                  🐢 Slow (0.75x)
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between w-full gap-3">
                <p className="font-extrabold text-lg">{currentQuestion.spanish_context}</p>
                <button
                  type="button"
                  onClick={() =>
                    voiceService.speak(
                      currentQuestion.audio_spanish,
                      state.dialect,
                      state.playbackSpeed
                    )
                  }
                  className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 shrink-0"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Exercise Type 1, 2, 4: Options (or Type Toggle for Listening) */}
        {currentQuestion.type !== 'word_tiles' && (
          <div className="space-y-3">
            {currentQuestion.type === 'listening' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={checkedStatus !== 'idle'}
                  onClick={() => setUseTypingInListening((v) => !v)}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  {useTypingInListening
                    ? 'Switch to Multiple-Choice Options'
                    : 'Want a harder test? Type exact English meaning'}
                </button>
              </div>
            )}

            {currentQuestion.type === 'listening' && useTypingInListening ? (
              <input
                type="text"
                disabled={checkedStatus !== 'idle'}
                value={typedListeningInput}
                onChange={(e) => setTypedListeningInput(e.target.value)}
                placeholder="Type the English meaning you heard..."
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold focus:border-emerald-500 focus:outline-none"
              />
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const chosen = selectedOption === opt;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={checkedStatus !== 'idle'}
                      onClick={() => setSelectedOption(opt)}
                      className={`p-4 rounded-2xl border-2 text-left font-bold text-sm transition ${
                        chosen
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 shadow-[0_3px_0_0_#10b981]'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Exercise Type 3: Tap-the-Word-Tiles Sentence Builder */}
        {currentQuestion.type === 'word_tiles' && (
          <div className="space-y-5">
            {/* Assembled Sentence Tray */}
            <div className="min-h-[68px] p-3.5 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 flex flex-wrap gap-2 items-center">
              {selectedTileIndices.length === 0 ? (
                <span className="text-xs font-semibold text-slate-400">
                  Tap Spanish word tiles below in order to build the sentence...
                </span>
              ) : (
                selectedTileIndices.map((tileIdx, pos) => (
                  <button
                    key={`${tileIdx}-${pos}`}
                    type="button"
                    disabled={checkedStatus !== 'idle'}
                    onClick={() =>
                      setSelectedTileIndices((prev) =>
                        prev.filter((_, i) => i !== pos)
                      )
                    }
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 text-white font-bold text-sm shadow-[0_2px_0_0_#059669]"
                  >
                    {currentQuestion.word_tiles[tileIdx]}
                  </button>
                ))
              )}
            </div>

            {/* Available Word Bank */}
            <div className="flex flex-wrap gap-2.5 justify-center">
              {currentQuestion.word_tiles.map((word, idx) => {
                const used = selectedTileIndices.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={used || checkedStatus !== 'idle'}
                    onClick={() => {
                      voiceService.speak(word, state.dialect, 1.0);
                      setSelectedTileIndices((prev) => [...prev, idx]);
                    }}
                    className={`px-4 py-2.5 rounded-xl font-bold text-sm border-2 transition ${
                      used
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-transparent cursor-default'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-400 shadow-[0_3px_0_0_#cbd5e1] dark:shadow-[0_3px_0_0_#1e293b]'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Immediate Green / Red Feedback Banner */}
        {checkedStatus !== 'idle' && (
          <div
            className={`p-4 rounded-2xl border-2 space-y-2 ${
              checkedStatus === 'correct'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                : 'bg-coral-50 dark:bg-coral-900/30 border-coral-500 text-coral-900 dark:text-coral-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-extrabold text-sm">
                {checkedStatus === 'correct' ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span>¡Excelente! Spot on!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-coral-600" />
                    <span>Correct Answer: {currentQuestion.correct_answer}</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  savePhrase(currentQuestion.spotlight, drill.interest)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold"
              >
                {savedSpotlight ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    Save &ldquo;{currentQuestion.spotlight.term}&rdquo;
                  </>
                )}
              </button>
            </div>

            <p className="text-xs leading-relaxed opacity-90">
              {currentQuestion.explanation}
            </p>
          </div>
        )}

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          {checkedStatus === 'idle' ? (
            <button
              type="button"
              disabled={!userCandidateAnswer.trim()}
              onClick={handleCheckAnswer}
              className="btn-primary w-full sm:w-auto px-8 py-3.5 text-sm disabled:opacity-50"
            >
              Check Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={handleContinue}
              className="btn-primary w-full sm:w-auto px-8 py-3.5 text-sm"
            >
              {hearts === 0 || roundIdx === 4 ? 'See Sprint Results' : 'Continue'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
```

---

### `client/src/components/PhrasebookView.tsx`

```typescript
import React, { useState } from 'react';
import {
  Volume2,
  Trash2,
  Zap,
  Search,
  BookMarked,
  CheckCircle2,
} from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import { voiceService } from '../services/voiceService';
import type { PhraseStatus } from '../types';

const STATUS_CYCLE: PhraseStatus[] = ['New', 'Learning', 'Mastered'];

interface PhrasebookViewProps {
  onLaunchSavedQuiz: () => void;
}

export const PhrasebookView: React.FC<PhrasebookViewProps> = ({
  onLaunchSavedQuiz,
}) => {
  const { state, updatePhraseStatus, deletePhrase } = useLearner();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PhraseStatus>('All');

  const filtered = state.phrasebook.filter((item) => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.term.toLowerCase().includes(q) ||
      item.meaning.toLowerCase().includes(q) ||
      item.interest.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const cycleStatus = (id: string, current: PhraseStatus) => {
    const nextIdx = (STATUS_CYCLE.indexOf(current) + 1) % STATUS_CYCLE.length;
    updatePhraseStatus(id, STATUS_CYCLE[nextIdx]);
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Header & Quiz Me CTA */}
      <section className="card-surface p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold flex items-center gap-2.5">
            <BookMarked className="w-6 h-6 text-emerald-500" />
            Personal Phrasebook
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {state.phrasebook.length} saved words, phrases &amp; regional idioms
          </p>
        </div>

        <button
          type="button"
          disabled={state.phrasebook.length === 0}
          onClick={onLaunchSavedQuiz}
          className="btn-amber px-5 py-3 text-sm disabled:opacity-40"
        >
          <Zap className="w-4 h-4" />
          Quiz Me on Saved Words
        </button>
      </section>

      {/* Search & Status Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Spanish phrases, meanings, or interests..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-semibold focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(['All', 'New', 'Learning', 'Mastered'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                statusFilter === st
                  ? 'bg-emerald-500 text-white border-emerald-500'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Phrase Cards List */}
      {filtered.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-2">
          <p className="font-extrabold text-base">No saved phrases match yet</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Bookmark Spotlight Words &amp; Idioms during Voice Tutor conversations or Vocab
            Sprints to build your custom deck!
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const statusColor =
              item.status === 'Mastered'
                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                : item.status === 'Learning'
                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-300'
                  : 'bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border-sky-300';

            return (
              <div
                key={item.id}
                className="card-surface p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-extrabold text-lg">{item.term}</h3>
                      <button
                        type="button"
                        onClick={() =>
                          voiceService.speak(
                            `${item.term}. ${item.example}`,
                            state.dialect,
                            state.playbackSpeed
                          )
                        }
                        title="Listen to term & example"
                        className="p-1.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => cycleStatus(item.id, item.status)}
                      title="Click to cycle status: New → Learning → Mastered"
                      className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1 ${statusColor}`}
                    >
                      {item.status === 'Mastered' && (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {item.status}
                    </button>
                  </div>

                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {item.meaning}
                  </p>
                  <p className="text-xs italic text-slate-500 dark:text-slate-400">
                    &ldquo;{item.example}&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {item.cefrLevel}
                    </span>
                    <span>{item.interest}</span>
                    <span>• {item.type}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => deletePhrase(item.id)}
                    title="Delete phrase"
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
```

---

### `client/src/components/SettingsProfileView.tsx`

```typescript
import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Trophy,
  Sparkles,
  BookmarkCheck,
  CheckCircle2,
  Zap,
  Flame,
  Wand2,
  RotateCcw,
} from 'lucide-react';
import {
  ACHIEVEMENTS_CATALOG,
  CEFR_DETAILS,
  DIALECT_OPTIONS,
  getLearnerRank,
} from '../constants';
import { useLearner } from '../context/LearnerContext';
import type { CEFRLevel, Dialect } from '../types';

const BADGE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  BookmarkCheck,
  CheckCircle2,
  Zap,
  Flame,
  Trophy,
};

export const SettingsProfileView: React.FC<{ onOpenPlacement: () => void }> = ({
  onOpenPlacement,
}) => {
  const {
    state,
    updateProfile,
    exportProgressJson,
    importProgressJson,
    resetAllProgress,
  } = useLearner();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const rank = getLearnerRank(state.totalXp);

  const handleDownloadBackup = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hablaquest-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = await file.text();
    const result = importProgressJson(raw);
    if (result.ok) {
      setImportFeedback('Progress imported successfully!');
    } else {
      setImportFeedback(result.error || 'Import failed.');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-8 pb-24 md:pb-10">
      {/* Learner Rank & Stats Summary */}
      <section className="card-surface p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md">
            {state.cefrLevel}
          </div>
          <div>
            <h2 className="text-2xl font-extrabold">{state.name}</h2>
            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {rank.title} • {state.totalXp} Total XP (Next rank at {rank.nextThreshold} XP)
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {state.completedMissionsCount} Roleplay Missions • {state.completedSprintsCount}{' '}
              Vocab Sprints
            </p>
          </div>
        </div>

        <button onClick={onOpenPlacement} className="btn-amber px-4 py-3 text-xs">
          <Wand2 className="w-4 h-4" />
          5-Question AI Placement Check
        </button>
      </section>

      {/* Unlockable Achievements Grid */}
      <section className="space-y-4">
        <h3 className="text-lg font-extrabold">Achievements &amp; Badges</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS_CATALOG.map((badge) => {
            const unlocked = state.unlockedBadges.includes(badge.id);
            const Icon = BADGE_ICON_MAP[badge.icon] || Trophy;
            return (
              <div
                key={badge.id}
                className={`card-surface p-4 flex items-start gap-3.5 transition ${
                  unlocked
                    ? 'border-amber-400/80 bg-amber-50/40 dark:bg-amber-950/20'
                    : 'opacity-55 grayscale'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    unlocked
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-extrabold text-sm">{badge.title}</div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Learning Calibration Settings */}
      <section className="card-surface p-6 sm:p-8 space-y-6">
        <h3 className="text-lg font-extrabold">Learning Preferences</h3>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={state.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              Daily XP Goal
            </label>
            <div className="flex gap-2">
              {([50, 100, 200] as const).map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => updateProfile({ dailyGoalXp: goal })}
                  className={`flex-1 py-2.5 rounded-2xl font-extrabold text-sm border-2 transition ${
                    state.dailyGoalXp === goal
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {goal} XP
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              CEFR Spanish Level
            </label>
            <select
              value={state.cefrLevel}
              onChange={(e) =>
                updateProfile({ cefrLevel: e.target.value as CEFRLevel })
              }
              className="w-full px-4 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-sm"
            >
              {CEFR_DETAILS.map((c) => (
                <option key={c.level} value={c.level}>
                  {c.level} — {c.name} ({c.tagline})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              Regional Spanish Dialect
            </label>
            <select
              value={state.dialect}
              onChange={(e) =>
                updateProfile({ dialect: e.target.value as Dialect })
              }
              className="w-full px-4 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-sm"
            >
              {DIALECT_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Data Portability: Export / Import JSON */}
      <section className="card-surface p-6 sm:p-8 space-y-4">
        <div>
          <h3 className="text-lg font-extrabold">Backup &amp; Restore Progress</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Export your XP, streak, badges, and Phrasebook as JSON or restore from a backup.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="btn-primary px-5 py-2.5 text-sm"
          >
            <Download className="w-4 h-4" />
            Export Progress JSON
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={(e) => void handleFileSelected(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary px-5 py-2.5 text-sm"
          >
            <Upload className="w-4 h-4" />
            Import Progress JSON
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all local XP, Phrasebook items, and onboarding?')) {
                resetAllProgress();
              }
            }}
            className="ml-auto px-4 py-2.5 rounded-2xl text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Local Data
          </button>
        </div>

        {importFeedback && (
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            {importFeedback}
          </p>
        )}
      </section>
    </div>
  );
};
```

---

### `client/src/App.tsx`

```typescript
import React, { useState } from 'react';
import { Trophy, X } from 'lucide-react';
import { LearnerProvider, useLearner } from './context/LearnerContext';
import { Navigation } from './components/Navigation';
import { TopHud } from './components/TopHud';
import { OnboardingModal } from './components/OnboardingModal';
import { PlacementCheckModal } from './components/PlacementCheckModal';
import { ExploreHub } from './components/ExploreHub';
import { TutorSession } from './components/TutorSession';
import { VocabSprint } from './components/VocabSprint';
import { PhrasebookView } from './components/PhrasebookView';
import { SettingsProfileView } from './components/SettingsProfileView';
import type { ActivityMode, Dialect, NavTab } from './types';

const HablaQuestShell: React.FC = () => {
  const { state, selectInterestAndMode, recentBadgeToast, dismissBadgeToast } =
    useLearner();

  const [activeTab, setActiveTab] = useState<NavTab>('explore');
  const [customSavedQuizMode, setCustomSavedQuizMode] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);
  const [onboardingDraft, setOnboardingDraft] = useState<{
    name: string;
    dialect: Dialect;
    interests: string[];
  } | null>(null);

  const handleStartActivity = (interest: string, mode: ActivityMode) => {
    selectInterestAndMode(interest, mode);
    if (mode === 'Vocab & Idiom Sprint') {
      setCustomSavedQuizMode(false);
      setActiveTab('sprint');
    } else {
      setActiveTab('tutor');
    }
  };

  const handleLaunchSavedQuiz = () => {
    setCustomSavedQuizMode(true);
    setActiveTab('sprint');
  };

  return (
    <div className="min-h-screen flex flex-col md:pl-64">
      <Navigation
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'sprint') {
            setCustomSavedQuizMode(false);
          }
          setActiveTab(tab);
        }}
      />

      <TopHud
        onOpenPlacement={() => {
          setOnboardingDraft(null);
          setPlacementOpen(true);
        }}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 lg:px-8 py-6">
        {activeTab === 'explore' && (
          <ExploreHub
            onStartActivity={handleStartActivity}
            onOpenPlacement={() => {
              setOnboardingDraft(null);
              setPlacementOpen(true);
            }}
          />
        )}

        {activeTab === 'tutor' && <TutorSession />}

        {activeTab === 'sprint' && (
          <VocabSprint
            customSavedQuizMode={customSavedQuizMode}
            onExitCustomQuiz={() => {
              setCustomSavedQuizMode(false);
              setActiveTab('phrasebook');
            }}
          />
        )}

        {activeTab === 'phrasebook' && (
          <PhrasebookView onLaunchSavedQuiz={handleLaunchSavedQuiz} />
        )}

        {activeTab === 'profile' && (
          <SettingsProfileView
            onOpenPlacement={() => {
              setOnboardingDraft(null);
              setPlacementOpen(true);
            }}
          />
        )}
      </main>

      {/* First-Run Onboarding Modal */}
      {!state.onboarded && !placementOpen && (
        <OnboardingModal
          onLaunchPlacementCheck={(draft) => {
            setOnboardingDraft(draft);
            setPlacementOpen(true);
          }}
        />
      )}

      {/* 5-Question AI Placement Evaluator Modal */}
      <PlacementCheckModal
        isOpen={placementOpen}
        onClose={() => setPlacementOpen(false)}
        onboardingDraft={onboardingDraft}
      />

      {/* Newly Unlocked Achievement Toast */}
      {recentBadgeToast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 card-surface px-5 py-4 border-amber-400 bg-amber-50 dark:bg-slate-900 shadow-xl flex items-center gap-3 animate-bounce">
          <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Achievement Unlocked!
            </div>
            <div className="font-extrabold text-sm">{recentBadgeToast}</div>
          </div>
          <button
            onClick={dismissBadgeToast}
            className="p-1 text-slate-400 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <LearnerProvider>
      <HablaQuestShell />
    </LearnerProvider>
  );
};

export default App;
```

---

### `client/src/main.tsx`

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

## Verification & Running Instructions

1. **Create the workspace files** according to the directory tree above, then install dependencies from the root folder:
   ```bash
   npm install
   ```
2. **Configure `.env`** in the workspace root (`cp .env.example .env`) using either `GEMINI_API_KEY` (`GOOGLE_GENAI_USE_ENTERPRISE=false`) or Google Cloud Vertex AI Application Default Credentials (`GOOGLE_GENAI_USE_ENTERPRISE=true`, `GOOGLE_CLOUD_PROJECT`, and `GOOGLE_CLOUD_LOCATION`) via the unified `@google/genai` SDK.
3. **Run full TypeScript verification & launch both servers concurrently:**
   ```bash
   npm run typecheck
   npm run dev
   ```
4. Open **`http://localhost:5173`** in Chrome, Edge, or Safari to complete onboarding (or launch the 5-Question AI Placement Check) and start practicing Spanish with **Profe Sol**.