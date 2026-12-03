import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Gem,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { PuzzleModal } from '../components/PuzzleModal';
import { TouchControls } from '../components/TouchControls';
import { OUTFITS, WORLDS } from '../data/gameData';
import { t } from '../i18n/translations';
import { DograGameEngine } from '../three/GameEngine';
import {
  GameplayHudState,
  MissionConfig,
  MissionResult,
  SaveData,
} from '../types/game';

interface GameplayScreenProps {
  save: SaveData;
  mission: MissionConfig;
  onSpendHint: () => boolean;
  onStatIncrement: (type: 'orbs' | 'relics' | 'chests' | 'pulse' | 'puzzle') => void;
  onMissionComplete: (result: MissionResult) => void;
  onExitToMenu: () => void;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  save,
  mission,
  onSpendHint,
  onStatIncrement,
  onMissionComplete,
  onExitToMenu,
}) => {
  const lang = save.language;
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<DograGameEngine | null>(null);

  const [runKey, setRunKey] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const [puzzleOpen, setPuzzleOpen] = useState<{ kind: 'door' | 'chest'; id: string } | null>(null);
  const [hud, setHud] = useState<GameplayHudState>({
    hearts: save.difficulty === 'easy' ? 5 : save.difficulty === 'hard' ? 3 : 4,
    maxHearts: save.difficulty === 'easy' ? 5 : save.difficulty === 'hard' ? 3 : 4,
    energy: 100,
    maxEnergy: 100,
    pulseCooldown: 0,
    relicsFound: 0,
    relicsTotal: mission.relicsCount,
    orbsCollected: 0,
    orbsTotal: mission.orbsCount,
    chestsOpened: 0,
    chestsTotal: mission.chestsCount,
    coinsEarned: 0,
    diamondsEarned: 0,
    score: 0,
    elapsedSec: 0,
    doorUnlocked: false,
    nearPrompt: null,
    compassBearingDeg: 0,
    nearestDistMeters: 0,
    toastText: null,
  });

  // Stable refs for callbacks so WebGL engine never restarts on React state changes
  const callbacksRef = useRef({
    onStatIncrement,
    onMissionComplete,
    lang,
    mission,
    save,
  });
  callbacksRef.current = { onStatIncrement, onMissionComplete, lang, mission, save };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const world = WORLDS.find((w) => w.id === mission.worldId) || WORLDS[0];
    const outfit = OUTFITS.find((o) => o.id === save.equippedOutfitId) || OUTFITS[0];

    soundEngine.startMusic(world.id);

    const engine = new DograGameEngine(
      container,
      world,
      mission,
      save.difficulty,
      outfit,
      {
        onHudUpdate: (nextHud) => setHud(nextHud),
        onTriggerPuzzle: (kind, id) => setPuzzleOpen({ kind, id }),
        onMissionWin: (stats) => {
          const { mission: m, save: s } = callbacksRef.current;
          const prev = s.levelProgress[m.id];
          let stars = 1;
          if (stats.timeSec <= m.parTimeSec * 1.25 && stats.orbsCollected >= Math.ceil(m.orbsCount * 0.5)) {
            stars = 2;
          }
          if (stats.timeSec <= m.parTimeSec && stats.orbsCollected >= Math.ceil(m.orbsCount * 0.75)) {
            stars = 3;
          }
          callbacksRef.current.onMissionComplete({
            mission: m,
            score: stats.score,
            stars,
            timeSec: stats.timeSec,
            coinsEarned: stats.coinsEarned,
            diamondsEarned: stats.diamondsEarned,
            relicsFound: stats.relicsFound,
            orbsCollected: stats.orbsCollected,
            chestsOpened: stats.chestsOpened,
            isNewBest: !prev || stats.score > prev.bestScore,
          });
        },
        onMissionFail: () => {
          setFailed(true);
        },
        onStatIncrement: (type) => {
          callbacksRef.current.onStatIncrement(type);
        },
      }
    );

    engineRef.current = engine;
    engine.showToast(t(lang, 'hudPulseHint'), 4.0);

    const togglePause = () => {
      setPaused((p) => {
        const next = !p;
        engine.setPaused(next);
        return next;
      });
    };

    const onEsc = (e: KeyboardEvent) => {
      if (e.code === 'Escape') togglePause();
    };
    window.addEventListener('keydown', onEsc);
    window.addEventListener('dogra:android-back', togglePause);

    return () => {
      window.removeEventListener('keydown', onEsc);
      window.removeEventListener('dogra:android-back', togglePause);
      soundEngine.stopMusic();
      engine.dispose();
      engineRef.current = null;
    };
  }, [mission.id, runKey]);

  const handleTogglePause = () => {
    const next = !paused;
    setPaused(next);
    engineRef.current?.setPaused(next);
  };

  const handleRestart = () => {
    setFailed(false);
    setPaused(false);
    setPuzzleOpen(null);
    setRunKey((k) => k + 1);
  };

  const handleInteract = () => {
    if (hud.nearPrompt?.kind === 'door' && hud.nearPrompt.locked) {
      engineRef.current?.showToast(t(lang, 'hudCollectRelicsFirst'), 2.5);
    }
    engineRef.current?.triggerInteract();
  };

  const statusText = hud.doorUnlocked
    ? t(lang, 'hudPortalReady')
    : hud.relicsFound >= hud.relicsTotal
      ? t(lang, 'hudDoorReady')
      : hud.toastText || t(lang, 'hudPulseHint');

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#060a12]">
      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Clean Non-Obstructive Top HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3 sm:p-4">
        {/* Top-Left: Hearts, Energy, Relics & Orbs */}
        <div className="pointer-events-auto flex flex-col gap-1.5 rounded-xl border border-white/15 bg-[#0a101d]/90 px-3 py-2 shadow-lg">
          <div className="flex items-center gap-1">
            {Array.from({ length: hud.maxHearts }).map((_, idx) => (
              <Heart
                key={idx}
                className={`h-4 w-4 ${
                  idx < hud.hearts ? 'fill-rose-500 text-rose-400' : 'text-slate-600'
                }`}
              />
            ))}
          </div>
          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-cyan-400 transition-all duration-150"
              style={{ width: `${(hud.energy / hud.maxEnergy) * 100}%` }}
            />
          </div>
          <div className="font-mono-tabular flex items-center gap-3 text-[11px] font-bold">
            <span className="flex items-center gap-1 text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              {hud.relicsFound}/{hud.relicsTotal}
            </span>
            <span className="flex items-center gap-1 text-cyan-300">
              <Zap className="h-3.5 w-3.5" />
              {hud.orbsCollected}/{hud.orbsTotal}
            </span>
            <span className="flex items-center gap-1 text-emerald-300">
              <Gem className="h-3.5 w-3.5" />
              +{hud.diamondsEarned}
            </span>
          </div>
        </div>

        {/* Top-Center: Objective Compass Bearing */}
        <div className="hidden sm:flex flex-col items-center rounded-xl border border-white/15 bg-[#0a101d]/90 px-4 py-2 text-center shadow-lg">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Compass
              className="h-4 w-4 text-cyan-300 transition-transform duration-150"
              style={{ transform: `rotate(${hud.compassBearingDeg}deg)` }}
            />
            <span className="font-mono-tabular">{hud.nearestDistMeters}m</span>
            <span aria-hidden="true">·</span>
            <span>{hud.doorUnlocked ? t(lang, 'hudDoorOpen') : t(lang, 'hudDoorLocked')}</span>
          </div>
          <div className="mt-0.5 max-w-xs truncate text-[11px] text-slate-300">{statusText}</div>
        </div>

        {/* Top-Right: Score, Timer, Pause */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="rounded-xl border border-white/15 bg-[#0a101d]/90 px-3 py-2 text-right shadow-lg">
            <div className="font-mono-tabular text-xs font-bold text-amber-300 sm:text-sm">
              {hud.score.toLocaleString()}
            </div>
            <div className="font-mono-tabular text-[11px] text-slate-400">
              {Math.floor(hud.elapsedSec / 60)}:
              {String(hud.elapsedSec % 60).padStart(2, '0')}
            </div>
          </div>

          <button
            type="button"
            onClick={handleTogglePause}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#0a101d]/90 text-white shadow-lg hover:border-amber-400"
            aria-label={t(lang, 'pause')}
          >
            <Pause className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Compact Guidance Line */}
      <div className="pointer-events-none fixed inset-x-0 top-24 z-20 flex justify-center px-4 sm:hidden">
        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0a101d]/85 px-3 py-1 text-[11px] font-medium text-slate-200">
          <Compass
            className="h-3.5 w-3.5 shrink-0 text-cyan-300"
            style={{ transform: `rotate(${hud.compassBearingDeg}deg)` }}
          />
          <span className="font-mono-tabular text-amber-300">{hud.nearestDistMeters}m</span>
          <span className="truncate max-w-[200px]">{statusText}</span>
        </div>
      </div>

      {/* Touch Controls (Android / Mobile + Mouse Clickable) */}
      <TouchControls
        lang={lang}
        hud={hud}
        onJoystickMove={(x, y) => engineRef.current?.setJoystick(x, y)}
        onPulse={() => engineRef.current?.triggerPulse()}
        onJump={() => engineRef.current?.triggerJump()}
        onInteract={handleInteract}
      />

      {/* Interactive Smart Puzzle Modal */}
      {puzzleOpen && (
        <PuzzleModal
          lang={lang}
          puzzleType={mission.puzzleType}
          difficulty={save.difficulty}
          seed={mission.seed}
          coins={save.coins}
          onSpendHint={onSpendHint}
          onSolved={() => {
            onStatIncrement('puzzle');
            setPuzzleOpen(null);
            engineRef.current?.unlockSecretDoor();
          }}
          onClose={() => {
            setPuzzleOpen(null);
            engineRef.current?.setPaused(false);
          }}
        />
      )}

      {/* Pause Overlay */}
      {paused && !puzzleOpen && !failed && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-amber-400/30 bg-[#101828] p-6 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-amber-300">
              {t(lang, 'pause')}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              #{mission.globalNumber} · {lang === 'hi' ? mission.titleHi : mission.titleEn}
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleTogglePause}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950"
              >
                <Play className="h-4 w-4 fill-slate-950" />
                <span>{t(lang, 'resume')}</span>
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-800 px-5 py-3 text-sm font-semibold text-white"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t(lang, 'restartMission')}</span>
              </button>
              <button
                type="button"
                onClick={onExitToMenu}
                className="min-h-[48px] rounded-xl border border-white/10 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-300"
              >
                {t(lang, 'exitToMenu')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mission Failed Overlay */}
      {failed && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-rose-500/40 bg-[#161221] p-6 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-rose-400">
              {t(lang, 'missionFailed')}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {t(lang, 'missionFailedDesc')}
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t(lang, 'tryAgain')}</span>
              </button>
              <button
                type="button"
                onClick={onExitToMenu}
                className="min-h-[48px] rounded-xl border border-white/15 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-200"
              >
                {t(lang, 'exitToMenu')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
