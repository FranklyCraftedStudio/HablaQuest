import React, { useState } from 'react';
import {
  Volume2,
  Trash2,
  Zap,
  Search,
  BookMarked,
  CheckCircle2,
} from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import { voiceService } from '../services/voiceService';
import type { PhraseStatus } from '../types';

const STATUS_CYCLE: PhraseStatus[] = ['New', 'Learning', 'Mastered'];

interface PhrasebookViewProps {
  onLaunchSavedQuiz: () => void;
}

export const PhrasebookView: React.FC<PhrasebookViewProps> = ({
  onLaunchSavedQuiz,
}) => {
  const { state, updatePhraseStatus, deletePhrase } = useLearner();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PhraseStatus>('All');

  const filtered = state.phrasebook.filter((item) => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.term.toLowerCase().includes(q) ||
      item.meaning.toLowerCase().includes(q) ||
      item.interest.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const cycleStatus = (id: string, current: PhraseStatus) => {
    const nextIdx = (STATUS_CYCLE.indexOf(current) + 1) % STATUS_CYCLE.length;
    updatePhraseStatus(id, STATUS_CYCLE[nextIdx]);
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Header & Quiz Me CTA */}
      <section className="card-surface p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold flex items-center gap-2.5">
            <BookMarked className="w-6 h-6 text-emerald-500" />
            Personal Phrasebook
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {state.phrasebook.length} saved words, phrases &amp; regional idioms
          </p>
        </div>

        <button
          type="button"
          disabled={state.phrasebook.length === 0}
          onClick={onLaunchSavedQuiz}
          className="btn-amber px-5 py-3 text-sm disabled:opacity-40"
        >
          <Zap className="w-4 h-4" />
          Quiz Me on Saved Words
        </button>
      </section>

      {/* Search & Status Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Spanish phrases, meanings, or interests..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-semibold focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(['All', 'New', 'Learning', 'Mastered'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                statusFilter === st
                  ? 'bg-emerald-500 text-white border-emerald-500'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Phrase Cards List */}
      {filtered.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-2">
          <p className="font-extrabold text-base">No saved phrases match yet</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Bookmark Spotlight Words &amp; Idioms during Voice Tutor conversations or Vocab
            Sprints to build your custom deck!
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const statusColor =
              item.status === 'Mastered'
                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                : item.status === 'Learning'
                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-300'
                  : 'bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border-sky-300';

            return (
              <div
                key={item.id}
                className="card-surface p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-extrabold text-lg">{item.term}</h3>
                      <button
                        type="button"
                        onClick={() =>
                          voiceService.speak(
                            `${item.term}. ${item.example}`,
                            state.dialect,
                            state.playbackSpeed
                          )
                        }
                        title="Listen to term & example"
                        className="p-1.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => cycleStatus(item.id, item.status)}
                      title="Click to cycle status: New → Learning → Mastered"
                      className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1 ${statusColor}`}
                    >
                      {item.status === 'Mastered' && (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {item.status}
                    </button>
                  </div>

                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {item.meaning}
                  </p>
                  <p className="text-xs italic text-slate-500 dark:text-slate-400">
                    &ldquo;{item.example}&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {item.cefrLevel}
                    </span>
                    <span>{item.interest}</span>
                    <span>• {item.type}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => deletePhrase(item.id)}
                    title="Delete phrase"
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
