import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { newLooks, rawReportFirst } from './firstMeet';

const levels = course.units.flatMap(u => u.levels);
const key = (l: (typeof levels)[number]) => l.idea.attempt.key ?? l.idea.id;

describe('first meetings', () => {
  it('pictures each tool once, at the first level that shows it', () => {
    const shown = levels.flatMap(l => newLooks(key(l)).map(k => k.name.toLowerCase()));
    expect(new Set(shown).size).toBe(shown.length);
    expect(newLooks(key(levels[0])).length).toBe((levels[0].idea.attempt.look ?? []).length);
  });
  it('a later level never pictures a tool an earlier level showed', () => {
    const met = new Set<string>();
    for (const l of levels) {
      for (const k of newLooks(key(l))) expect(met.has(k.name.toLowerCase()), `${l.id}: ${k.name}`).toBe(false);
      for (const k of l.idea.attempt.look ?? []) met.add(k.name.toLowerCase());
    }
  });
  // Before the pick a new term shows only its name and everyday comparison; the comparison must not word the answer.
  it('a new term named before the pick never words the right option', () => {
    const grams = (t: string) => { const w = t.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean); return new Set(w.slice(0, -3).map((_, i) => w.slice(i, i + 4).join(' '))); };
    for (const l of levels) {
      const a = l.idea.attempt;
      const right = grams(a.options.find(o => o.id === a.correct)!.label);
      for (const k of newLooks(key(l))) for (const g of grams(k.like)) expect(right.has(g), `${l.id}: ${k.name} says "${g}"`).toBe(false);
    }
  });
  it('units 1 and 2 tell incidents plainly first; later units lead with the report', () => {
    const [u1, , u3] = course.units;
    expect(rawReportFirst(u1.levels[1].idea.incidents[0].id)).toBe(false);
    expect(rawReportFirst(u3.levels[0].idea.incidents[0].id)).toBe(true);
  });
});
