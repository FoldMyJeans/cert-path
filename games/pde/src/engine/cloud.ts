// Optional cloud save (docs/cloud-save.md at the repo root). This browser's save stays the real one;
// a signed in player's copy follows it, and the hub reads the stats below.
import { createCloudSave } from '../../../../shared/cloud/cloud';
import { course } from '../content/course';
import type { GameState } from './game';
import { fresh, fromSave, streak } from './game';

// Unit launches only: change orders are kept under 'unit:order' keys.
const units = (s: GameState) => Object.entries(s.launches ?? {}).filter(([k]) => !k.includes(':')).map(([, r]) => r);
const passed = (s: GameState) => units(s).filter(r => r.bestPassed === 4).length;
const levelsTotal = course.units.reduce((n, u) => n + u.levels.length, 0);

/** The hub's standard keys, plus a few of the game's own. */
export function statsFor(s: GameState, now = new Date()): Record<string, number> {
  return {
    levelsDone: s.levelsDone?.length ?? 0,
    levelsTotal,
    launchesDone: passed(s),
    launchesTotal: course.units.length,
    // One idea per level: learned once its level is done or it is in memory. It only ever grows.
    ideasLearned: Math.max(s.memories?.length ?? 0, s.levelsDone?.length ?? 0),
    streakDays: streak({ days: s.days ?? [], freezes: s.freezes ?? 0 }, now).count,
    daysPlayed: s.days?.length ?? 0,
    launchesAtPar: units(s).filter(r => r.par).length,
    reviews: (s.memories ?? []).reduce((n, m) => n + (m.card?.reps ?? 0), 0),
  };
}

/** Higher is further along, and only real progress raises it: levels, passed launches, reviews, days played. */
export function progressScore(s: GameState): number {
  const st = statsFor(s);
  return st.levelsDone * 100 + st.launchesDone * 300 + st.reviews + st.daysPlayed;
}

let applyTo: ((s: GameState) => void) | null = null;
/** The running game registers here, so a cloud copy that wins at sign in loads straight into it. */
export function onCloudApply(f: (s: GameState) => void) { applyTo = f; }

export const cloud = createCloudSave({
  game: 'pde',
  storageKey: 'tycho.v1',
  score: s => progressScore(fromSave(s)),
  // null: another account signed in with no PDE save yet, so this browser's progress is not carried into it.
  apply: s => applyTo?.(s === null ? fresh() : fromSave(s)),
  stats: s => statsFor(fromSave(s)),
});
