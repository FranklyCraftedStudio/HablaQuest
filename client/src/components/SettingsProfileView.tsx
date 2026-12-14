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
