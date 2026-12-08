import { createCloudSave } from '../../../../shared/cloud/cloud';
import { course } from '../content/course';
import { fresh, type GameState } from '../engine/game';
import { KEY, parseSave } from '../engine/store';
import { progressScore, progressStats } from '../engine/progress';

// The cloud copy of this game's save. localStorage stays the real save; this follows it.
// With shared/cloud/config.ts empty, the status is 'off' and nothing here does anything.

let onApply: ((s: GameState | null) => void) | null = null;
/** The running game registers here, so a cloud copy that wins at sign in replaces its state. */
/** f gets null when the cloud copy cannot be read (a newer version, say): keep playing the local state. */
export function whenCloudApplies(f: (s: GameState | null) => void): () => void {
  onApply = f;
  return () => { if (onApply === f) onApply = null; };
}

const asState = (raw: unknown): GameState | null => parseSave(JSON.stringify(raw));

export const cloud = createCloudSave({
  game: 'pmle',
  storageKey: KEY,
  score: raw => { const s = asState(raw); return s ? progressScore(s) : 0; },
  // null means a different account signed in here with no copy of this game: start fresh.
  apply: raw => { onApply?.(raw === null ? fresh() : asState(raw)); },
  stats: raw => { const s = asState(raw); return s ? progressStats(s, course, new Date()) : {}; },
});
