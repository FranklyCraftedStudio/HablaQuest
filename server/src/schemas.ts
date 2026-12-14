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
