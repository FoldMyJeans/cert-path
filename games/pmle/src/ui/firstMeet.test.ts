import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { newLooks, rawReportFirst } from './firstMeet';
import { outChoices } from './Look';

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
  it('the "what comes out" tap holds the right answer once, among different ones', () => {
    const all = levels.flatMap(l => l.idea.attempt.look ?? []);
    for (const k of all) {
      const c = outChoices(k, all);
      expect(c.filter(x => x === k.gets.text)).toHaveLength(1);
      expect(new Set(c).size).toBe(c.length);
      expect(c.length).toBeGreaterThanOrEqual(2);
    }
  });
  it('units 1 and 2 tell incidents plainly first; later units lead with the report', () => {
    const [u1, , u3] = course.units;
    expect(rawReportFirst(u1.levels[1].idea.incidents[0].id)).toBe(false);
    expect(rawReportFirst(u3.levels[0].idea.incidents[0].id)).toBe(true);
  });
});
