import React, { useState, useEffect, useCallback } from 'react';
import {
  Heart,
  Zap,
  Volume2,
  CheckCircle2,
  XCircle,
  Loader2,
  Bookmark,
  BookmarkCheck,
  Trophy,
  RotateCcw,
} from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import { fetchVocabDrill } from '../services/apiClient';
import { voiceService } from '../services/voiceService';
import type { DrillSetResponse } from '../types';

interface VocabSprintProps {
  customSavedQuizMode?: boolean;
  onExitCustomQuiz?: () => void;
}

function normalizeAnswer(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/[¡!¿?.,;:"']/g, '')
    .replace(/\s+/g, ' ');
}

export const VocabSprint: React.FC<VocabSprintProps> = ({
  customSavedQuizMode = false,
  onExitCustomQuiz,
}) => {
  const { state, awardXp, savePhrase, isPhraseSaved } = useLearner();

  const [drill, setDrill] = useState<DrillSetResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [roundIdx, setRoundIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Answer state
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [typedListeningInput, setTypedListeningInput] = useState('');
  const [useTypingInListening, setUseTypingInListening] = useState(false);

  const [checkedStatus, setCheckedStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [finished, setFinished] = useState(false);

  const loadSprint = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setFinished(false);
    setRoundIdx(0);
    setHearts(3);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setSelectedOption('');
    setSelectedTileIndices([]);
    setTypedListeningInput('');
    setCheckedStatus('idle');

    try {
      const savedSubset =
        customSavedQuizMode && state.phrasebook.length > 0
          ? state.phrasebook.slice(0, 8).map((p) => ({
              term: p.term,
              meaning: p.meaning,
              type: p.type,
            }))
          : undefined;

      const data = await fetchVocabDrill({
        cefrLevel: state.cefrLevel,
        dialect: state.dialect,
        interest: customSavedQuizMode ? 'Personal Phrasebook' : state.selectedInterest,
        savedItems: savedSubset,
      });

      setDrill(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to generate Vocab & Idiom Sprint.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    customSavedQuizMode,
    state.phrasebook,
    state.cefrLevel,
    state.dialect,
    state.selectedInterest,
  ]);

  useEffect(() => {
    void loadSprint();
    return () => voiceService.stopSpeaking();
  }, [loadSprint]);

  const currentQuestion = drill?.questions[roundIdx];

  useEffect(() => {
    if (currentQuestion && !finished && checkedStatus === 'idle') {
      if (currentQuestion.type === 'listening' || currentQuestion.type === 'multiple_choice') {
        voiceService.speak(
          currentQuestion.audio_spanish,
          state.dialect,
          state.playbackSpeed
        );
      }
    }
  }, [currentQuestion, finished, checkedStatus, state.dialect, state.playbackSpeed]);

  if (isLoading) {
    return (
      <div className="card-surface p-12 flex flex-col items-center justify-center text-center space-y-4">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
        <div>
          <h3 className="font-extrabold text-lg">
            Building your {state.cefrLevel} Vocab &amp; Idiom Sprint...
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Tailoring 5 interactive rounds around{' '}
            {customSavedQuizMode ? 'your saved Phrasebook words' : state.selectedInterest}
          </p>
        </div>
      </div>
    );
  }

  if (error || !drill || !currentQuestion) {
    return (
      <div className="card-surface p-8 text-center space-y-4">
        <p className="text-sm font-bold text-coral-600 dark:text-coral-300">
          {error || 'Could not load sprint.'}
        </p>
        <button onClick={() => void loadSprint()} className="btn-primary px-6 py-3 text-sm">
          <RotateCcw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    );
  }

  if (finished) {
    const baseXp = correctCount * 12;
    const comboBonus = maxCombo >= 3 ? 25 : maxCombo * 5;
    const heartsBonus = hearts * 5;
    const totalEarned = baseXp + comboBonus + heartsBonus;

    return (
      <div className="card-surface max-w-xl mx-auto p-8 text-center space-y-6 mb-24 md:mb-8">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-amber-400 to-emerald-500 flex items-center justify-center text-white shadow-lg">
          <Trophy className="w-10 h-10" />
        </div>

        <div>
          <h2 className="text-2xl font-extrabold">
            {hearts > 0 ? '¡Sprint Completado!' : 'Out of Hearts — Great Effort!'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {drill.lesson_title}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800">
            <div className="text-xs font-bold text-slate-500">Accuracy</div>
            <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {correctCount}/5
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800">
            <div className="text-xs font-bold text-slate-500">Best Combo</div>
            <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
              {maxCombo}x
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800">
            <div className="text-xs font-bold text-slate-500">XP Earned</div>
            <div className="text-xl font-extrabold text-teal-600 dark:text-teal-400 mt-0.5">
              +{totalEarned}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          {customSavedQuizMode && onExitCustomQuiz && (
            <button
              onClick={onExitCustomQuiz}
              className="btn-secondary px-6 py-3 text-sm"
            >
              Back to Phrasebook
            </button>
          )}
          <button onClick={() => void loadSprint()} className="btn-primary px-6 py-3 text-sm">
            <RotateCcw className="w-4 h-4" />
            New 5-Round Sprint
          </button>
        </div>
      </div>
    );
  }

  const builtTileSentence = selectedTileIndices
    .map((idx) => currentQuestion.word_tiles[idx])
    .join(' ');

  const userCandidateAnswer =
    currentQuestion.type === 'word_tiles'
      ? builtTileSentence
      : currentQuestion.type === 'listening' && useTypingInListening
        ? typedListeningInput
        : selectedOption;

  const handleCheckAnswer = () => {
    if (!userCandidateAnswer.trim()) return;

    const isRight =
      normalizeAnswer(userCandidateAnswer) ===
      normalizeAnswer(currentQuestion.correct_answer);

    if (isRight) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));
      setCorrectCount((c) => c + 1);
      setCheckedStatus('correct');
      voiceService.speak(currentQuestion.audio_spanish, state.dialect, state.playbackSpeed);
    } else {
      setCombo(0);
      setHearts((h) => Math.max(0, h - 1));
      setCheckedStatus('wrong');
    }
  };

  const handleContinue = () => {
    const nextHearts = hearts;
    if (nextHearts === 0 || roundIdx >= drill.questions.length - 1) {
      const finalCorrect = correctCount;
      const baseXp = finalCorrect * 12;
      const comboBonus = maxCombo >= 3 ? 25 : maxCombo * 5;
      const heartsBonus = nextHearts * 5;
      awardXp(baseXp + comboBonus + heartsBonus, { completedSprint: nextHearts > 0 });
      setFinished(true);
      return;
    }

    setRoundIdx((i) => i + 1);
    setSelectedOption('');
    setSelectedTileIndices([]);
    setTypedListeningInput('');
    setCheckedStatus('idle');
  };

  const savedSpotlight = isPhraseSaved(currentQuestion.spotlight.term);

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-24 md:pb-8">
      {/* Top Progress + Hearts + Combo Multiplier Bar */}
      <div className="card-surface p-4 flex items-center gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
            <span className="text-slate-500">
              {drill.lesson_title} • Round {roundIdx + 1}/5
            </span>
            {combo >= 2 && (
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 animate-bounce">
                <Zap className="w-3.5 h-3.5 fill-amber-500" />
                {combo}x Combo!
              </span>
            )}
          </div>
          <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${((roundIdx + 1) / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* 3 Hearts */}
        <div className="flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800">
          {[0, 1, 2].map((hIdx) => (
            <Heart
              key={hIdx}
              className={`w-4 h-4 transition ${
                hIdx < hearts
                  ? 'text-rose-500 fill-rose-500'
                  : 'text-slate-300 dark:text-slate-700'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Question Card */}
      <div className="card-surface p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            {currentQuestion.type.replace('_', ' ')}
          </span>
          <h3 className="text-xl font-extrabold">{currentQuestion.prompt_english}</h3>
        </div>

        {/* Audio / Spanish Context Box */}
        {(currentQuestion.spanish_context || currentQuestion.type === 'listening') && (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border-2 border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
            {currentQuestion.type === 'listening' ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    voiceService.speak(
                      currentQuestion.audio_spanish,
                      state.dialect,
                      1.0
                    )
                  }
                  className="btn-primary px-5 py-3 text-sm"
                >
                  <Volume2 className="w-5 h-5" />
                  Play Audio (1.0x)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    voiceService.speak(
                      currentQuestion.audio_spanish,
                      state.dialect,
                      0.75
                    )
                  }
                  className="btn-secondary px-4 py-3 text-xs"
                >
                  🐢 Slow (0.75x)
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between w-full gap-3">
                <p className="font-extrabold text-lg">{currentQuestion.spanish_context}</p>
                <button
                  type="button"
                  onClick={() =>
                    voiceService.speak(
                      currentQuestion.audio_spanish,
                      state.dialect,
                      state.playbackSpeed
                    )
                  }
                  className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 shrink-0"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Exercise Type 1, 2, 4: Options (or Type Toggle for Listening) */}
        {currentQuestion.type !== 'word_tiles' && (
          <div className="space-y-3">
            {currentQuestion.type === 'listening' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={checkedStatus !== 'idle'}
                  onClick={() => setUseTypingInListening((v) => !v)}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  {useTypingInListening
                    ? 'Switch to Multiple-Choice Options'
                    : 'Want a harder test? Type exact English meaning'}
                </button>
              </div>
            )}

            {currentQuestion.type === 'listening' && useTypingInListening ? (
              <input
                type="text"
                disabled={checkedStatus !== 'idle'}
                value={typedListeningInput}
                onChange={(e) => setTypedListeningInput(e.target.value)}
                placeholder="Type the English meaning you heard..."
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold focus:border-emerald-500 focus:outline-none"
              />
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const chosen = selectedOption === opt;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={checkedStatus !== 'idle'}
                      onClick={() => setSelectedOption(opt)}
                      className={`p-4 rounded-2xl border-2 text-left font-bold text-sm transition ${
                        chosen
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 shadow-[0_3px_0_0_#10b981]'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Exercise Type 3: Tap-the-Word-Tiles Sentence Builder */}
        {currentQuestion.type === 'word_tiles' && (
          <div className="space-y-5">
            {/* Assembled Sentence Tray */}
            <div className="min-h-[68px] p-3.5 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 flex flex-wrap gap-2 items-center">
              {selectedTileIndices.length === 0 ? (
                <span className="text-xs font-semibold text-slate-400">
                  Tap Spanish word tiles below in order to build the sentence...
                </span>
              ) : (
                selectedTileIndices.map((tileIdx, pos) => (
                  <button
                    key={`${tileIdx}-${pos}`}
                    type="button"
                    disabled={checkedStatus !== 'idle'}
                    onClick={() =>
                      setSelectedTileIndices((prev) =>
                        prev.filter((_, i) => i !== pos)
                      )
                    }
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 text-white font-bold text-sm shadow-[0_2px_0_0_#059669]"
                  >
                    {currentQuestion.word_tiles[tileIdx]}
                  </button>
                ))
              )}
            </div>

            {/* Available Word Bank */}
            <div className="flex flex-wrap gap-2.5 justify-center">
              {currentQuestion.word_tiles.map((word, idx) => {
                const used = selectedTileIndices.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={used || checkedStatus !== 'idle'}
                    onClick={() => {
                      voiceService.speak(word, state.dialect, 1.0);
                      setSelectedTileIndices((prev) => [...prev, idx]);
                    }}
                    className={`px-4 py-2.5 rounded-xl font-bold text-sm border-2 transition ${
                      used
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-transparent cursor-default'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-400 shadow-[0_3px_0_0_#cbd5e1] dark:shadow-[0_3px_0_0_#1e293b]'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Immediate Green / Red Feedback Banner */}
        {checkedStatus !== 'idle' && (
          <div
            className={`p-4 rounded-2xl border-2 space-y-2 ${
              checkedStatus === 'correct'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                : 'bg-coral-50 dark:bg-coral-900/30 border-coral-500 text-coral-900 dark:text-coral-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-extrabold text-sm">
                {checkedStatus === 'correct' ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span>¡Excelente! Spot on!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-coral-600" />
                    <span>Correct Answer: {currentQuestion.correct_answer}</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  savePhrase(currentQuestion.spotlight, drill.interest)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold"
              >
                {savedSpotlight ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    Save &ldquo;{currentQuestion.spotlight.term}&rdquo;
                  </>
                )}
              </button>
            </div>

            <p className="text-xs leading-relaxed opacity-90">
              {currentQuestion.explanation}
            </p>
          </div>
        )}

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          {checkedStatus === 'idle' ? (
            <button
              type="button"
              disabled={!userCandidateAnswer.trim()}
              onClick={handleCheckAnswer}
              className="btn-primary w-full sm:w-auto px-8 py-3.5 text-sm disabled:opacity-50"
            >
              Check Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={handleContinue}
              className="btn-primary w-full sm:w-auto px-8 py-3.5 text-sm"
            >
              {hearts === 0 || roundIdx === 4 ? 'See Sprint Results' : 'Continue'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
