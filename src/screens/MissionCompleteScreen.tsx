import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Coins, Gem, Home, RotateCcw, Star } from 'lucide-react';
import { ALL_MISSIONS } from '../data/gameData';
import { t } from '../i18n/translations';
import { Language, MissionConfig, MissionResult } from '../types/game';

interface MissionCompleteScreenProps {
  lang: Language;
  result: MissionResult;
  onNextMission: (mission: MissionConfig) => void;
  onReplay: (mission: MissionConfig) => void;
  onMainMenu: () => void;
}

export const MissionCompleteScreen: React.FC<MissionCompleteScreenProps> = ({
  lang,
  result,
  onNextMission,
  onReplay,
  onMainMenu,
}) => {
  const nextMission = ALL_MISSIONS.find(
    (m) => m.globalNumber === result.mission.globalNumber + 1
  );

  return (
    <div className="flex h-full w-full items-center justify-center overflow-y-auto bg-[#080d18] p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-[#10182b] p-6 text-center shadow-2xl"
      >
        <div className="text-xs font-semibold text-cyan-300">
          #{result.mission.globalNumber} · {lang === 'hi' ? result.mission.titleHi : result.mission.titleEn}
        </div>
        <h1 className="font-display mt-1 text-2xl font-extrabold text-amber-300 sm:text-3xl">
          {t(lang, 'missionComplete')}
        </h1>

        {/* Animated 3-Star Rating */}
        <div className="my-5 flex items-center justify-center gap-3">
          {[1, 2, 3].map((s) => {
            const earned = s <= result.stars;
            return (
              <motion.div
                key={s}
                initial={{ scale: 0, rotate: -25 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.15 * s, type: 'spring', stiffness: 260 }}
              >
                <Star
                  className={`h-12 w-12 ${
                    earned ? 'fill-amber-400 text-amber-300' : 'text-slate-700'
                  }`}
                />
              </motion.div>
            );
          })}
        </div>

        {result.isNewBest && (
          <div className="mb-3 text-xs font-bold text-emerald-400">{t(lang, 'newRecord')}</div>
        )}

        {/* Score & Time Breakdown */}
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-4 text-left text-xs">
          <div>
            <div className="text-slate-400">{t(lang, 'scoreEarned')}</div>
            <div className="font-mono-tabular mt-0.5 text-lg font-bold text-white">
              {result.score.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-slate-400">{t(lang, 'timeTaken')}</div>
            <div className="font-mono-tabular mt-0.5 text-lg font-bold text-white">
              {result.timeSec}s
            </div>
          </div>
          <div>
            <div className="text-slate-400">{t(lang, 'hudRelics')}</div>
            <div className="font-mono-tabular mt-0.5 text-sm font-bold text-amber-300">
              {result.relicsFound} / {result.mission.relicsCount}
            </div>
          </div>
          <div>
            <div className="text-slate-400">{t(lang, 'hudOrbs')}</div>
            <div className="font-mono-tabular mt-0.5 text-sm font-bold text-cyan-300">
              {result.orbsCollected} / {result.mission.orbsCount}
            </div>
          </div>
        </div>

        {/* Rewards Earned */}
        <div className="mt-4 flex items-center justify-center gap-6 rounded-xl border border-amber-400/20 bg-amber-500/10 py-3">
          <div className="font-mono-tabular flex items-center gap-1.5 text-sm font-bold text-amber-300">
            <Coins className="h-5 w-5" /> +{result.coinsEarned}
          </div>
          <div className="font-mono-tabular flex items-center gap-1.5 text-sm font-bold text-cyan-300">
            <Gem className="h-5 w-5" /> +{result.diamondsEarned}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-2.5">
          {nextMission && (
            <button
              type="button"
              onClick={() => onNextMission(nextMission)}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-5 py-3 text-sm font-bold text-slate-950"
            >
              <span>{t(lang, 'nextMystery')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onReplay(result.mission)}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-white"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t(lang, 'replay')}</span>
            </button>
            <button
              type="button"
              onClick={onMainMenu}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-white"
            >
              <Home className="h-4 w-4" />
              <span>{t(lang, 'exitToMenu')}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
