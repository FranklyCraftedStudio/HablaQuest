import React from 'react';
import { Compass, Mic, Zap, BookMarked, UserCog } from 'lucide-react';
import type { NavTab } from '../types';
import { useLearner } from '../context/LearnerContext';

interface NavigationProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'tutor', label: 'Voice Tutor', icon: Mic },
  { id: 'sprint', label: 'Vocab Sprint', icon: Zap },
  { id: 'phrasebook', label: 'Phrasebook', icon: BookMarked },
  { id: 'profile', label: 'Profile', icon: UserCog },
];

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onSelectTab }) => {
  const { state } = useLearner();

  return (
    <>
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-white dark:bg-slate-900 border-r-2 border-slate-200/80 dark:border-slate-800 px-4 py-6 z-40">
        <div className="flex items-center gap-3 px-3 mb-8">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-md">
            H
          </div>
          <div>
            <h1 className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
              HablaQuest
            </h1>
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              with Profe Sol
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl font-bold text-sm transition-all ${
                  isActive
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-2 border-emerald-400/70 dark:border-emerald-600 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 border-2 border-transparent'
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  {item.label}
                </span>
                {item.id === 'phrasebook' && state.phrasebook.length > 0 && (
                  <span className="px-2 py-0.5 text-xs font-extrabold rounded-full bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300">
                    {state.phrasebook.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-1">
            Active Focus
          </div>
          <div className="font-extrabold text-sm text-slate-800 dark:text-slate-100 truncate">
            {state.selectedInterest} • {state.cefrLevel}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {state.selectedMode}
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t-2 border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl text-[11px] font-bold transition ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
              {item.id === 'phrasebook' && state.phrasebook.length > 0 && (
                <span className="absolute top-1 right-2 w-4 h-4 text-[10px] flex items-center justify-center rounded-full bg-emerald-500 text-white font-extrabold">
                  {state.phrasebook.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
