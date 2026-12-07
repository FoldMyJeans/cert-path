// Optional cloud save (docs/cloud-save.md at the repo root). This browser's save stays the real one;
// a signed in player's copy follows it, and the hub reads the stats below.
import { createCloudSave } from '../../../../shared/cloud/cloud';
import { course } from '../content/course';
import { levelsOf } from './course';
import type { GameState } from './game';
import { fresh, fromSave, streak } from './game';

const levelsTotal = levelsOf(course).length;
/** A unit's launch counts once every check it scores has passed. */
const launchesDone = (s: GameState) =>
  course.units.filter(u => (s.launches?.[u.id]?.bestPassed ?? 0) >= Object.keys(u.launch.checks).length).length;

/** The hub's standard keys, plus a few of the game's own. */
export function statsFor(s: GameState, now = new Date()): Record<string, number> {
  return {
    levelsDone: s.levelsDone?.length ?? 0,
    levelsTotal,
    launchesDone: launchesDone(s),
    launchesTotal: course.units.length,
    // One idea per level: learned once its level is done or it is in memory. It only ever grows.
    ideasLearned: Math.max(s.memories?.length ?? 0, s.levelsDone?.length ?? 0),
    streakDays: streak({ days: s.days ?? [], freezes: s.freezes ?? 0 }, now).count,
    daysPlayed: s.days?.length ?? 0,
    launchesAtPar: course.units.filter(u => s.launches?.[u.id]?.par).length,
    reviews: (s.memories ?? []).reduce((n, m) => n + (m.card?.reps ?? 0), 0),
    hearingHeld: s.hearing?.held ?? 0,
  };
}

/**
 * Higher is further along, and only real progress raises it: levels, launch checks passed, reviews, days played.
 * Built from stored facts only, so a content change (a launch gaining a check) can never lower it.
 */
export function progressScore(s: GameState): number {
  const st = statsFor(s);
  const checksPassed = Object.values(s.launches ?? {}).reduce((n, r) => n + (r?.bestPassed ?? 0), 0);
  return st.levelsDone * 100 + checksPassed * 100 + st.reviews + st.daysPlayed;
}

let applyTo: ((s: GameState) => void) | null = null;
/** The running game registers here, so a cloud copy that wins at sign in loads straight into it. */
export function onCloudApply(f: (s: GameState) => void) { applyTo = f; }

export const cloud = createCloudSave({
  game: 'adp',
  storageKey: 'tycho.adp.v1',
  score: s => progressScore(fromSave(s)),
  // null: another account signed in with no ADP save yet, so this browser's progress is not carried into it.
  apply: s => applyTo?.(s === null ? fresh() : fromSave(s)),
  stats: s => statsFor(fromSave(s)),
});
