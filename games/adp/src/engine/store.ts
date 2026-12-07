import type { GameState } from './game';
import { fresh } from './game';

// The Associate Data Practitioner game keeps its own save. The Professional Data Engineer game,
// on the same origin, uses tycho.v1: the two never read each other's progress.
export const KEY = 'tycho.adp.v1';

/** Progress lives on this computer only. A bad or old save starts fresh instead of crashing. */
export function load(): GameState {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (!raw) return fresh();
    const s = JSON.parse(raw) as GameState;
    if (s.version !== 1) return fresh();
    return { ...fresh(), ...s };
  } catch {
    return fresh();
  }
}

export function save(s: GameState): void {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(s));
  } catch {
    // Storage full or blocked (private mode). Play continues; progress is not kept.
  }
}

export function wipe(): void {
  try { globalThis.localStorage?.removeItem(KEY); } catch { /* nothing to do */ }
}
