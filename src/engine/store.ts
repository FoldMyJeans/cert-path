import type { GameState } from './game';
import { fresh } from './game';

const KEY = 'certpath.v1';

/** Progress lives on this computer only. A bad or old save starts fresh instead of crashing. */
export function load(): GameState {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (!raw) return fresh();
    const s = JSON.parse(raw) as GameState & { launch?: GameState['launches'][string] };
    if (s.version !== 1) return fresh();
    // Saves from before units: one launch record, which was Ingest's.
    if (s.launch && !s.launches) { s.launches = { ingest: s.launch }; delete s.launch; }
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
