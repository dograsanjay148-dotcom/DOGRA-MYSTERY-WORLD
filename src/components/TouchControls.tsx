import React, { useRef, useState } from 'react';
import { ArrowUp, KeyRound, Radar } from 'lucide-react';
import { t } from '../i18n/translations';
import { GameplayHudState, Language } from '../types/game';

interface TouchControlsProps {
  lang: Language;
  hud: GameplayHudState;
  onJoystickMove: (x: number, y: number) => void;
  onPulse: () => void;
  onJump: () => void;
  onInteract: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  lang,
  hud,
  onJoystickMove,
  onPulse,
  onJump,
  onInteract,
}) => {
  const padRef = useRef<HTMLDivElement>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const activePointerRef = useRef<number | null>(null);

  const maxRadius = 42;

  const updateStick = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });
    onJoystickMove(dx / maxRadius, dy / maxRadius);
  };

  const resetStick = () => {
    activePointerRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onJoystickMove(0, 0);
  };

  const interactLabel = hud.nearPrompt
    ? hud.nearPrompt.kind === 'chest'
      ? t(lang, 'openChestBtn')
      : t(lang, 'interactBtn')
    : null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between px-4 pb-5 sm:px-8 sm:pb-7">
      {/* Bottom-Left: Virtual Analog Movement Stick */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          activePointerRef.current = e.pointerId;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerRef.current === e.pointerId) {
            updateStick(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          if (activePointerRef.current === e.pointerId) {
            resetStick();
          }
        }}
        onPointerCancel={resetStick}
        className="pointer-events-auto touch-none-canvas relative flex h-32 w-32 items-center justify-center rounded-full border border-white/20 bg-slate-950/65 shadow-lg"
        aria-label="Movement Joystick"
      >
        <div className="h-20 w-20 rounded-full border border-dashed border-amber-400/25" />
        <div
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
          className="absolute flex h-14 w-14 items-center justify-center rounded-full border-2 border-amber-300/80 bg-amber-500/80 shadow-md"
        >
          <div className="h-4 w-4 rounded-full bg-white/80" />
        </div>
      </div>

      {/* Bottom-Right: Tactile Action Buttons */}
      <div className="pointer-events-auto flex items-end gap-3">
        {hud.nearPrompt && interactLabel && (
          <button
            type="button"
            onClick={onInteract}
            className="flex min-h-[56px] min-w-[56px] flex-col items-center justify-center gap-1 rounded-2xl border border-emerald-300/70 bg-emerald-600/90 px-4 py-2 text-xs font-bold text-white shadow-lg active:scale-95 transition-transform"
          >
            <KeyRound className="h-5 w-5" />
            <span className="whitespace-nowrap">{interactLabel}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onPulse}
          disabled={hud.pulseCooldown > 0}
          className="relative flex h-16 w-16 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-full border border-cyan-300/70 bg-cyan-600/85 text-white shadow-lg active:scale-95 disabled:opacity-50 transition-transform"
          aria-label={t(lang, 'pulseBtn')}
        >
          <Radar className="h-6 w-6" />
          <span className="text-[11px] font-semibold whitespace-nowrap">{t(lang, 'pulseBtn')}</span>
          {hud.pulseCooldown > 0 && (
            <div
              className="absolute inset-0 bg-slate-950/65"
              style={{ transform: `translateY(${(1 - hud.pulseCooldown) * 100}%)` }}
            />
          )}
        </button>

        <button
          type="button"
          onClick={onJump}
          className="flex h-16 w-16 flex-col items-center justify-center gap-0.5 rounded-full border border-amber-300/70 bg-amber-500/90 text-slate-950 shadow-lg active:scale-95 transition-transform"
          aria-label={t(lang, 'jumpBtn')}
        >
          <ArrowUp className="h-6 w-6 stroke-[2.5]" />
          <span className="text-[11px] font-bold whitespace-nowrap">{t(lang, 'jumpBtn')}</span>
        </button>
      </div>
    </div>
  );
};
