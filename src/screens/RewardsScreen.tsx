import React from 'react';
import { ArrowLeft, Award, Check, Coins, Gem, Gift } from 'lucide-react';
import { ACHIEVEMENT_MILESTONES } from '../data/gameData';
import { t } from '../i18n/translations';
import { AchievementMilestone, DailyMissionState, SaveData } from '../types/game';
import { getTodayDateStr, getTotalStars } from '../utils/storage';

interface RewardsScreenProps {
  save: SaveData;
  onBack: () => void;
  onClaimDailyGift: () => void;
  onClaimDailyMission: (mission: DailyMissionState) => void;
  onClaimMilestone: (milestone: AchievementMilestone) => void;
}

export const RewardsScreen: React.FC<RewardsScreenProps> = ({
  save,
  onBack,
  onClaimDailyGift,
  onClaimDailyMission,
  onClaimMilestone,
}) => {
  const lang = save.language;
  const today = getTodayDateStr();
  const giftClaimedToday = save.lastDailyGiftDate === today;
  const totalStars = getTotalStars(save);

  const getMetricValue = (metric: AchievementMilestone['metric']): number => {
    if (metric === 'totalStars') return totalStars;
    return save.stats[metric] || 0;
  };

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
          {t(lang, 'rewardsBtn')}
        </h1>

        <div className="font-mono-tabular flex items-center gap-3 text-xs font-bold sm:text-sm">
          <span className="flex items-center gap-1 text-amber-300">
            <Coins className="h-4 w-4" /> {save.coins}
          </span>
          <span className="flex items-center gap-1 text-cyan-300">
            <Gem className="h-4 w-4" /> {save.diamonds}
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-5 sm:px-8">
        {/* Daily Login Chest */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-400/35 bg-[#131d33] p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-300">
              <Gift className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {t(lang, 'dailyLoginTitle')}
              </h2>
              <div className="mt-1 text-xs text-slate-300">
                {t(lang, 'streakLabel')}: <span className="font-mono-tabular font-bold text-amber-300">{save.dailyStreak}</span> · +100 🪙 + 5 💎
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={giftClaimedToday}
            onClick={onClaimDailyGift}
            className={`min-h-[44px] rounded-xl px-5 py-2.5 text-xs font-bold whitespace-nowrap ${
              giftClaimedToday
                ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                : 'bg-amber-500 text-slate-950 hover:brightness-105'
            }`}
          >
            {giftClaimedToday ? t(lang, 'dailyLoginClaimed') : t(lang, 'dailyLoginReady')}
          </button>
        </section>

        {/* Daily Missions */}
        <section className="rounded-2xl border border-white/10 bg-[#0f172a] p-5">
          <h2 className="font-display mb-4 text-lg font-bold text-cyan-300">
            {t(lang, 'dailyMissionsTitle')}
          </h2>

          <div className="flex flex-col gap-3">
            {save.dailyMissions.map((dm) => {
              const pct = Math.min(100, Math.round((dm.progress / dm.target) * 100));
              const ready = dm.progress >= dm.target && !dm.claimed;

              return (
                <div
                  key={dm.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/75 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-white">
                      {lang === 'hi' ? dm.titleHi : dm.titleEn}
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full bg-cyan-400 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono-tabular text-xs text-slate-300">
                        {Math.min(dm.progress, dm.target)} / {dm.target}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="font-mono-tabular text-xs font-bold text-amber-300">
                      +{dm.rewardCoins}🪙 +{dm.rewardDiamonds}💎
                    </span>
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => onClaimDailyMission(dm)}
                      className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap ${
                        dm.claimed
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : ready
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {dm.claimed ? t(lang, 'claimed') : ready ? t(lang, 'claim') : t(lang, 'inProgress')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Explorer Milestones */}
        <section className="rounded-2xl border border-white/10 bg-[#0f172a] p-5">
          <h2 className="font-display mb-4 text-lg font-bold text-amber-300">
            {t(lang, 'milestonesTitle')}
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ACHIEVEMENT_MILESTONES.map((ms) => {
              const current = getMetricValue(ms.metric);
              const claimed = save.claimedMilestones.includes(ms.id);
              const ready = current >= ms.target && !claimed;

              return (
                <div
                  key={ms.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/75 p-4"
                >
                  <div className="flex items-start gap-3">
                    <Award className={`mt-0.5 h-5 w-5 shrink-0 ${claimed ? 'text-emerald-400' : 'text-amber-400'}`} />
                    <div>
                      <div className="text-sm font-bold text-white">
                        {lang === 'hi' ? ms.titleHi : ms.titleEn}
                      </div>
                      <div className="text-xs text-slate-400">
                        {lang === 'hi' ? ms.descHi : ms.descEn}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
                    <span className="font-mono-tabular text-slate-300">
                      {Math.min(current, ms.target)} / {ms.target} · +{ms.rewardCoins}🪙 +{ms.rewardDiamonds}💎
                    </span>

                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => onClaimMilestone(ms)}
                      className={`flex min-h-[36px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                        claimed
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : ready
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {claimed && <Check className="h-3.5 w-3.5" />}
                      <span>{claimed ? t(lang, 'claimed') : ready ? t(lang, 'claim') : t(lang, 'inProgress')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
