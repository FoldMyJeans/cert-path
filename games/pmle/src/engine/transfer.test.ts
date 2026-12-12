import { describe, expect, it } from 'vitest';
import { course } from '../content/course';

// Owner note, round 3: the exam check asked the Try it again (same 5 analysts, same answer, minutes later).
// A Done exam check must move the idea to a new situation: another Tycho division than the level's own,
// and none of the Try it's numbers. Unit 1 was the pilot; every unit now holds to it.
const TRANSFER_UNITS = ['lowcode', 'data', 'train', 'serve', 'pipeline', 'monitor'];
const DIVISIONS = ['Market', 'Freight', 'Play', 'Bank', 'Care'];
const nums = (t: string) => new Set(t.match(/\d[\d,.]*/g)?.map(x => x.replace(/[,.]$/, '')) ?? []);
const divs = (t: string) => DIVISIONS.filter(d => new RegExp(`\\bTycho ${d}\\b|\\b${d}\\b`).test(t));

describe('a Done exam check is a new situation, not the Try it again', () => {
  for (const u of course.units.filter(x => TRANSFER_UNITS.includes(x.id))) for (const l of u.levels) {
    const c = l.idea.check;
    if (!c) continue;
    it(l.id, () => {
      const a = l.idea.attempt;
      const home = divs(`${l.hook} ${a.setup}`);
      const there = divs(c.ask);
      expect(there.length, `${l.id}: the check names no Tycho division`).toBeGreaterThan(0);
      expect(there.filter(d => home.includes(d)), `${l.id}: same division as the level`).toEqual([]);
      const shared = [...nums(c.ask)].filter(n => nums(`${a.setup} ${a.ask}`).has(n));
      expect(shared, `${l.id}: numbers copied from the Try it`).toEqual([]);
    });
  }
});
