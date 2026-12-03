export interface DograAndroidNativeBridge {
  vibrate?: (durationMs: number) => void;
  onGameReady?: () => void;
  setKeepScreenOn?: (enabled: boolean) => void;
  getPlatformInfo?: () => string;
}

declare global {
  interface Window {
    DograAndroid?: DograAndroidNativeBridge;
  }
}

export function isAndroidApp(): boolean {
  return typeof window !== 'undefined' && Boolean(window.DograAndroid);
}

export function triggerHaptic(durationMs = 25): void {
  try {
    if (window.DograAndroid?.vibrate) {
      window.DograAndroid.vibrate(durationMs);
    } else if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Ignore vibration errors
  }
}

export function notifyAndroidGameReady(): void {
  try {
    window.DograAndroid?.onGameReady?.();
  } catch {
    // Ignore
  }
}

export function setAndroidKeepScreenOn(enabled: boolean): void {
  try {
    window.DograAndroid?.setKeepScreenOn?.(enabled);
  } catch {
    // Ignore
  }
}
