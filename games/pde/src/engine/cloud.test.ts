import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { fresh, finishLevel, fromSave } from './game';
import { progressScore, statsFor } from './cloud';

describe('cloud stats', () => {
  it('reports the hub keys, and the score only grows with progress', () => {
    const s0 = fresh();
    const st0 = statsFor(s0);
    expect(st0.levelsTotal).toBe(course.units.reduce((n, u) => n + u.levels.length, 0));
    expect(st0.launchesTotal).toBe(course.units.length);
    expect([st0.levelsDone, st0.launchesDone, st0.ideasLearned]).toEqual([0, 0, 0]);
    const lv = course.units[0].levels[0];
    const s1 = finishLevel(s0, new Date(2026, 11, 7), lv.id, lv.idea.id, true, 2, 4, 5);
    const st1 = statsFor(s1, new Date(2026, 11, 7));
    expect(st1.levelsDone).toBe(1);
    expect(st1.ideasLearned).toBe(1);
    expect(st1.streakDays).toBe(1);
    expect(progressScore(s1)).toBeGreaterThan(progressScore(s0));
  });

  it('counts unit launches only, not change orders', () => {
    const s = fromSave({ ...fresh(), launches: { ingest: { bestPassed: 4, par: true }, 'ingest:rush': { bestPassed: 4, par: true } } });
    expect(statsFor(s).launchesDone).toBe(1);
    expect(statsFor(s).launchesAtPar).toBe(1);
  });

  it('reads anything unreadable as a fresh save', () => {
    expect(fromSave(null).levelsDone).toEqual([]);
    expect(fromSave({ version: 2 }).levelsDone).toEqual([]);
  });
});
