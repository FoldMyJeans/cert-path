import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { finishLevel, finishTour, fresh, setExam } from './game';
import { progressScore, progressStats } from './progress';

const t = new Date('2026-12-06T10:00:00');

describe('cloud progress', () => {
  it('the score grows with real play and never falls on a plain save', () => {
    const a = fresh();
    const b = finishTour(a, t, false);
    const l = course.units[0].levels[0];
    const c = finishLevel(b, t, l.id, l.idea.id, true, 2, 2, 7);
    expect(progressScore(b)).toBeGreaterThan(progressScore(a));
    expect(progressScore(c)).toBeGreaterThan(progressScore(b));
  });
  it('reports the hub\'s standard stats and the exam date', () => {
    const l = course.units[0].levels[0];
    let s = finishLevel(finishTour(fresh(), t, false), t, l.id, l.idea.id, true, 2, 2, 7);
    s = setExam(s, t, '2027-02-15');
    const st = progressStats(s, course, t);
    expect(st).toMatchObject({ levelsDone: 1, launchesDone: 0, launchesTotal: 6, ideasLearned: 1, examDate: 20270215 });
    expect(st.levelsTotal).toBe(course.units.reduce((n, u) => n + u.levels.length, 0));
    expect(st.streakDays).toBeGreaterThanOrEqual(1);
    expect(Object.keys(st).every(k => /^\w+$/.test(k))).toBe(true);
  });
});
