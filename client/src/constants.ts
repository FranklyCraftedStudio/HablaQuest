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
