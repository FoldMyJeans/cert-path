import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { DRILL_SIZE, drillCases, drillPaper } from './mock';

// Practise this decision: a done level's idea, asked again as its own exam length cases, two at a time.

const levels = course.units.flatMap(u => u.levels);

describe('practise this decision', () => {
  it('serves only the level\'s own exam style cases', () => {
    for (const l of levels) {
      const cases = drillCases(course, l.id);
      expect(cases.every(c => c.level.id === l.id && c.variant.exam)).toBe(true);
      expect(cases.length).toBe(l.idea.incidents.filter(v => v.exam).length);
    }
  });

  it('asks two at a time, and each round starts where the last one stopped', () => {
    const l = levels.find(l => drillCases(course, l.id).length >= 3)!;
    const cases = drillCases(course, l.id);
    const a = drillPaper(cases, 0), b = drillPaper(cases, 1);
    expect(a).toHaveLength(DRILL_SIZE);
    expect(b).toHaveLength(DRILL_SIZE);
    expect(b[0].variant.id).toBe(cases[DRILL_SIZE % cases.length].variant.id);
    expect(new Set(a.map(m => m.variant.id)).size).toBe(DRILL_SIZE);
  });

  it('serves nothing when an idea has fewer than two cases, so the screen offers the section check', () => {
    expect(drillPaper([], 0)).toEqual([]);
    const one = levels.map(l => drillCases(course, l.id)).find(c => c.length >= 1)!.slice(0, 1);
    expect(drillPaper(one, 0)).toEqual([]);
    expect(drillCases(course, 'no-such-level')).toEqual([]);
  });

  it('most levels have enough cases to replay', () => {
    const ok = levels.filter(l => drillCases(course, l.id).length >= DRILL_SIZE).length;
    expect(ok / levels.length).toBeGreaterThan(0.5);
  });
});
