import type { GameState } from './game';
import { fresh, fromSave } from './game';
import { cloud } from './cloud';

// The Associate Data Practitioner game keeps its own save. The Professional Data Engineer game,
// on the same origin, uses tycho.v1: the two never read each other's progress.
export const KEY = 'tycho.adp.v1';

/** Progress lives in this browser first; a signed in player's cloud copy follows it. A bad or old save starts fresh instead of crashing. */
export function load(): GameState {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    return raw ? fromSave(JSON.parse(raw)) : fresh();
  } catch {
    return fresh();
  }
}

/** reset: the player chose Start over, so the cloud copy may go down with it. */
export function save(s: GameState, reset = false): void {
  const json = JSON.stringify(s);
  try {
    globalThis.localStorage?.setItem(KEY, json);
  } catch {
    // Storage full or blocked (private mode). Play continues; progress is not kept.
  }
  if (reset) cloud.replaceCloud(json);
  else cloud.queueSave(json);
}

export function wipe(): void {
  try { globalThis.localStorage?.removeItem(KEY); } catch { /* nothing to do */ }
}
