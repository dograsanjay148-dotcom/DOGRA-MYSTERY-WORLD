import React, { useEffect, useState } from 'react';
import { ArrowLeft, Medal, Star, Trophy, UserCheck } from 'lucide-react';
import { OFFLINE_LEADERBOARD_SEED } from '../data/offlineLeaderboard';
import { t } from '../i18n/translations';
import { Difficulty, LeaderboardEntry, SaveData } from '../types/game';
import { getTotalStars } from '../utils/storage';

interface LeaderboardScreenProps {
  save: SaveData;
  clientId: string;
  onBack: () => void;
  onUpdatePlayerName: (name: string) => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  save,
  clientId,
  onBack,
  onUpdatePlayerName,
}) => {
  const lang = save.language;
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | Difficulty>('all');
  const [nameInput, setNameInput] = useState(save.playerName);

  const buildOfflineEntries = (diffFilter: 'all' | Difficulty): LeaderboardEntry[] => {
    const playerEntry: LeaderboardEntry = {
      id: clientId,
      playerName: save.playerName,
      score: save.totalScore,
      stars: getTotalStars(save),
      missionsCompleted: save.stats.missionsCompleted,
      outfitId: save.equippedOutfitId,
      difficulty: save.difficulty,
      updatedAt: new Date().toISOString(),
    };
    const all = [...OFFLINE_LEADERBOARD_SEED, playerEntry];
    const filtered = diffFilter === 'all' ? all : all.filter((e) => e.difficulty === diffFilter);
    return filtered.sort((a, b) => b.score - a.score);
  };

  const fetchBoard = async (diffFilter: 'all' | Difficulty) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard?difficulty=${diffFilter}`);
      if (res.ok) {
        const data = await res.json();
        setEntries(Array.isArray(data.entries) ? data.entries : buildOfflineEntries(diffFilter));
      } else {
        setEntries(buildOfflineEntries(diffFilter));
      }
    } catch {
      setEntries(buildOfflineEntries(diffFilter));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoard(filter);
  }, [filter]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim().slice(0, 24) || 'Explorer Dogra';
    onUpdatePlayerName(cleaned);
    try {
      await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          playerName: cleaned,
          score: save.totalScore,
          stars: getTotalStars(save),
          missionsCompleted: save.stats.missionsCompleted,
          outfitId: save.equippedOutfitId,
          difficulty: save.difficulty,
        }),
      });
      fetchBoard(filter);
    } catch {
      // ignore
    }
  };

  const myIndex = entries.findIndex((e) => e.id === clientId);

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto game-scroll bg-[#090d16]">
      <header className="flex items-center justify-between border-b border-white/10 bg-[#0d1424] px-4 py-3 sm:px-8">
        <button
          type="button"
          onClick={onBack}
          className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t(lang, 'back')}</span>
        </button>

        <h1 className="font-display text-base font-bold text-amber-300 sm:text-xl">
          {t(lang, 'leaderboardTitle')}
        </h1>

        <div className="font-mono-tabular flex items-center gap-1.5 text-xs font-bold text-indigo-300">
          <Trophy className="h-4 w-4" />
          <span>{myIndex >= 0 ? `#${myIndex + 1}` : '—'}</span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-5 sm:px-8">
        {/* Explorer Callsign Update */}
        <form
          onSubmit={handleSaveName}
          className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#0f172a] p-4 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-400">
              {t(lang, 'explorerName')}
            </label>
            <input
              type="text"
              value={nameInput}
              maxLength={24}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-slate-900 px-3.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 whitespace-nowrap"
          >
            <UserCheck className="h-4 w-4" />
            <span>{t(lang, 'saveName')}</span>
          </button>
        </form>

        {/* Difficulty Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'easy', 'normal', 'hard'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === f
                  ? 'bg-indigo-500 text-white'
                  : 'border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {f === 'all' ? t(lang, 'filterAll') : t(lang, f)}
            </button>
          ))}
        </div>

        {/* Rankings Table */}
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0f172a]">
          <div className="grid grid-cols-12 border-b border-white/10 bg-slate-900/80 px-4 py-3 text-xs font-semibold text-slate-400">
            <div className="col-span-2">{t(lang, 'rankCol')}</div>
            <div className="col-span-5">{t(lang, 'playerCol')}</div>
            <div className="col-span-2 text-right">{t(lang, 'stars')}</div>
            <div className="col-span-3 text-right">{t(lang, 'scoreCol')}</div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading rankings...</div>
          ) : (
            <div className="divide-y divide-white/5">
              {entries.map((entry, idx) => {
                const isMe = entry.id === clientId;
                return (
                  <div
                    key={entry.id}
                    className={`grid grid-cols-12 items-center px-4 py-3 text-xs sm:text-sm ${
                      isMe ? 'bg-amber-500/15 font-bold text-amber-200' : 'text-slate-200'
                    }`}
                  >
                    <div className="font-mono-tabular col-span-2 flex items-center gap-1.5 font-bold">
                      {idx < 3 ? (
                        <Medal
                          className={`h-4 w-4 ${
                            idx === 0
                              ? 'text-amber-400'
                              : idx === 1
                                ? 'text-slate-300'
                                : 'text-amber-700'
                          }`}
                        />
                      ) : null}
                      <span>#{idx + 1}</span>
                    </div>
                    <div className="col-span-5 truncate pr-2">
                      <div>{entry.playerName}</div>
                      <div className="text-[11px] font-normal text-slate-400">
                        {t(lang, entry.difficulty)} · {entry.missionsCompleted} {t(lang, 'missionsCol')}
                      </div>
                    </div>
                    <div className="font-mono-tabular col-span-2 flex items-center justify-end gap-1 text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span>{entry.stars}</span>
                    </div>
                    <div className="font-mono-tabular col-span-3 text-right font-bold text-white">
                      {entry.score.toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
