import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { teaching } from '../content/teaching';
import { answerIncident, finishLevel, fresh, nextIncident, type GameState } from './game';
import { onCallQueue } from './oncall';

const t0 = new Date('2026-12-01T09:00:00');
const at = (day: number, hour = 9) => new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + day, hour);
const levels = course.units.flatMap(u => u.levels);

/** One level a day (its opening incident first), then On call every day. answer(n) says whether call n is right. */
function play(days: number, answer: (n: number) => boolean) {
  let s: GameState = fresh();
  const met = new Set<string>();
  let n = 0;
  const take = (ideaId: string, variantId: string, now: Date) => {
    const ok = answer(n++);
    if (teaching.has(variantId)) met.add(variantId);
    s = answerIncident(s, now, ideaId, variantId, ok, 'sure');
  };
  for (let d = 0; d < days; d++) {
    if (d < levels.length) {
      const inc = nextIncident(s, course, at(d));
      if (inc) take(inc.level.idea.id, inc.variant.id, at(d));
      const l = levels[d];
      s = finishLevel(s, at(d, 10), l.id, l.idea.id, true, 2, 4, 6);
    }
    for (const c of onCallQueue(s, course, at(d, 20))) take(c.memory.ideaId, c.variant.id, at(d, 20));
  }
  return { s, met };
}

describe('reach of the new things', () => {
  it('a player who never misses meets every new thing within 60 days', () => {
    const { met } = play(60, () => true);
    expect([...teaching].filter(id => !met.has(id))).toEqual([]);
  });

  it('a new thing missed on first meeting comes back until it is right once', () => {
    // Miss every new thing the first time it is shown; right otherwise.
    const firstSeen = new Set<string>();
    let s: GameState = fresh();
    const l = levels.find(l => l.idea.incidents.some(v => teaching.has(v.id)))!;
    s = finishLevel(s, at(0), l.id, l.idea.id, true, 2, 4, 6);
    const shown: string[] = [];
    for (let d = 1; d < 40; d++) {
      for (const c of onCallQueue(s, course, at(d))) {
        const id = c.variant.id;
        const ok = !teaching.has(id) || firstSeen.has(id);
        firstSeen.add(id);
        shown.push(id);
        s = answerIncident(s, at(d), c.memory.ideaId, id, ok, 'sure');
      }
    }
    const news = l.idea.incidents.filter(v => teaching.has(v.id)).map(v => v.id);
    for (const id of news) expect(shown.filter(x => x === id).length, id).toBeGreaterThanOrEqual(2);
    expect(s.memories[0].retry ?? []).toEqual([]);
    expect(s.memories[0].lapses).toBe(0);
  });
});
