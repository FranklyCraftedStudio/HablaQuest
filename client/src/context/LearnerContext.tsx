import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { ACHIEVEMENTS_CATALOG } from '../constants';
import type {
  ActivityMode,
  CEFRLevel,
  Dialect,
  LearnerState,
  PhraseStatus,
  PlaybackSpeed,
  SavedPhrase,
  SpotlightItem,
} from '../types';

const STORAGE_KEY = 'hablaquest_learner_v1';

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

const DEFAULT_STATE: LearnerState = {
  onboarded: false,
  name: ' Aventurero',
  cefrLevel: 'A2',
  dialect: 'Mexican',
  interests: ['Cooking', 'Travel', 'Music'],
  selectedInterest: 'Cooking',
  selectedMode: 'Free Chat',
  totalXp: 0,
  dailyXp: 0,
  dailyGoalXp: 100,
  streakDays: 1,
  lastActiveDate: getTodayIso(),
  completedMissionsCount: 0,
  completedSprintsCount: 0,
  phrasebook: [],
  unlockedBadges: [],
  darkMode: false,
  playbackSpeed: 1.0,
  autoListen: false,
  listeningChallengeMode: false,
};

interface LearnerContextValue {
  state: LearnerState;
  recentBadgeToast: string | null;
  dismissBadgeToast: () => void;
  completeOnboarding: (payload: {
    name: string;
    cefrLevel: CEFRLevel;
    dialect: Dialect;
    interests: string[];
  }) => void;
  updateProfile: (partial: Partial<LearnerState>) => void;
  addInterest: (interest: string) => void;
  removeInterest: (interest: string) => void;
  selectInterestAndMode: (interest: string, mode: ActivityMode) => void;
  awardXp: (amount: number, options?: { completedMission?: boolean; completedSprint?: boolean }) => void;
  savePhrase: (item: SpotlightItem, interest?: string) => boolean;
  updatePhraseStatus: (id: string, status: PhraseStatus) => void;
  deletePhrase: (id: string) => void;
  isPhraseSaved: (term: string) => boolean;
  toggleDarkMode: () => void;
  setPlaybackSpeed: (speed: PlaybackSpeed) => void;
  exportProgressJson: () => string;
  importProgressJson: (rawJson: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

const LearnerContext = createContext<LearnerContextValue | null>(null);

function normalizeDailyStreak(loaded: LearnerState): LearnerState {
  const today = getTodayIso();
  const yesterday = getYesterdayIso();

  if (loaded.lastActiveDate === today) {
    return loaded;
  }

  if (loaded.lastActiveDate === yesterday) {
    return {
      ...loaded,
      dailyXp: 0,
      streakDays: loaded.streakDays + 1,
      lastActiveDate: today,
    };
  }

  return {
    ...loaded,
    dailyXp: 0,
    streakDays: 1,
    lastActiveDate: today,
  };
}

export const LearnerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LearnerState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return DEFAULT_STATE;
      const parsed = JSON.parse(saved) as Partial<LearnerState>;
      return normalizeDailyStreak({ ...DEFAULT_STATE, ...parsed });
    } catch {
      return DEFAULT_STATE;
    }
  });

  const [recentBadgeToast, setRecentBadgeToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const evaluateBadges = useCallback((next: LearnerState): LearnerState => {
    const unlocked = new Set(next.unlockedBadges);
    let newlyUnlockedTitle: string | null = null;

    const tryUnlock = (id: string) => {
      if (!unlocked.has(id)) {
        unlocked.add(id);
        const meta = ACHIEVEMENTS_CATALOG.find((b) => b.id === id);
        if (meta) newlyUnlockedTitle = meta.title;
      }
    };

    if (next.totalXp >= 100) tryUnlock('first_100_xp');
    if (next.phrasebook.length >= 5) tryUnlock('idiom_hunter');
    if (next.completedMissionsCount >= 1) tryUnlock('roleplay_finisher');
    if (next.completedSprintsCount >= 1) tryUnlock('sprint_champion');
    if (next.streakDays >= 3) tryUnlock('streak_3_days');
    if (next.totalXp >= 500) tryUnlock('level_up_explorer');

    if (newlyUnlockedTitle) {
      setRecentBadgeToast(newlyUnlockedTitle);
    }

    return {
      ...next,
      unlockedBadges: Array.from(unlocked),
    };
  }, []);

  const completeOnboarding = useCallback(
    (payload: {
      name: string;
      cefrLevel: CEFRLevel;
      dialect: Dialect;
      interests: string[];
    }) => {
      const cleanInterests = payload.interests.length > 0 ? payload.interests : ['Travel'];
      setState((prev) =>
        evaluateBadges({
          ...prev,
          onboarded: true,
          name: payload.name.trim() || 'Aventurero',
          cefrLevel: payload.cefrLevel,
          dialect: payload.dialect,
          interests: cleanInterests,
          selectedInterest: cleanInterests[0],
        })
      );
    },
    [evaluateBadges]
  );

  const updateProfile = useCallback(
    (partial: Partial<LearnerState>) => {
      setState((prev) => evaluateBadges({ ...prev, ...partial }));
    },
    [evaluateBadges]
  );

  const addInterest = useCallback((interest: string) => {
    const clean = interest.trim();
    if (!clean) return;
    setState((prev) => {
      if (prev.interests.some((i) => i.toLowerCase() === clean.toLowerCase())) {
        return { ...prev, selectedInterest: clean };
      }
      return {
        ...prev,
        interests: [...prev.interests, clean],
        selectedInterest: clean,
      };
    });
  }, []);

  const removeInterest = useCallback((interest: string) => {
    setState((prev) => {
      if (prev.interests.length <= 1) return prev;
      const filtered = prev.interests.filter((i) => i !== interest);
      return {
        ...prev,
        interests: filtered,
        selectedInterest:
          prev.selectedInterest === interest ? filtered[0] : prev.selectedInterest,
      };
    });
  }, []);

  const selectInterestAndMode = useCallback((interest: string, mode: ActivityMode) => {
    setState((prev) => ({
      ...prev,
      selectedInterest: interest,
      selectedMode: mode,
    }));
  }, []);

  const awardXp = useCallback(
    (amount: number, options?: { completedMission?: boolean; completedSprint?: boolean }) => {
      if (amount <= 0 && !options?.completedMission && !options?.completedSprint) return;
      setState((prev) => {
        const today = getTodayIso();
        const next: LearnerState = {
          ...prev,
          totalXp: prev.totalXp + Math.max(0, amount),
          dailyXp: (prev.lastActiveDate === today ? prev.dailyXp : 0) + Math.max(0, amount),
          lastActiveDate: today,
          completedMissionsCount:
            prev.completedMissionsCount + (options?.completedMission ? 1 : 0),
          completedSprintsCount:
            prev.completedSprintsCount + (options?.completedSprint ? 1 : 0),
        };
        return evaluateBadges(next);
      });
    },
    [evaluateBadges]
  );

  const isPhraseSaved = useCallback(
    (term: string) => {
      const normalized = term.trim().toLowerCase();
      return state.phrasebook.some((p) => p.term.trim().toLowerCase() === normalized);
    },
    [state.phrasebook]
  );

  const savePhrase = useCallback(
    (item: SpotlightItem, interest?: string): boolean => {
      let added = false;
      setState((prev) => {
        const normalized = item.term.trim().toLowerCase();
        if (prev.phrasebook.some((p) => p.term.trim().toLowerCase() === normalized)) {
          return prev;
        }
        added = true;
        const newEntry: SavedPhrase = {
          ...item,
          id: `phrase-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          interest: interest || prev.selectedInterest,
          cefrLevel: prev.cefrLevel,
          status: 'New',
          savedAt: Date.now(),
        };
        return evaluateBadges({
          ...prev,
          phrasebook: [newEntry, ...prev.phrasebook],
        });
      });
      return added;
    },
    [evaluateBadges]
  );

  const updatePhraseStatus = useCallback((id: string, status: PhraseStatus) => {
    setState((prev) => ({
      ...prev,
      phrasebook: prev.phrasebook.map((p) => (p.id === id ? { ...p, status } : p)),
    }));
  }, []);

  const deletePhrase = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      phrasebook: prev.phrasebook.filter((p) => p.id !== id),
    }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const setPlaybackSpeed = useCallback((speed: PlaybackSpeed) => {
    setState((prev) => ({ ...prev, playbackSpeed: speed }));
  }, []);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importProgressJson = useCallback(
    (rawJson: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<LearnerState>;
        if (!parsed || typeof parsed !== 'object' || !parsed.cefrLevel || !parsed.dialect) {
          return { ok: false, error: 'Invalid HablaQuest backup file structure.' };
        }
        setState(evaluateBadges(normalizeDailyStreak({ ...DEFAULT_STATE, ...parsed, onboarded: true })));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON file.' };
      }
    },
    [evaluateBadges]
  );

  const resetAllProgress = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  }, []);

  return (
    <LearnerContext.Provider
      value={{
        state,
        recentBadgeToast,
        dismissBadgeToast: () => setRecentBadgeToast(null),
        completeOnboarding,
        updateProfile,
        addInterest,
        removeInterest,
        selectInterestAndMode,
        awardXp,
        savePhrase,
        updatePhraseStatus,
        deletePhrase,
        isPhraseSaved,
        toggleDarkMode,
        setPlaybackSpeed,
        exportProgressJson,
        importProgressJson,
        resetAllProgress,
      }}
    >
      {children}
    </LearnerContext.Provider>
  );
};

export function useLearner(): LearnerContextValue {
  const ctx = useContext(LearnerContext);
  if (!ctx) {
    throw new Error('useLearner must be used inside LearnerProvider');
  }
  return ctx;
}
