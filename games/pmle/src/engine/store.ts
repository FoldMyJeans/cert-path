import type { GameState } from './game';
import { fresh } from './game';

/** This game's own save. The other Tycho games keep theirs under other keys on the same site. */
export const KEY = 'tycho.pmle.v1';

/** A save from JSON, through the version check. Null when it is not a usable save. */
export function parseSave(raw: string | null | undefined): GameState | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as GameState;
    if (!s || s.version !== 1 || !Array.isArray(s.levelsDone)) return null;
    return { ...fresh(), ...s };
  } catch {
    return null;
  }
}

/** Progress lives in this browser only. A bad or old save starts fresh instead of crashing. */
export function load(): GameState {
  try {
    return parseSave(globalThis.localStorage?.getItem(KEY)) ?? fresh();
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

/** A save file the player can carry to another computer. Plain JSON with a marker line. */
export function exportSave(s: GameState): string {
  return JSON.stringify({ game: KEY, saved: new Date().toISOString(), state: s }, null, 1);
}

/** Reads a save file. Null when it is not a save from this game. */
export function importSave(text: string): GameState | null {
  try {
    const o = JSON.parse(text) as { game?: string; state?: unknown };
    if (o?.game !== KEY) return null;
    return parseSave(JSON.stringify(o.state));
  } catch {
    return null;
  }
}
