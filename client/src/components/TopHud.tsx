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
