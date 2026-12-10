import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { fresh, launch as doLaunch, rec } from './game';
import { space } from './launch';
import { gridPost, launchGrid } from './share';

// The share grid: one row per launch, a square per check, scored on the first launch only.

describe('launch share grid', () => {
  const u = course.units.find(x => x.number === 2)!;
  const par = space(u.launch).parDesign!.p;
  const miss = space(u.launch).all.find(d => !d.all)!.p;
  let s = fresh();
  s = doLaunch(s, u, new Date('2026-01-01'), miss).state;
  s = doLaunch(s, u, new Date('2026-01-01'), par).state;
  const rows = launchGrid(course.units, id => rec(s, id));

  it('has one row per launch, in unit order, with unplayed launches empty', () => {
    expect(rows.map(r => r.unit)).toEqual([...course.units].map(x => x.number).sort((a, b) => a - b));
    expect(rows.filter(r => r.played).map(r => r.unit)).toEqual([2]);
  });

  it('scores the first launch, not the best one', () => {
    const r = rows.find(r => r.unit === 2)!;
    expect(r.par).toBe(false);
    expect(r.passed).toBeLessThan(r.total);
    expect(r.marks.length).toBe(r.total);
  });

  it('says "I designed", "study game" and "fictional", and makes no claim of an exam or its logo', () => {
    const post = gridPost(rows);
    expect(post).toContain('I designed');
    expect(post).toContain('study game');
    expect(post).toContain('fictional');
    expect(post).toContain('not affiliated with Google');
    expect(post).not.toMatch(/certified|certification|badge|logo/i);
    expect(post).toContain('0 of 1 at par');
  });
});
