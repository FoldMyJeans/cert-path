import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { levelsOf } from './course';
import { fresh, fromSave } from './game';
import { progressScore, statsFor } from './cloud';

describe('cloud save stats', () => {
  it('reports the hub keys for a new player', () => {
    const st = statsFor(fresh(), new Date('2026-12-07T10:00:00'));
    expect(st).toMatchObject({ levelsDone: 0, levelsTotal: levelsOf(course).length, launchesDone: 0, launchesTotal: course.units.length, ideasLearned: 0, streakDays: 0 });
    expect(Object.keys(st).length).toBeLessThanOrEqual(20);
    expect(Object.values(st).every(Number.isFinite)).toBe(true);
  });
  it('counts a launch only when every check passed, and the score grows with it', () => {
    const u = course.units[0];
    const all = Object.keys(u.launch.checks).length;
    const s = fresh();
    const part = { ...s, launches: { [u.id]: { first: null, firstPassed: 0, firstBill: null, last: null, best: null, bestPassed: all - 1, tries: 1, par: false } } };
    const done = { ...s, launches: { [u.id]: { ...part.launches[u.id], bestPassed: all } } };
    expect(statsFor(part).launchesDone).toBe(0);
    expect(statsFor(done).launchesDone).toBe(1);
    expect(progressScore(done)).toBeGreaterThan(progressScore(part));
  });
  it('counts an idea learned once its level is done, even before it is in memory', () => {
    expect(statsFor({ ...fresh(), levelsDone: ['intake-1', 'intake-2'] }).ideasLearned).toBe(2);
  });
  it('reads a bad or foreign save as a fresh one', () => {
    expect(fromSave(null)).toEqual(fresh());
    expect(fromSave({ version: 2 })).toEqual(fresh());
    expect(fromSave({ version: 1, levelsDone: ['x'] }).levelsDone).toEqual(['x']);
  });
});
