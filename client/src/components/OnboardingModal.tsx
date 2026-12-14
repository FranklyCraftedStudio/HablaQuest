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
