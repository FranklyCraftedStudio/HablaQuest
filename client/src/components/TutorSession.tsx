import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Bookmark,
  BookmarkCheck,
  Eye,
  Languages,
  RotateCcw,
  Loader2,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Headphones,
  Radio,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import { sendChatTurn } from '../services/apiClient';
import { voiceService } from '../services/voiceService';
import type { ActivityMode, ChatMessage, MissionObjective } from '../types';

const CONVERSATIONAL_MODES: ActivityMode[] = [
  'Free Chat',
  'Roleplay Mission',
  'Hot Takes & Debate',
  'Interactive Story',
];

export const TutorSession: React.FC = () => {
  const {
    state,
    updateProfile,
    awardXp,
    savePhrase,
    isPhraseSaved,
    setPlaybackSpeed,
  } = useLearner();

  const activeMode: ActivityMode = CONVERSATIONAL_MODES.includes(state.selectedMode)
    ? state.selectedMode
    : 'Free Chat';

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Roleplay Mission state
  const [missionTitle, setMissionTitle] = useState<string | null>(null);
  const [objectives, setObjectives] = useState<MissionObjective[]>([]);
  const [missionCompleteCelebrated, setMissionCompleteCelebrated] = useState(false);

  // Per-message UI toggles (revealed blurred Spanish, translations, collapsed corrections)
  const [revealedSpanishIds, setRevealedSpanishIds] = useState<Record<string, boolean>>({});
  const [shownTranslationIds, setShownTranslationIds] = useState<Record<string, boolean>>({});
  const [expandedCorrectionsIds, setExpandedCorrectionsIds] = useState<Record<string, boolean>>({});

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const autoListenRef = useRef(state.autoListen);
  autoListenRef.current = state.autoListen;

  const micSupported = voiceService.isRecognitionSupported();

  const scrollToBottom = () => {
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const triggerMicCapture = useCallback(
    (onAutoSend?: (finalSpeech: string) => void) => {
      if (!micSupported) return;
      setIsListening(true);
      voiceService.startListening(state.dialect, {
        onInterimTranscript: (interim) => setInputText(interim),
        onFinalTranscript: (finalSpeech) => {
          setInputText(finalSpeech);
          if (onAutoSend && finalSpeech.trim()) {
            onAutoSend(finalSpeech.trim());
          }
        },
        onError: (msg) => {
          setError(msg);
          setIsListening(false);
        },
        onEnd: () => setIsListening(false),
      });
    },
    [micSupported, state.dialect]
  );

  const handleUserSubmit = useCallback(
    async (overrideText?: string) => {
      const textToSend = (overrideText ?? inputText).trim();
      if (!textToSend || isLoading) return;

      voiceService.stopListening();
      voiceService.stopSpeaking();
      setIsListening(false);
      setInputText('');
      setError(null);

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: textToSend,
        timestamp: Date.now(),
      };

      const updatedHistory = [...messages, userMsg];
      setMessages(updatedHistory);
      setIsLoading(true);
      scrollToBottom();

      try {
        const targetVocab = state.phrasebook
          .filter((p) => p.status !== 'Mastered')
          .slice(0, 3)
          .map((p) => p.term);

        const res = await sendChatTurn({
          cefrLevel: state.cefrLevel,
          dialect: state.dialect,
          interest: state.selectedInterest,
          allInterests: state.interests,
          activityMode: activeMode,
          currentStreak: state.streakDays,
          targetVocab,
          messages: updatedHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          existingObjectives: activeMode === 'Roleplay Mission' ? objectives : undefined,
          initiateSession: false,
        });

        const assistantId = `a-${Date.now()}`;
        const aiMsg: ChatMessage = {
          id: assistantId,
          role: 'assistant',
          content: res.reply_spanish,
          translation: res.reply_english_translation,
          corrections: res.corrections,
          spotlight: res.spotlight_item,
          suggestedReplies: res.suggested_replies,
          xpEarned: res.gamification.xp_earned,
          xpReason: res.gamification.xp_reason,
          timestamp: Date.now(),
        };

        setMessages((prev) => [...prev, aiMsg]);
        if (res.corrections.length > 0) {
          setExpandedCorrectionsIds((prev) => ({ ...prev, [assistantId]: true }));
        }

        let justCompletedAllObjectives = false;
        if (activeMode === 'Roleplay Mission' && res.mission_objectives?.length) {
          setObjectives(res.mission_objectives);
          if (res.mission_scenario_title) {
            setMissionTitle(res.mission_scenario_title);
          }
          const allDone = res.mission_objectives.every((o) => o.completed);
          if (allDone && !missionCompleteCelebrated) {
            setMissionCompleteCelebrated(true);
            justCompletedAllObjectives = true;
          }
        }

        awardXp(res.gamification.xp_earned + (justCompletedAllObjectives ? 50 : 0), {
          completedMission: justCompletedAllObjectives,
        });

        scrollToBottom();

        voiceService.speak(res.reply_spanish, state.dialect, state.playbackSpeed, () => {
          if (autoListenRef.current && micSupported) {
            triggerMicCapture((spoken) => {
              void handleUserSubmit(spoken);
            });
          }
        });
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Connection issue with Profe Sol.');
      } finally {
        setIsLoading(false);
      }
    },
    [
      inputText,
      isLoading,
      messages,
      state.phrasebook,
      state.cefrLevel,
      state.dialect,
      state.selectedInterest,
      state.interests,
      state.streakDays,
      state.playbackSpeed,
      activeMode,
      objectives,
      missionCompleteCelebrated,
      awardXp,
      micSupported,
      triggerMicCapture,
    ]
  );

  const startFreshSession = useCallback(async () => {
    voiceService.stopSpeaking();
    voiceService.stopListening();
    setIsListening(false);
    setIsLoading(true);
    setError(null);
    setMessages([]);
    setObjectives([]);
    setMissionTitle(null);
    setMissionCompleteCelebrated(false);

    try {
      const targetVocab = state.phrasebook
        .filter((p) => p.status !== 'Mastered')
        .slice(0, 3)
        .map((p) => p.term);

      const res = await sendChatTurn({
        cefrLevel: state.cefrLevel,
        dialect: state.dialect,
        interest: state.selectedInterest,
        allInterests: state.interests,
        activityMode: activeMode,
        currentStreak: state.streakDays,
        targetVocab,
        messages: [],
        initiateSession: true,
      });

      const openingMsg: ChatMessage = {
        id: `a-init-${Date.now()}`,
        role: 'assistant',
        content: res.reply_spanish,
        translation: res.reply_english_translation,
        corrections: [],
        spotlight: res.spotlight_item,
        suggestedReplies: res.suggested_replies,
        timestamp: Date.now(),
      };

      setMessages([openingMsg]);
      if (activeMode === 'Roleplay Mission' && res.mission_objectives?.length) {
        setObjectives(res.mission_objectives);
        setMissionTitle(res.mission_scenario_title || `${state.selectedInterest} Roleplay`);
      }

      voiceService.speak(res.reply_spanish, state.dialect, state.playbackSpeed, () => {
        if (autoListenRef.current && micSupported) {
          triggerMicCapture((spoken) => {
            void handleUserSubmit(spoken);
          });
        }
      });
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not start session. Check your backend .env API configuration.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    state.cefrLevel,
    state.dialect,
    state.selectedInterest,
    state.interests,
    state.streakDays,
    state.phrasebook,
    state.playbackSpeed,
    activeMode,
    micSupported,
    triggerMicCapture,
    handleUserSubmit,
  ]);

  useEffect(() => {
    void startFreshSession();
    return () => {
      voiceService.stopSpeaking();
      voiceService.stopListening();
    };
    // Intentionally re-init only when interest, mode, level, or dialect changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.selectedInterest, activeMode, state.cefrLevel, state.dialect]);

  const togglePushToTalk = () => {
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
    } else {
      triggerMicCapture(
        state.autoListen
          ? (spoken) => {
              void handleUserSubmit(spoken);
            }
          : undefined
      );
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-5 pb-24 md:pb-6">
      {/* Main Chat & Voice Column */}
      <div
        className={`${
          activeMode === 'Roleplay Mission' ? 'lg:col-span-8' : 'lg:col-span-12'
        } flex flex-col card-surface overflow-hidden h-[calc(100vh-11.5rem)] min-h-[540px]`}
      >
        {/* Session Control Bar */}
        <div className="px-4 py-3 border-b-2 border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Switcher Pills */}
            <select
              value={activeMode}
              onChange={(e) =>
                updateProfile({ selectedMode: e.target.value as ActivityMode })
              }
              aria-label="Select Conversation Mode"
              className="px-3 py-1.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-extrabold text-emerald-700 dark:text-emerald-300 focus:outline-none"
            >
              {CONVERSATIONAL_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Topic: {state.selectedInterest}
            </span>
          </div>

          {/* Voice & Listening Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Speed Toggle: 0.75x Slow Tutor / 1.0x Natural */}
            <button
              type="button"
              onClick={() =>
                setPlaybackSpeed(state.playbackSpeed === 1.0 ? 0.75 : 1.0)
              }
              title="Toggle Tutor Audio Playback Speed"
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                state.playbackSpeed === 0.75
                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {state.playbackSpeed === 0.75 ? '🐢 0.75x Slow' : '⚡ 1.0x Natural'}
            </button>

            {/* Hands-Free Auto-Listen Toggle */}
            <button
              type="button"
              disabled={!micSupported}
              onClick={() => updateProfile({ autoListen: !state.autoListen })}
              title={
                micSupported
                  ? 'Hands-Free Auto-Listen: automatically listen & send after Profe Sol finishes speaking'
                  : 'SpeechRecognition is not supported in this browser'
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition disabled:opacity-40 ${
                state.autoListen
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-400'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Hands-Free</span>
            </button>

            {/* Listening Challenge Mode (Blur Text) */}
            <button
              type="button"
              onClick={() =>
                updateProfile({
                  listeningChallengeMode: !state.listeningChallengeMode,
                })
              }
              title="Blur incoming Spanish text to train pure listening comprehension first"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                state.listeningChallengeMode
                  ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border-indigo-400'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>Blind Listen</span>
            </button>

            <button
              type="button"
              onClick={() => void startFreshSession()}
              title="Restart Session"
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mission Complete Celebration Banner */}
        {missionCompleteCelebrated && activeMode === 'Roleplay Mission' && (
          <div className="px-4 py-3 bg-gradient-to-r from-amber-400/20 via-emerald-400/20 to-teal-400/20 border-b border-emerald-300 dark:border-emerald-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-800 dark:text-emerald-200">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>¡Misión Cumplida! All 3 objectives completed (+50 Bonus XP)!</span>
            </div>
            <button
              onClick={() => void startFreshSession()}
              className="btn-amber px-3 py-1 text-xs"
            >
              New Mission
            </button>
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {messages.map((msg, idx) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[80%] px-4 py-3 rounded-3xl rounded-br-lg bg-emerald-500 text-white font-semibold text-sm shadow-sm">
                    {msg.content}
                  </div>
                </div>
              );
            }

            const isBlurred =
              state.listeningChallengeMode && !revealedSpanishIds[msg.id];
            const showTranslation = Boolean(shownTranslationIds[msg.id]);
            const correctionsExpanded = Boolean(expandedCorrectionsIds[msg.id]);
            const isLatestTurn = idx === messages.length - 1;
            const saved = msg.spotlight ? isPhraseSaved(msg.spotlight.term) : false;

            return (
              <div key={msg.id} className="space-y-3 max-w-2xl">
                {/* Main Profe Sol Bubble */}
                <div className="p-4 sm:p-5 rounded-3xl rounded-tl-lg bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center">
                        ☀
                      </span>
                      <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
                        Profe Sol
                      </span>
                      {msg.xpEarned && msg.xpEarned > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                          <Sparkles className="w-3 h-3" />+{msg.xpEarned} XP
                        </span>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        voiceService.speak(
                          msg.content,
                          state.dialect,
                          state.playbackSpeed
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 text-xs font-bold shadow-sm hover:bg-emerald-50"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Replay
                    </button>
                  </div>

                  {/* Spanish Text (Blurred if Listening Challenge Mode active) */}
                  <div className="relative">
                    <p
                      className={`text-base font-semibold leading-relaxed transition ${
                        isBlurred ? 'blur-md select-none' : ''
                      }`}
                    >
                      {msg.content}
                    </p>
                    {isBlurred && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSpanishIds((prev) => ({
                            ...prev,
                            [msg.id]: true,
                          }))
                        }
                        className="absolute inset-0 flex items-center justify-center bg-slate-900/10 dark:bg-slate-950/30 rounded-xl"
                      >
                        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-extrabold shadow-sm flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5 text-indigo-500" />
                          Tap to Reveal Text
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Peek English Translation Toggle */}
                  {msg.translation && (
                    <div className="pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                      <button
                        type="button"
                        onClick={() =>
                          setShownTranslationIds((prev) => ({
                            ...prev,
                            [msg.id]: !prev[msg.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-600 dark:text-slate-400 transition"
                      >
                        <Languages className="w-3.5 h-3.5" />
                        {showTranslation
                          ? 'Hide English Translation'
                          : 'Peek English Translation'}
                      </button>
                      {showTranslation && (
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 italic">
                          {msg.translation}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Collapsible Gentle Corrections Card (Soft Coral) */}
                {msg.corrections && msg.corrections.length > 0 && (
                  <div className="rounded-2xl border border-coral-200 dark:border-coral-600/40 bg-coral-50/80 dark:bg-coral-900/20 overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCorrectionsIds((prev) => ({
                          ...prev,
                          [msg.id]: !prev[msg.id],
                        }))
                      }
                      className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-extrabold text-coral-600 dark:text-coral-200"
                    >
                      <span>
                        Gentle Coaching ({msg.corrections.length}{' '}
                        {msg.corrections.length === 1 ? 'tip' : 'tips'})
                      </span>
                      {correctionsExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {correctionsExpanded && (
                      <div className="px-4 pb-3 space-y-2.5">
                        {msg.corrections.map((c, cIdx) => (
                          <div
                            key={cIdx}
                            className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/60 text-xs space-y-1"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="line-through text-slate-400">{c.original}</span>
                              <span className="text-slate-400">→</span>
                              <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                                {c.improved}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  voiceService.speak(
                                    c.improved,
                                    state.dialect,
                                    state.playbackSpeed
                                  )
                                }
                                className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-slate-600 dark:text-slate-300">{c.explanation}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Spotlight Word / Idiom Card */}
                {msg.spotlight && (
                  <div className="px-4 py-3 rounded-2xl border border-teal-200 dark:border-teal-800/70 bg-teal-50/50 dark:bg-teal-950/30 flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-teal-500/15 text-teal-700 dark:text-teal-300">
                          Spotlight {msg.spotlight.type}
                        </span>
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                          {msg.spotlight.term}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            voiceService.speak(
                              msg.spotlight!.term,
                              state.dialect,
                              state.playbackSpeed
                            )
                          }
                          title="Hear pronunciation"
                          className="p-1 rounded-lg text-teal-600 dark:text-teal-400 hover:bg-teal-100 dark:hover:bg-teal-900/60"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                        {msg.spotlight.meaning}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                        &ldquo;{msg.spotlight.example}&rdquo;
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => savePhrase(msg.spotlight!, state.selectedInterest)}
                      className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                        saved
                          ? 'bg-emerald-500 text-white border-emerald-500'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      {saved ? (
                        <>
                          <BookmarkCheck className="w-3.5 h-3.5" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-3.5 h-3.5" />
                          Save
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Stuck? Suggested Replies (shown on latest assistant turn) */}
                {isLatestTurn &&
                  msg.suggestedReplies &&
                  msg.suggestedReplies.length > 0 &&
                  !isLoading && (
                    <div className="space-y-1.5 pt-1">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        Stuck? Try saying or clicking:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {msg.suggestedReplies.map((reply, rIdx) => (
                          <div
                            key={rIdx}
                            className="inline-flex items-center rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                voiceService.speak(
                                  reply,
                                  state.dialect,
                                  state.playbackSpeed
                                )
                              }
                              title="Hear how to pronounce this reply"
                              className="px-2.5 py-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 border-r border-slate-200 dark:border-slate-800"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleUserSubmit(reply)}
                              className="px-3 py-2 text-xs font-bold text-left hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition"
                            >
                              {reply}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
              <span>Profe Sol is thinking...</span>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-2xl bg-coral-50 dark:bg-coral-900/30 border border-coral-200 text-coral-600 dark:text-coral-200 text-xs font-semibold flex items-center justify-between gap-3">
              <span>{error}</span>
              <button
                onClick={() => void startFreshSession()}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Retry
              </button>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Bottom Input + Push-to-Talk Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleUserSubmit();
          }}
          className="p-3 sm:p-4 border-t-2 border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2.5"
        >
          <button
            type="button"
            disabled={!micSupported || isLoading}
            onClick={togglePushToTalk}
            title={
              micSupported
                ? isListening
                  ? 'Tap to stop recording'
                  : 'Push to Talk in Spanish'
                : 'Browser lacks Web Speech Recognition — text chat + TTS audio remain active'
            }
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition ${
              isListening
                ? 'bg-rose-500 text-white animate-pulse shadow-[0_4px_0_0_#be123c]'
                : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border-2 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isListening
                ? 'Listening in Spanish... speak now!'
                : `Message Profe Sol in Spanish (${state.cefrLevel})...`
            }
            className="flex-1 px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold focus:border-emerald-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="btn-primary px-5 py-3 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>

      {/* Live Roleplay Mission Sidebar */}
      {activeMode === 'Roleplay Mission' && (
        <aside className="lg:col-span-4 card-surface p-5 h-fit space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
              Roleplay Checklist
            </span>
            <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
              +50 Bonus XP
            </span>
          </div>

          <h3 className="font-extrabold text-lg">
            {missionTitle || `Loading ${state.selectedInterest} Scenario...`}
          </h3>

          <div className="space-y-3">
            {objectives.length === 0 ? (
              <p className="text-xs text-slate-500">
                Generating your 3 scenario objectives...
              </p>
            ) : (
              objectives.map((obj, idx) => (
                <div
                  key={obj.id || idx}
                  className={`p-3.5 rounded-2xl border-2 flex items-start gap-3 transition ${
                    obj.completed
                      ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                  }`}
                >
                  {obj.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <span
                    className={`text-xs font-bold leading-relaxed ${
                      obj.completed ? 'line-through text-emerald-700 dark:text-emerald-300' : ''
                    }`}
                  >
                    {obj.description}
                  </span>
                </div>
              ))
            )}
          </div>
        </aside>
      )}
    </div>
  );
};
