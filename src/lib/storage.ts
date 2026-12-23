/** localStorage that may be blocked or full: reading then gives null, and writing says whether it held. */
export function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Practice results: what comes due and when (src/lib/practice.ts). */
export const PRACTICE_KEY = 'speakui_practice';

export function writeStored(key: string, value: string | null): boolean {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** What this browser holds beside the progress itself: practice results, edited code, the theme, half-finished lessons. */
export function clearTraces(): void {
  for (const area of ['localStorage', 'sessionStorage'] as const) {
    try {
      const store = window[area];
      for (const key of Object.keys(store)) {
        if (/^speakui_(practice$|theme$|code_|lesson_)/.test(key)) store.removeItem(key);
      }
    } catch {
      // Blocked, so nothing was kept there.
    }
  }
}
