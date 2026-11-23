// Bridge to the Android app shell (Capacitor). On the web every call here is a
// safe no-op, so the game runs the same in a browser.
//
// CONTRACT (other modules rely on these exports):
//   haptic(kind)           - short vibration; respects save.hapticsOn
//   initNative(handlers)   - wires the hardware back button and app pause/resume
//   exitApp()              - minimizes the app (used by back on the main menu)

export type HapticKind = 'light' | 'medium' | 'heavy' | 'success' | 'error';

export interface NativeHandlers {
  /** Return true if the back press was handled; false means "leave the app". */
  onBack: () => boolean;
  /** The app went to the background (or the tab was hidden). */
  onPause: () => void;
  /** The app came back. */
  onResume: () => void;
}

export function haptic(_kind: HapticKind): void {
  // Implemented by the platform programmer.
}

export function initNative(_h: NativeHandlers): void {
  // Implemented by the platform programmer.
}

export function exitApp(): void {
  // Implemented by the platform programmer.
}
