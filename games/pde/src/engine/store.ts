import type { GameState } from './game';
import { fresh, fromSave } from './game';
import { cloud } from './cloud';

const KEY = 'tycho.v1';
// The game was called cert path before it was Tycho. Its saves still load.
const OLD_KEY = 'certpath.v1';

/** Progress lives in this browser first; a signed in player's cloud copy follows it. A bad or old save starts fresh instead of crashing. */
export function load(): GameState {
  try {
    const raw = globalThis.localStorage?.getItem(KEY) ?? globalThis.localStorage?.getItem(OLD_KEY);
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
  try { globalThis.localStorage?.removeItem(KEY); globalThis.localStorage?.removeItem(OLD_KEY); } catch { /* nothing to do */ }
}
