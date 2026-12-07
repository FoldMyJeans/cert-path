import type { Course } from './types';
import type { GameState } from './game';
import { streak } from './game';

// What the cloud save and the player hub read from a save. Pure, so tests pin them.

/** Progress that only grows with real play: levels, cleared launches and incident reviews. Decides which copy wins at sign in. */
export function progressScore(s: GameState): number {
  const cleared = Object.values(s.launches ?? {}).filter(r => r?.cleared).length;
  const reviews = s.memories.reduce((n, m) => n + (m.card?.reps ?? 0), 0);
  return s.levelsDone.length * 100 + cleared * 100 + reviews + (s.onboarded ? 1 : 0);
}

/** The standard stats the hub draws cards and growth lines from, plus the exam date as YYYYMMDD. */
export function progressStats(s: GameState, course: Course, now: Date): Record<string, number> {
  const unitIds = new Set(course.units.map(u => u.id));
  const launchesDone = Object.entries(s.launches ?? {}).filter(([k, r]) => unitIds.has(k) && r?.cleared).length;
  const out: Record<string, number> = {
    levelsDone: s.levelsDone.length,
    levelsTotal: course.units.reduce((n, u) => n + u.levels.length, 0),
    launchesDone,
    launchesTotal: course.units.length,
    ideasLearned: s.memories.length,
    streakDays: streak(s, now).count,
  };
  if (s.examDay && /^\d{4}-\d{2}-\d{2}$/.test(s.examDay)) out.examDate = Number(s.examDay.replace(/-/g, ''));
  return out;
}
