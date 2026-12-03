import React, { useMemo, useState } from 'react';
import { ArrowLeft, Lock, Play, Star } from 'lucide-react';
import { ALL_MISSIONS, WORLDS } from '../data/gameData';
import { t } from '../i18n/translations';
import { MissionConfig, SaveData, WorldId } from '../types/game';

interface WorldSelectScreenProps {
  save: SaveData;
  onBack: () => void;
  onSelectMission: (mission: MissionConfig) => void;
}

export const WorldSelectScreen: React.FC<WorldSelectScreenProps> = ({
  save,
  onBack,
  onSelectMission,
}) => {
  const lang = save.language;
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId>('emerald_ruins');
  const activeWorld = WORLDS.find((w) => w.id === selectedWorldId) || WORLDS[0];

  const worldMissions = useMemo(
    () => ALL_MISSIONS.filter((m) => m.worldId === selectedWorldId),
    [selectedWorldId]
  );

  // Level 1 of each world is always open to explore; subsequent levels unlock sequentially
  const highestUnlockedInWorld = useMemo(() => {
    let highest = 1;
    for (const m of worldMissions) {
      if (save.levelProgress[m.id]?.stars > 0) {
        highest = Math.max(highest, Math.min(30, m.levelInWorld + 1));
      }
    }
    return highest;
  }, [worldMissions, save.levelProgress]);

  const completedTotal = Object.keys(save.levelProgress).length;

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
          {t(lang, 'selectWorld')}
        </h1>

        <div className="font-mono-tabular text-xs font-semibold text-cyan-300">
          {completedTotal} / 120
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-5 sm:px-8">
        {/* 4 Mysterious Worlds Selector Grid */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORLDS.map((w) => {
            const isSelected = w.id === selectedWorldId;
            const worldStars = ALL_MISSIONS.filter((m) => m.worldId === w.id).reduce(
              (acc, m) => acc + (save.levelProgress[m.id]?.stars || 0),
              0
            );

            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedWorldId(w.id)}
                className={`group overflow-hidden rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'border-amber-400 bg-[#141e35] shadow-lg shadow-amber-500/10'
                    : 'border-white/10 bg-[#0f172a] hover:border-white/25'
                }`}
              >
                <div className="relative h-28 w-full overflow-hidden bg-slate-900">
                  <img
                    src={w.image}
                    alt={w.nameEn}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-black/25 to-transparent" />
                  <div className="font-mono-tabular absolute bottom-2 right-3 flex items-center gap-1 text-xs font-bold text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span>{worldStars}/90</span>
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="font-display text-sm font-bold text-white">
                    {lang === 'hi' ? w.nameHi : w.nameEn}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 line-clamp-1">
                    {lang === 'hi' ? w.subtitleHi : w.subtitleEn}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* Active World Banner & 30 Missions Grid */}
        <section className="rounded-2xl border border-white/10 bg-[#0f172a] p-4 sm:p-6">
          <div className="mb-4 flex flex-col justify-between gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-bold text-amber-300">
                {lang === 'hi' ? activeWorld.nameHi : activeWorld.nameEn}
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                {lang === 'hi' ? activeWorld.descriptionHi : activeWorld.descriptionEn}
              </p>
            </div>
            <div className="text-xs font-semibold text-cyan-300 whitespace-nowrap">
              30 {t(lang, 'missionsTitle')}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
            {worldMissions.map((mission) => {
              const prog = save.levelProgress[mission.id];
              const stars = prog?.stars || 0;
              const unlocked = mission.levelInWorld <= highestUnlockedInWorld;

              return (
                <button
                  key={mission.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onSelectMission(mission)}
                  className={`flex min-h-[104px] flex-col justify-between rounded-xl border p-3 text-left transition-all ${
                    unlocked
                      ? 'border-white/15 bg-[#16223b] hover:border-amber-400 active:scale-[0.98]'
                      : 'border-white/5 bg-slate-900/50 opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular text-xs font-bold text-amber-300">
                      #{mission.levelInWorld}
                    </span>
                    {unlocked ? (
                      <Play className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-slate-500" />
                    )}
                  </div>

                  <div className="my-1.5 text-xs font-semibold text-white line-clamp-2">
                    {lang === 'hi' ? mission.titleHi : mission.titleEn}
                  </div>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
