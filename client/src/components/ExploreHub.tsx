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
