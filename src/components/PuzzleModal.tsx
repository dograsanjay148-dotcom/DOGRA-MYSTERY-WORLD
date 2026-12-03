import React, { useEffect, useMemo, useState } from 'react';
import { Lightbulb, RotateCw, ShieldCheck, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { t } from '../i18n/translations';
import { Difficulty, Language, PuzzleType } from '../types/game';

interface PuzzleModalProps {
  lang: Language;
  puzzleType: PuzzleType;
  difficulty: Difficulty;
  seed: number;
  coins: number;
  onSpendHint: () => boolean;
  onSolved: () => void;
  onClose: () => void;
}

const ELEMENT_COLORS = [
  { id: 0, nameEn: 'Sun', nameHi: 'सूर्य', bg: 'bg-amber-500', border: 'border-amber-300' },
  { id: 1, nameEn: 'Aether', nameHi: 'ईथर', bg: 'bg-cyan-500', border: 'border-cyan-300' },
  { id: 2, nameEn: 'Flora', nameHi: 'वन', bg: 'bg-emerald-500', border: 'border-emerald-300' },
  { id: 3, nameEn: 'Astral', nameHi: 'नक्षत्र', bg: 'bg-indigo-500', border: 'border-indigo-300' },
];

export const PuzzleModal: React.FC<PuzzleModalProps> = ({
  lang,
  puzzleType,
  difficulty,
  seed,
  coins,
  onSpendHint,
  onSolved,
  onClose,
}) => {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [solvedBanner, setSolvedBanner] = useState(false);

  // 1. Arcane Dial state (3 concentric rings, 0..7 steps, 0 = North)
  const [dials, setDials] = useState<number[]>(() => [
    ((seed % 6) + 1),
    (((seed >> 2) % 6) + 2),
    (((seed >> 4) % 5) + 1),
  ]);

  // 2. Elemental Memory state
  const seqLength = difficulty === 'hard' ? 5 : difficulty === 'easy' ? 3 : 4;
  const targetSequence = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < seqLength; i++) {
      arr.push((seed + i * 7 + (i * i)) % 4);
    }
    return arr;
  }, [seed, seqLength]);
  const [showingSeq, setShowingSeq] = useState(true);
  const [activeLitIdx, setActiveLitIdx] = useState<number | null>(null);
  const [playerSeq, setPlayerSeq] = useState<number[]>([]);

  useEffect(() => {
    if (puzzleType !== 'elemental_memory' || !showingSeq) return;
    let cancelled = false;
    const playSeq = async () => {
      setPlayerSeq([]);
      for (let i = 0; i < targetSequence.length; i++) {
        if (cancelled) return;
        await new Promise((r) => setTimeout(r, 420));
        if (cancelled) return;
        setActiveLitIdx(targetSequence[i]);
        soundEngine.playPuzzleStep();
        await new Promise((r) => setTimeout(r, 460));
        if (cancelled) return;
        setActiveLitIdx(null);
      }
      if (!cancelled) setShowingSeq(false);
    };
    playSeq();
    return () => {
      cancelled = true;
    };
  }, [puzzleType, showingSeq, targetSequence]);

  // 3. Sacred Switch Matrix (3x3 Lights-Out style generated from a solvable toggle sequence)
  const [grid, setGrid] = useState<boolean[]>(() => {
    const g = Array(9).fill(true);
    const toggleAt = (arr: boolean[], idx: number) => {
      const r = Math.floor(idx / 3);
      const c = idx % 3;
      const coords = [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
      for (const [nr, nc] of coords) {
        if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
          arr[nr * 3 + nc] = !arr[nr * 3 + nc];
        }
      }
    };
    const steps = difficulty === 'easy' ? 2 : 3;
    for (let s = 0; s < steps; s++) {
      toggleAt(g, (seed + s * 4) % 9);
    }
    if (g.every(Boolean)) toggleAt(g, 4);
    return g;
  });

  // 4. Rune Cipher (Deduce 4th number in mathematical sequence)
  const cipherData = useMemo(() => {
    const start = (seed % 7) + 2;
    const step = ((seed >> 3) % 5) + 3;
    const mult = difficulty === 'hard' ? 2 : 1;
    const seq =
      mult === 2
        ? [start, start * 2 + 1, (start * 2 + 1) * 2 + 1]
        : [start, start + step, start + step * 2];
    const answer = mult === 2 ? seq[2] * 2 + 1 : start + step * 3;
    const options = [answer, answer + 2, Math.max(1, answer - 3), answer + 5].sort(
      (a, b) => ((a * 13 + seed) % 19) - ((b * 13 + seed) % 19)
    );
    return { seq, answer, options };
  }, [seed, difficulty]);

  const completePuzzle = () => {
    setSolvedBanner(true);
    setFeedback(t(lang, 'puzzleSuccess'));
    soundEngine.playPuzzleSuccess();
    setTimeout(() => {
      onSolved();
    }, 650);
  };

  const rotateDial = (idx: number) => {
    if (solvedBanner) return;
    soundEngine.playPuzzleStep();
    const next = [...dials];
    next[idx] = (next[idx] + 1) % 8;
    setDials(next);
    if (next.every((v) => v === 0)) {
      completePuzzle();
    }
  };

  const handleMemoryTap = (colorIdx: number) => {
    if (showingSeq || solvedBanner) return;
    soundEngine.playPuzzleStep();
    const nextSeq = [...playerSeq, colorIdx];
    const stepPos = nextSeq.length - 1;
    if (targetSequence[stepPos] !== colorIdx) {
      soundEngine.playPuzzleFail();
      setFeedback(t(lang, 'puzzleWrong'));
      setPlayerSeq([]);
      setTimeout(() => {
        setFeedback(null);
        setShowingSeq(true);
      }, 650);
      return;
    }
    setPlayerSeq(nextSeq);
    if (nextSeq.length === targetSequence.length) {
      completePuzzle();
    }
  };

  const handleMatrixTap = (idx: number) => {
    if (solvedBanner) return;
    soundEngine.playPuzzleStep();
    const next = [...grid];
    const r = Math.floor(idx / 3);
    const c = idx % 3;
    const coords = [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
    for (const [nr, nc] of coords) {
      if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
        next[nr * 3 + nc] = !next[nr * 3 + nc];
      }
    }
    setGrid(next);
    if (next.every(Boolean)) {
      completePuzzle();
    }
  };

  const handleCipherPick = (val: number) => {
    if (solvedBanner) return;
    if (val === cipherData.answer) {
      completePuzzle();
    } else {
      soundEngine.playPuzzleFail();
      setFeedback(t(lang, 'puzzleWrong'));
    }
  };

  const handleHint = () => {
    if (solvedBanner) return;
    if (!onSpendHint()) {
      setFeedback(t(lang, 'needMoreCurrency'));
      return;
    }
    soundEngine.playPickupCoin();
    if (puzzleType === 'arcane_dial') {
      const next = [...dials];
      const targetIdx = next.findIndex((d) => d !== 0);
      if (targetIdx >= 0) next[targetIdx] = 0;
      setDials(next);
      if (next.every((v) => v === 0)) completePuzzle();
    } else if (puzzleType === 'elemental_memory') {
      setShowingSeq(true);
    } else if (puzzleType === 'sacred_matrix') {
      completePuzzle();
    } else if (puzzleType === 'rune_cipher') {
      handleCipherPick(cipherData.answer);
    }
  };

  const titleKey =
    puzzleType === 'arcane_dial'
      ? 'puzzleTitleArcane'
      : puzzleType === 'elemental_memory'
        ? 'puzzleTitleMemory'
        : puzzleType === 'sacred_matrix'
          ? 'puzzleTitleMatrix'
          : 'puzzleTitleCipher';

  const descKey =
    puzzleType === 'arcane_dial'
      ? 'puzzleDescArcane'
      : puzzleType === 'elemental_memory'
        ? 'puzzleDescMemory'
        : puzzleType === 'sacred_matrix'
          ? 'puzzleDescMatrix'
          : 'puzzleDescCipher';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-[#101828] p-5 shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-amber-300">{t(lang, titleKey)}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">{t(lang, descKey)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-800/80 text-slate-300 hover:text-white"
            aria-label="Close Puzzle"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Puzzle Interactive Area */}
        <div className="my-4 rounded-xl border border-white/10 bg-slate-950/70 p-4">
          {puzzleType === 'arcane_dial' && (
            <div className="flex flex-col items-center gap-4">
              <div className="relative flex h-48 w-48 items-center justify-center">
                {/* North Marker */}
                <div className="absolute -top-2 h-4 w-1.5 rounded-full bg-amber-400" />
                {dials.map((step, i) => {
                  const sizePx = 176 - i * 44;
                  const aligned = step === 0;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => rotateDial(i)}
                      style={{
                        width: sizePx,
                        height: sizePx,
                        transform: `rotate(${step * 45}deg)`,
                      }}
                      className={`absolute flex items-start justify-center rounded-full border-4 transition-transform duration-200 ${
                        aligned
                          ? 'border-emerald-400 bg-emerald-950/30'
                          : 'border-amber-400/70 bg-slate-900/40'
                      }`}
                    >
                      <span className={`mt-1 h-4 w-2 rounded-full ${aligned ? 'bg-emerald-300' : 'bg-amber-300'}`} />
                    </button>
                  );
                })}
                <div className="pointer-events-none h-7 w-7 rounded-full border border-cyan-300 bg-cyan-500/40" />
              </div>

              <div className="flex w-full justify-center gap-2">
                {dials.map((step, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => rotateDial(i)}
                    className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                      step === 0
                        ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                        : 'border-amber-400/40 bg-slate-800 text-amber-200'
                    }`}
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>{t(lang, 'puzzleRing')} {i + 1}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {puzzleType === 'elemental_memory' && (
            <div className="flex flex-col items-center gap-4">
              <div className="text-xs font-semibold text-cyan-300">
                {showingSeq ? t(lang, 'puzzleWatch') : `${t(lang, 'puzzleRepeat')} (${playerSeq.length}/${targetSequence.length})`}
              </div>
              <div className="grid grid-cols-2 gap-3 w-full max-w-[260px]">
                {ELEMENT_COLORS.map((el) => {
                  const lit = activeLitIdx === el.id;
                  return (
                    <button
                      key={el.id}
                      type="button"
                      disabled={showingSeq}
                      onClick={() => handleMemoryTap(el.id)}
                      className={`min-h-[68px] rounded-xl border-2 font-semibold text-white transition-all active:scale-95 ${el.bg} ${el.border} ${
                        lit ? 'scale-105 brightness-150 shadow-lg shadow-white/30' : 'opacity-75 hover:opacity-100'
                      }`}
                    >
                      {lang === 'hi' ? el.nameHi : el.nameEn}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {puzzleType === 'sacred_matrix' && (
            <div className="mx-auto grid max-w-[240px] grid-cols-3 gap-2.5">
              {grid.map((lit, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleMatrixTap(idx)}
                  className={`flex h-16 items-center justify-center rounded-xl border-2 text-lg font-bold transition-all active:scale-95 ${
                    lit
                      ? 'border-amber-300 bg-amber-500/80 text-slate-950 shadow-md shadow-amber-500/30'
                      : 'border-slate-700 bg-slate-900 text-slate-500'
                  }`}
                >
                  {lit ? '✦' : '◇'}
                </button>
              ))}
            </div>
          )}

          {puzzleType === 'rune_cipher' && (
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center justify-center gap-3">
                {cipherData.seq.map((n, idx) => (
                  <div
                    key={idx}
                    className="font-mono-tabular flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/40 bg-slate-900 text-lg font-bold text-amber-200"
                  >
                    {n}
                  </div>
                ))}
                <div className="font-mono-tabular flex h-12 w-12 items-center justify-center rounded-xl border-2 border-dashed border-cyan-400 bg-cyan-950/30 text-lg font-bold text-cyan-300">
                  ?
                </div>
              </div>
              <div className="grid w-full max-w-[260px] grid-cols-2 gap-2.5">
                {cipherData.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleCipherPick(opt)}
                    className="font-mono-tabular min-h-[48px] rounded-xl border border-white/15 bg-slate-800 text-base font-bold text-white hover:border-amber-400 hover:bg-slate-700 active:scale-95"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {feedback && (
          <div
            className={`mb-3 flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
              solvedBanner ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
            }`}
          >
            {solvedBanner && <ShieldCheck className="h-4 w-4" />}
            <span>{feedback}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleHint}
            disabled={coins < 25 || solvedBanner}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 disabled:opacity-45"
          >
            <Lightbulb className="h-4 w-4" />
            <span>{t(lang, 'puzzleHint')}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-white/15 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200"
          >
            {t(lang, 'back')}
          </button>
        </div>
      </div>
    </div>
  );
};
