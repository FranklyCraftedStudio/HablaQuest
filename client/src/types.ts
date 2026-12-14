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
