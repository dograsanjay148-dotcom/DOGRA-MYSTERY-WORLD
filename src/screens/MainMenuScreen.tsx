import React from 'react';
import {
  Award,
  Coins,
  Compass,
  Gem,
  Globe,
  Play,
  Settings,
  Shirt,
  Star,
  Trophy,
} from 'lucide-react';
import { CharacterPreview3D } from '../components/CharacterPreview3D';
import { ALL_MISSIONS, OUTFITS, WORLDS } from '../data/gameData';
import { t } from '../i18n/translations';
import { Difficulty, Language, MissionConfig, SaveData, ScreenId } from '../types/game';
import { getTotalStars } from '../utils/storage';

interface MainMenuScreenProps {
  save: SaveData;
  onNavigate: (screen: ScreenId) => void;
  onStartMission: (mission: MissionConfig) => void;
  onToggleLanguage: () => void;
  onChangeDifficulty: (diff: Difficulty) => void;
}

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  save,
  onNavigate,
  onStartMission,
  onToggleLanguage,
  onChangeDifficulty,
}) => {
  const lang: Language = save.language;
  const outfit = OUTFITS.find((o) => o.id === save.equippedOutfitId) || OUTFITS[0];
  const nextMission =
    ALL_MISSIONS.find((m) => m.globalNumber === save.unlockedLevelNumber) || ALL_MISSIONS[0];
  const nextWorld = WORLDS.find((w) => w.id === nextMission.worldId) || WORLDS[0];
  const totalStars = getTotalStars(save);
  const unclaimedCount = save.dailyMissions.filter((d) => !d.claimed && d.progress >= d.target).length;

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto game-scroll bg-[#090d16]">
      {/* Top Resource & Brand Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d1424] px-4 py-3 sm:px-8">
        <div className="min-w-0">
          <div className="font-display text-base font-extrabold tracking-wide text-amber-300 truncate sm:text-xl">
            {t(lang, 'brandTitle')}
          </div>
          <div className="text-[11px] text-slate-400 truncate">
            {t(lang, 'tagline')} · {t(lang, 'createdBy')}
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="font-mono-tabular flex items-center gap-1.5 text-xs font-bold text-amber-300 sm:text-sm">
            <Coins className="h-4 w-4 text-amber-400" />
            <span>{save.coins}</span>
          </div>
          <div className="font-mono-tabular flex items-center gap-1.5 text-xs font-bold text-cyan-300 sm:text-sm">
            <Gem className="h-4 w-4 text-cyan-400" />
            <span>{save.diamonds}</span>
          </div>
          <div className="font-mono-tabular flex items-center gap-1.5 text-xs font-bold text-emerald-300 sm:text-sm">
            <Star className="h-4 w-4 text-emerald-400" />
            <span>{totalStars}</span>
          </div>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-white hover:border-amber-400/50 whitespace-nowrap shrink-0"
          >
            <Globe className="h-3.5 w-3.5 text-amber-300" />
            <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Split: 3D Character Spotlight + Navigation & Mission Launch */}
      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 px-4 py-5 lg:grid-cols-12 lg:items-center lg:px-8">
        {/* Left: Interactive 3D Character & Current Outfit */}
        <section className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#0f172a] p-4 lg:col-span-5">
          <div className="flex w-full items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-amber-200">{save.playerName}</span>
            <span>{lang === 'hi' ? outfit.nameHi : outfit.nameEn}</span>
          </div>

          <CharacterPreview3D outfit={outfit} className="h-64 w-full sm:h-80" />

          <div className="mt-2 flex w-full items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-400">
            <span>{t(lang, 'dragToRotate')}</span>
            <button
              type="button"
              onClick={() => onNavigate('characters')}
              className="font-semibold text-amber-300 hover:underline whitespace-nowrap"
            >
              {t(lang, 'charactersBtn')} →
            </button>
          </div>
        </section>

        {/* Right: Mission Launchpad & Feature Cards */}
        <section className="flex flex-col gap-4 lg:col-span-7">
          {/* Primary Continue Mystery Card */}
          <div className="rounded-2xl border border-amber-400/30 bg-[#121c33] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cyan-300">
              <span>
                {lang === 'hi' ? nextWorld.nameHi : nextWorld.nameEn} · #{nextMission.globalNumber}
              </span>
              <span className="font-mono-tabular text-amber-300">
                {t(lang, 'totalScore')}: {save.totalScore.toLocaleString()}
              </span>
            </div>

            <h2 className="font-display mt-1.5 text-2xl font-bold text-white">
              {lang === 'hi' ? nextMission.titleHi : nextMission.titleEn}
            </h2>
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">
              {lang === 'hi' ? nextMission.objectiveHi : nextMission.objectiveEn}
            </p>

            {/* Difficulty Segmented Control */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-400 mr-1">{t(lang, 'difficulty')}:</span>
              {(['easy', 'normal', 'hard'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onChangeDifficulty(d)}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    save.difficulty === d
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {t(lang, d)}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onStartMission(nextMission)}
              className="mt-5 flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-6 py-3.5 text-base font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-105 active:scale-[0.99] transition-all"
            >
              <Play className="h-5 w-5 fill-slate-950" />
              <span>{t(lang, 'continueMission')}</span>
            </button>
          </div>

          {/* 5 Navigation Destination Tiles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigate('worlds')}
              className="flex min-h-[84px] flex-col items-start justify-between rounded-xl border border-white/10 bg-[#10182b] p-3.5 text-left hover:border-emerald-400/50 transition-colors"
            >
              <Compass className="h-5 w-5 text-emerald-400" />
              <div>
                <div className="text-sm font-bold text-white">{t(lang, 'worldsBtn')}</div>
                <div className="text-[11px] text-slate-400">4 Worlds · 120 Levels</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('characters')}
              className="flex min-h-[84px] flex-col items-start justify-between rounded-xl border border-white/10 bg-[#10182b] p-3.5 text-left hover:border-cyan-400/50 transition-colors"
            >
              <Shirt className="h-5 w-5 text-cyan-400" />
              <div>
                <div className="text-sm font-bold text-white">{t(lang, 'charactersBtn')}</div>
                <div className="text-[11px] text-slate-400">
                  {save.unlockedOutfits.length} / {OUTFITS.length} Outfits
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('rewards')}
              className="relative flex min-h-[84px] flex-col items-start justify-between rounded-xl border border-white/10 bg-[#10182b] p-3.5 text-left hover:border-amber-400/50 transition-colors"
            >
              <Award className="h-5 w-5 text-amber-400" />
              <div>
                <div className="text-sm font-bold text-white">{t(lang, 'rewardsBtn')}</div>
                <div className="text-[11px] text-slate-400">
                  {unclaimedCount > 0 ? `${unclaimedCount} Ready` : `${save.dailyStreak} ${t(lang, 'streakLabel')}`}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('leaderboard')}
              className="flex min-h-[84px] flex-col items-start justify-between rounded-xl border border-white/10 bg-[#10182b] p-3.5 text-left hover:border-indigo-400/50 transition-colors"
            >
              <Trophy className="h-5 w-5 text-indigo-400" />
              <div>
                <div className="text-sm font-bold text-white">{t(lang, 'leaderboardBtn')}</div>
                <div className="text-[11px] text-slate-400">Global Rankings</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="col-span-2 sm:col-span-2 flex min-h-[84px] flex-col items-start justify-between rounded-xl border border-white/10 bg-[#10182b] p-3.5 text-left hover:border-slate-400/50 transition-colors"
            >
              <Settings className="h-5 w-5 text-slate-300" />
              <div>
                <div className="text-sm font-bold text-white">{t(lang, 'settingsBtn')}</div>
                <div className="text-[11px] text-slate-400">
                  {t(lang, 'audioSection')} · {t(lang, 'controlsTitle')} · {t(lang, 'language')}
                </div>
              </div>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
