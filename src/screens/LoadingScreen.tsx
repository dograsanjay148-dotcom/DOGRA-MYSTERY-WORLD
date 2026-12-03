import React, { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { GAME_EMBLEM_URL } from '../data/gameData';
import { TRANSLATIONS, t } from '../i18n/translations';
import { Language } from '../types/game';

interface LoadingScreenProps {
  lang: Language;
  subtitle?: string;
  durationMs?: number;
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  lang,
  subtitle,
  durationMs = 1500,
  onComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const tips = TRANSLATIONS[lang].loadingTips;
  const [tipIdx] = useState(() => Math.floor(Math.random() * tips.length));

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const pct = Math.min(100, ((now - start) / durationMs) * 100);
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(step);
      } else {
        setTimeout(onComplete, 120);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [durationMs, onComplete]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#080c16] px-6 text-center">
      <div className="relative mb-6 flex h-28 w-28 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-dashed border-amber-400/50 animate-spin-slow" />
        <img
          src={GAME_EMBLEM_URL}
          alt="Loading Emblem"
          referrerPolicy="no-referrer"
          className="h-20 w-20 rounded-full object-cover border border-amber-400/40"
        />
      </div>

      <h2 className="font-display text-xl font-bold text-amber-300 sm:text-2xl">
        {t(lang, 'loadingTitle')}
      </h2>
      <p className="mt-1.5 text-xs text-slate-400 sm:text-sm">
        {subtitle || t(lang, 'loadingSub')}
      </p>

      {/* Progress Bar */}
      <div className="mt-7 w-full max-w-sm">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800 border border-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400 transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="font-mono-tabular mt-2 text-xs font-semibold text-amber-200">
          {Math.round(progress)}%
        </div>
      </div>

      {/* Gameplay Tip */}
      <div className="mt-8 flex max-w-md items-start gap-2.5 rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-left text-xs text-slate-300">
        <Compass className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
        <span>{tips[tipIdx]}</span>
      </div>
    </div>
  );
};
