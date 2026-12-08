import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import type { IncidentVariant } from './types';

// Exam length cases: read like the real exam (a company, what exists, two or three constraints), with three or
// four believable options, and no length cue. Short game items keep their own gates elsewhere.
const words = (s: string) => s.replace(/\[\[\w+\]\]/g, 'x').split(/\s+/).filter(Boolean).length;
const cases = course.units.flatMap(u => u.levels.flatMap(l => l.idea.incidents.filter(v => v.exam).map(v => ({ unit: u.id, level: l.id, v }))));
const label = (v: IncidentVariant, id: string) => v.options.find(o => o.id === id)!.label;
const rank = (v: IncidentVariant) => [...v.options].sort((a, b) => b.label.length - a.label.length).findIndex(o => o.id === v.correct);

describe('exam length cases', () => {
  // Off until the first exam cases land (the writers were paused on 2026-12-08); then every idea needs two.
  it.skipIf(!cases.length)('every idea has two or more', () => {
    const thin = course.units.flatMap(u => u.levels.filter(l => l.idea.incidents.filter(v => v.exam).length < 2).map(l => l.id));
    expect(thin).toEqual([]);
  });
  it('are 60 to 120 words with a neutral ask, and have three or four options', () => {
    for (const { v } of cases) {
      const n = words(v.report);
      expect(n >= 60 && n <= 120, `${v.id}: ${n} words`).toBe(true);
      expect(words(v.ask), v.id).toBeLessThanOrEqual(12);
      expect([3, 4], v.id).toContain(v.options.length);
      expect(v.options.some(o => o.id === v.correct), v.id).toBe(true);
    }
  });
  it('use no dashes', () => {
    for (const { v } of cases) for (const t of [v.report, v.ask, v.why, ...v.options.flatMap(o => [o.label, o.consequence])])
      expect(/[\u2013\u2014]/.test(t), `${v.id}: ${t}`).toBe(false);
  });
  it('have four options where an honest fourth exists: three in four or more', () => {
    if (!cases.length) return;
    expect(cases.filter(c => c.v.options.length === 4).length / cases.length).toBeGreaterThanOrEqual(0.75);
  });
  it('the right label is the strictly longest in a third of cases or fewer', () => {
    if (!cases.length) return;
    const longest = cases.filter(({ v }) => v.options.every(o => o.id === v.correct || o.label.length < label(v, v.correct).length));
    expect(longest.length / cases.length, longest.map(c => c.v.id).join(' ')).toBeLessThanOrEqual(0.34);
  });
  it('no length rank holds the right answer in more than 35 percent of four option cases', () => {
    const four = cases.filter(c => c.v.options.length === 4);
    if (four.length < 8) return;
    for (const k of [0, 1, 2, 3]) expect(four.filter(c => rank(c.v) === k).length / four.length, `rank ${k}`).toBeLessThanOrEqual(0.35);
  });
  it('vary the answer within an idea: its exam cases do not share one right label', () => {
    for (const u of course.units) for (const l of u.levels) {
      const ex = l.idea.incidents.filter(v => v.exam);
      const rights = new Set(ex.map(v => label(v, v.correct)));
      if (ex.length > 1) expect(rights.size, l.id).toBeGreaterThan(1);
    }
  });
});
