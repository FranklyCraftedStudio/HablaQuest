import React, { useState } from 'react';
import { Trophy, X } from 'lucide-react';
import { LearnerProvider, useLearner } from './context/LearnerContext';
import { Navigation } from './components/Navigation';
import { TopHud } from './components/TopHud';
import { OnboardingModal } from './components/OnboardingModal';
import { PlacementCheckModal } from './components/PlacementCheckModal';
import { ExploreHub } from './components/ExploreHub';
import { TutorSession } from './components/TutorSession';
import { VocabSprint } from './components/VocabSprint';
import { PhrasebookView } from './components/PhrasebookView';
import { SettingsProfileView } from './components/SettingsProfileView';
import type { ActivityMode, Dialect, NavTab } from './types';

const HablaQuestShell: React.FC = () => {
  const { state, selectInterestAndMode, recentBadgeToast, dismissBadgeToast } =
    useLearner();

  const [activeTab, setActiveTab] = useState<NavTab>('explore');
  const [customSavedQuizMode, setCustomSavedQuizMode] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);
  const [onboardingDraft, setOnboardingDraft] = useState<{
    name: string;
    dialect: Dialect;
    interests: string[];
  } | null>(null);

  const handleStartActivity = (interest: string, mode: ActivityMode) => {
    selectInterestAndMode(interest, mode);
    if (mode === 'Vocab & Idiom Sprint') {
      setCustomSavedQuizMode(false);
      setActiveTab('sprint');
    } else {
      setActiveTab('tutor');
    }
  };

  const handleLaunchSavedQuiz = () => {
    setCustomSavedQuizMode(true);
    setActiveTab('sprint');
  };

  return (
    <div className="min-h-screen flex flex-col md:pl-64">
      <Navigation
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'sprint') {
            setCustomSavedQuizMode(false);
          }
          setActiveTab(tab);
        }}
      />

      <TopHud
        onOpenPlacement={() => {
          setOnboardingDraft(null);
          setPlacementOpen(true);
        }}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 lg:px-8 py-6">
        {activeTab === 'explore' && (
          <ExploreHub
            onStartActivity={handleStartActivity}
            onOpenPlacement={() => {
              setOnboardingDraft(null);
              setPlacementOpen(true);
            }}
          />
        )}

        {activeTab === 'tutor' && <TutorSession />}

        {activeTab === 'sprint' && (
          <VocabSprint
            customSavedQuizMode={customSavedQuizMode}
            onExitCustomQuiz={() => {
              setCustomSavedQuizMode(false);
              setActiveTab('phrasebook');
            }}
          />
        )}

        {activeTab === 'phrasebook' && (
          <PhrasebookView onLaunchSavedQuiz={handleLaunchSavedQuiz} />
        )}

        {activeTab === 'profile' && (
          <SettingsProfileView
            onOpenPlacement={() => {
              setOnboardingDraft(null);
              setPlacementOpen(true);
            }}
          />
        )}
      </main>

      {/* First-Run Onboarding Modal */}
      {!state.onboarded && !placementOpen && (
        <OnboardingModal
          onLaunchPlacementCheck={(draft) => {
            setOnboardingDraft(draft);
            setPlacementOpen(true);
          }}
        />
      )}

      {/* 5-Question AI Placement Evaluator Modal */}
      <PlacementCheckModal
        isOpen={placementOpen}
        onClose={() => setPlacementOpen(false)}
        onboardingDraft={onboardingDraft}
      />

      {/* Newly Unlocked Achievement Toast */}
      {recentBadgeToast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 card-surface px-5 py-4 border-amber-400 bg-amber-50 dark:bg-slate-900 shadow-xl flex items-center gap-3 animate-bounce">
          <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Achievement Unlocked!
            </div>
            <div className="font-extrabold text-sm">{recentBadgeToast}</div>
          </div>
          <button
            onClick={dismissBadgeToast}
            className="p-1 text-slate-400 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <LearnerProvider>
      <HablaQuestShell />
    </LearnerProvider>
  );
};

export default App;
