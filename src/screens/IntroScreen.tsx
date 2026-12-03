import React from 'react';
import { motion } from 'motion/react';
import { Compass, Globe, Sparkles } from 'lucide-react';
import { GAME_EMBLEM_URL } from '../data/gameData';
import { t } from '../i18n/translations';
import { Language } from '../types/game';

interface IntroScreenProps {
  lang: Language;
  onToggleLanguage: () => void;
  onEnter: () => void;
}

export const IntroScreen: React.FC<IntroScreenProps> = ({
  lang,
  onToggleLanguage,
  onEnter,
}) => {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#070b14] px-6 py-8 text-center">
      {/* Subtle radial atmosphere */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 38%, rgba(245, 158, 11, 0.16), rgba(14, 116, 144, 0.12) 45%, rgba(7, 11, 20, 1) 80%)',
        }}
      />

      {/* Top Language Bar */}
      <div className="relative z-10 flex w-full max-w-4xl items-center justify-between">
        <div className="text-xs font-medium tracking-wider text-slate-400">
          {t(lang, 'createdBy')}
        </div>
        <button
          type="button"
          onClick={onToggleLanguage}
          className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:border-amber-400/50"
        >
          <Globe className="h-4 w-4" />
          <span className="whitespace-nowrap">{lang === 'en' ? 'हिन्दी' : 'English'}</span>
        </button>
      </div>

      {/* Center Emblem & Title Reveal */}
      <div className="relative z-10 flex max-w-xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.78, rotate: -12 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-7 flex h-44 w-44 items-center justify-center rounded-full border-2 border-amber-400/50 bg-slate-900 shadow-2xl shadow-amber-500/20 sm:h-52 sm:w-52"
        >
          <img
            src={GAME_EMBLEM_URL}
            alt="Dogra Mystery World Emblem"
            referrerPolicy="no-referrer"
            className="h-full w-full rounded-full object-cover"
          />
          <div className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-cyan-400/35 animate-spin-slow" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.65 }}
          className="font-display text-3xl font-extrabold tracking-wide text-amber-300 sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          {t(lang, 'brandTitle')}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.6 }}
          className="mt-3 text-base font-medium text-cyan-200 sm:text-xl"
        >
          {t(lang, 'tagline')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65, duration: 0.6 }}
          className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-400"
        >
          <Compass className="h-4 w-4 text-amber-400" />
          <span>4 {t(lang, 'worldsBtn')}</span>
          <span aria-hidden="true">·</span>
          <span>120 {t(lang, 'missionsTitle')}</span>
          <span aria-hidden="true">·</span>
          <span>3D Adventure</span>
        </motion.div>

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          onClick={onEnter}
          className="mt-8 flex min-h-[52px] items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 px-8 py-3.5 text-sm font-bold text-slate-950 shadow-xl shadow-amber-500/25 hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap"
        >
          <Sparkles className="h-5 w-5" />
          <span>{t(lang, 'enterWorld')}</span>
        </motion.button>
      </div>

      {/* Footer Signature */}
      <div className="relative z-10 text-xs font-semibold tracking-wider text-amber-200/75">
        DOGRA MYSTERY WORLD · {t(lang, 'createdBy')}
      </div>
    </div>
  );
};
