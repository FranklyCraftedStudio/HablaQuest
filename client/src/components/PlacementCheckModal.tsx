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
