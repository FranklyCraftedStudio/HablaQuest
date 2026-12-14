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
