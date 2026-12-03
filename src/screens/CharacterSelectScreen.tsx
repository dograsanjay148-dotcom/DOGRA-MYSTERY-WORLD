import React, { useState } from 'react';
import { ArrowLeft, Check, Coins, Gem, Lock, Radar, Zap } from 'lucide-react';
import { CharacterPreview3D } from '../components/CharacterPreview3D';
import { OUTFITS } from '../data/gameData';
import { t } from '../i18n/translations';
import { OutfitConfig, SaveData } from '../types/game';

interface CharacterSelectScreenProps {
  save: SaveData;
  onBack: () => void;
  onSelectOutfit: (outfit: OutfitConfig) => void;
}

export const CharacterSelectScreen: React.FC<CharacterSelectScreenProps> = ({
  save,
  onBack,
  onSelectOutfit,
}) => {
  const lang = save.language;
  const [previewId, setPreviewId] = useState(save.equippedOutfitId);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeOutfit = OUTFITS.find((o) => o.id === previewId) || OUTFITS[0];
  const isUnlocked = save.unlockedOutfits.includes(activeOutfit.id);
  const isEquipped = save.equippedOutfitId === activeOutfit.id;
  const canAfford =
    save.coins >= activeOutfit.costCoins && save.diamonds >= activeOutfit.costDiamonds;

  const handleAction = () => {
    if (!isUnlocked && !canAfford) {
      setErrorMsg(t(lang, 'needMoreCurrency'));
      return;
    }
    setErrorMsg(null);
    onSelectOutfit(activeOutfit);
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
          {t(lang, 'charactersBtn')}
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

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 px-4 py-5 lg:grid-cols-12 lg:px-8">
        {/* Left: 3D Preview & Selected Stats */}
        <section className="flex flex-col rounded-2xl border border-white/10 bg-[#0f172a] p-5 lg:col-span-5">
          <CharacterPreview3D outfit={activeOutfit} className="h-64 w-full sm:h-72" />

          <div className="mt-2 text-center text-[11px] text-slate-400">
            {t(lang, 'dragToRotate')}
          </div>

          <div className="mt-4 border-t border-white/10 pt-4">
            <div className="text-xs font-medium text-cyan-300">
              {lang === 'hi' ? activeOutfit.titleHi : activeOutfit.titleEn}
            </div>
            <h2 className="font-display mt-0.5 text-xl font-bold text-white">
              {lang === 'hi' ? activeOutfit.nameHi : activeOutfit.nameEn}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {lang === 'hi' ? activeOutfit.descriptionHi : activeOutfit.descriptionEn}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Zap className="h-3.5 w-3.5 text-amber-400" />
                  <span>{t(lang, 'speedStat')}</span>
                </div>
                <div className="font-mono-tabular mt-1 text-base font-bold text-amber-300">
                  +{activeOutfit.speedBonus}%
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Radar className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{t(lang, 'pulseStat')}</span>
                </div>
                <div className="font-mono-tabular mt-1 text-base font-bold text-cyan-300">
                  +{activeOutfit.pulseRangeBonus}%
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="mt-3 rounded-lg bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-300">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              onClick={handleAction}
              disabled={isEquipped}
              className={`mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all ${
                isEquipped
                  ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                  : isUnlocked
                    ? 'bg-amber-500 text-slate-950 hover:brightness-105'
                    : canAfford
                      ? 'bg-cyan-500 text-slate-950 hover:brightness-105'
                      : 'bg-slate-800 text-slate-400'
              }`}
            >
              {isEquipped ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{t(lang, 'equipped')}</span>
                </>
              ) : isUnlocked ? (
                <span>{t(lang, 'equip')}</span>
              ) : (
                <span>
                  {t(lang, 'unlock')} ({activeOutfit.costCoins} 🪙
                  {activeOutfit.costDiamonds > 0 ? ` + ${activeOutfit.costDiamonds} 💎` : ''})
                </span>
              )}
            </button>
          </div>
        </section>

        {/* Right: 6 Outfits Grid */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7 content-start">
          {OUTFITS.map((outfit) => {
            const unlocked = save.unlockedOutfits.includes(outfit.id);
            const equipped = save.equippedOutfitId === outfit.id;
            const selected = previewId === outfit.id;

            return (
              <button
                key={outfit.id}
                type="button"
                onClick={() => {
                  setPreviewId(outfit.id);
                  setErrorMsg(null);
                }}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                  selected
                    ? 'border-amber-400 bg-[#16213a]'
                    : 'border-white/10 bg-[#10182b] hover:border-white/25'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-10 w-10 shrink-0 rounded-xl border border-white/20"
                      style={{
                        background: `linear-gradient(135deg, ${outfit.tunicColor}, ${outfit.accentColor})`,
                      }}
                    />
                    <div>
                      <div className="text-sm font-bold text-white">
                        {lang === 'hi' ? outfit.nameHi : outfit.nameEn}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {lang === 'hi' ? outfit.titleHi : outfit.titleEn}
                      </div>
                    </div>
                  </div>
                  {equipped ? (
                    <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : !unlocked ? (
                    <Lock className="h-4 w-4 shrink-0 text-slate-500" />
                  ) : null}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
                  <span className="text-slate-400">
                    +{outfit.speedBonus}% {t(lang, 'speedStat')} · +{outfit.pulseRangeBonus}% {t(lang, 'pulseStat')}
                  </span>
                  {unlocked ? (
                    <span className="font-semibold text-emerald-300">
                      {equipped ? t(lang, 'equipped') : t(lang, 'equip')}
                    </span>
                  ) : (
                    <span className="font-mono-tabular font-semibold text-amber-300">
                      {outfit.costCoins}🪙 {outfit.costDiamonds > 0 ? `/ ${outfit.costDiamonds}💎` : ''}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </section>
      </main>
    </div>
  );
};
