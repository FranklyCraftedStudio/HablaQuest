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

const INPUT_COST_PER_MILLION = 1.5;
const OUTPUT_COST_PER_MILLION = 7.5;

function logTokenUsage(
  route: string,
  usage?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    thoughtsTokenCount?: number;
  }
): void {
  if (!usage) return;
  const input = usage.promptTokenCount ?? 0;
  const output = usage.candidatesTokenCount ?? 0;
  const thoughts = usage.thoughtsTokenCount ?? 0;
  const estCost =
    (input * INPUT_COST_PER_MILLION + (output + thoughts) * OUTPUT_COST_PER_MILLION) /
    1_000_000;

  console.log(
    `[USAGE] ${route} | in: ${input.toLocaleString()} | out: ${output.toLocaleString()} (think: ${thoughts.toLocaleString()}) | est: $${estCost.toFixed(4)}`
  );
}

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
// POST /api/chat — Structured Tutor Conversation Turn (LOW Thinking)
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
        thinkingConfig: {
          thinkingLevel: 'LOW' as never,
        },
        responseMimeType: 'application/json',
        responseSchema: TutorChatGenAISchema,
      },
    });

    logTokenUsage('/api/chat', response.usageMetadata);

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

    logTokenUsage('/api/generate-drill', response.usageMetadata);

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

    logTokenUsage('/api/placement-evaluate', response.usageMetadata);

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