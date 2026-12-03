import React, { useState } from 'react';
import { ArrowLeft, Gamepad2, Globe, Music, ShieldAlert, Volume2 } from 'lucide-react';
import { t } from '../i18n/translations';
import { Difficulty, Language, SaveData } from '../types/game';

interface SettingsScreenProps {
  save: SaveData;
  onBack: () => void;
  onSetLanguage: (lang: Language) => void;
  onSetDifficulty: (diff: Difficulty) => void;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onResetProgress: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  save,
  onBack,
  onSetLanguage,
  onSetDifficulty,
  onToggleSfx,
  onToggleMusic,
  onResetProgress,
}) => {
  const lang = save.language;
  const [confirmReset, setConfirmReset] = useState(false);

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
          {t(lang, 'settingsTitle')}
        </h1>

        <div className="w-16" />
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-5 sm:px-8">
        {/* Language */}
        <section className="rounded-2xl border border-white/10 bg-[#0f172a] p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <Globe className="h-4 w-4 text-cyan-300" />
            <span>{t(lang, 'language')}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onSetLanguage('en')}
              className={`min-h-[48px] rounded-xl border px-4 py-3 text-sm font-bold ${
                lang === 'en'
                  ? 'border-amber-400 bg-amber-500 text-slate-950'
                  : 'border-white/10 bg-slate-900 text-slate-200'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onSetLanguage('hi')}
              className={`min-h-[48px] rounded-xl border px-4 py-3 text-sm font-bold ${
                lang === 'hi'
                  ? 'border-amber-400 bg-amber-500 text-slate-950'
                  : 'border-white/10 bg-slate-900 text-slate-200'
              }`}
            >
              हिन्दी (Hindi)
            </button>
          </div>
        </section>

        {/* Difficulty */}
        <section className="rounded-2xl border border-white/10 bg-[#0f172a] p-5">
          <div className="mb-3 text-sm font-bold text-white">{t(lang, 'difficulty')}</div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {(['easy', 'normal', 'hard'] as Difficulty[]).map((d) => {
              const descKey = d === 'easy' ? 'easyDesc' : d === 'hard' ? 'hardDesc' : 'normalDesc';
              const active = save.difficulty === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => onSetDifficulty(d)}
                  className={`flex flex-col items-start rounded-xl border p-3.5 text-left ${
                    active
                      ? 'border-amber-400 bg-[#17233d]'
                      : 'border-white/10 bg-slate-900 hover:border-white/25'
                  }`}
                >
                  <div className="text-sm font-bold text-amber-300">{t(lang, d)}</div>
                  <div className="mt-1 text-[11px] leading-snug text-slate-300">
                    {t(lang, descKey)}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Audio */}
        <section className="rounded-2xl border border-white/10 bg-[#0f172a] p-5">
          <div className="mb-3 text-sm font-bold text-white">{t(lang, 'audioSection')}</div>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={onToggleSfx}
              className="flex min-h-[48px] items-center justify-between rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
            >
              <span className="flex items-center gap-2.5">
                <Volume2 className="h-4 w-4 text-amber-300" />
                <span>{t(lang, 'sfxToggle')}</span>
              </span>
              <span className={save.sfxEnabled ? 'text-emerald-400' : 'text-slate-500'}>
                {save.sfxEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              className="flex min-h-[48px] items-center justify-between rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
            >
              <span className="flex items-center gap-2.5">
                <Music className="h-4 w-4 text-cyan-300" />
                <span>{t(lang, 'musicToggle')}</span>
              </span>
              <span className={save.musicEnabled ? 'text-emerald-400' : 'text-slate-500'}>
                {save.musicEnabled ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        </section>

        {/* Controls Guide */}
        <section className="rounded-2xl border border-white/10 bg-[#0f172a] p-5">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
            <Gamepad2 className="h-4 w-4 text-emerald-400" />
            <span>{t(lang, 'controlsTitle')}</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">{t(lang, 'mobileControlsDesc')}</p>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">{t(lang, 'desktopControlsDesc')}</p>
        </section>

        {/* Reset Progress & Branding */}
        <section className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-rose-500/20 bg-[#0f172a] p-5 sm:flex-row">
          <div className="text-xs text-slate-400">
            <div className="font-bold text-amber-200">{t(lang, 'brandTitle')}</div>
            <div>{t(lang, 'tagline')} · {t(lang, 'createdBy')}</div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
              } else {
                onResetProgress();
                setConfirmReset(false);
              }
            }}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-300 whitespace-nowrap"
          >
            <ShieldAlert className="h-4 w-4" />
            <span>{confirmReset ? t(lang, 'resetConfirm') : t(lang, 'resetProgress')}</span>
          </button>
        </section>
      </main>
    </div>
  );
};
