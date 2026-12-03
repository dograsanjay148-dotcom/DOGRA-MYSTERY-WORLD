import { WorldId } from '../types/game';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private musicInterval: number | null = null;
  private currentWorld: WorldId | null = null;
  private stepIdx = 0;

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSettings(sfx: boolean, music: boolean) {
    this.sfxEnabled = sfx;
    this.musicEnabled = music;
    if (!music) {
      this.stopMusic();
    } else if (this.currentWorld) {
      this.startMusic(this.currentWorld);
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    slideToFreq?: number,
    delay = 0
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(680, 0.06, 'triangle', 0.08, 860);
  }

  public playPickupOrb() {
    this.playTone(587.33, 0.12, 'sine', 0.12, 880);
    this.playTone(880, 0.14, 'triangle', 0.08, 1174.66, 0.05);
  }

  public playPickupCoin() {
    this.playTone(987.77, 0.09, 'sine', 0.12);
    this.playTone(1318.51, 0.18, 'sine', 0.12, undefined, 0.06);
  }

  public playPickupRelic() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => this.playTone(n, 0.22, 'triangle', 0.13, undefined, idx * 0.07));
  }

  public playPulseScan() {
    this.playTone(220, 0.45, 'sine', 0.18, 660);
    this.playTone(440, 0.55, 'triangle', 0.09, 110, 0.05);
  }

  public playJump() {
    this.playTone(210, 0.16, 'sine', 0.11, 440);
  }

  public playDoorUnlock() {
    this.playTone(130.81, 0.45, 'sawtooth', 0.08, 98);
    const chord = [392.0, 493.88, 587.33, 783.99];
    chord.forEach((n, i) => this.playTone(n, 0.45, 'triangle', 0.11, undefined, 0.12 + i * 0.06));
  }

  public playPuzzleStep() {
    this.playTone(520, 0.09, 'triangle', 0.1, 620);
  }

  public playPuzzleSuccess() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => this.playTone(n, 0.28, 'sine', 0.14, undefined, i * 0.08));
  }

  public playPuzzleFail() {
    this.playTone(240, 0.18, 'sawtooth', 0.1, 170);
    this.playTone(170, 0.25, 'sawtooth', 0.1, 120, 0.12);
  }

  public playDamage() {
    this.playTone(160, 0.28, 'sawtooth', 0.15, 75);
    this.playTone(110, 0.3, 'square', 0.08, 60, 0.05);
  }

  public playLevelComplete() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    fanfare.forEach((n, i) => this.playTone(n, 0.35, 'triangle', 0.14, undefined, i * 0.1));
  }

  public startMusic(world: WorldId) {
    this.currentWorld = world;
    if (!this.musicEnabled) return;
    if (this.musicInterval !== null) {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }

    const scales: Record<WorldId, number[]> = {
      emerald_ruins: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
      ember_caverns: [220.0, 233.08, 293.66, 329.63, 349.23, 440.0],
      celestial_sanctum: [293.66, 349.23, 392.0, 440.0, 523.25, 587.33],
      frozen_citadel: [246.94, 293.66, 369.99, 440.0, 493.88, 587.33],
    };

    const scale = scales[world];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1];

    const playAmbientStep = () => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureCtx();
      if (!ctx || ctx.state !== 'running') return;
      const note = scale[pattern[this.stepIdx % pattern.length]];
      this.stepIdx++;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.038, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.5);
    };

    this.musicInterval = window.setInterval(playAmbientStep, 950);
  }

  public stopMusic() {
    if (this.musicInterval !== null) {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const soundEngine = new SoundEngine();
