import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import type { Level } from './types';

// The difficulty curve, counted. A constraint is a sentence of a Try it's setup or ask that pins the answer down: it
// holds a number (100 ms, 85 in 100, 30 days) or a limit word (must, only, never, no, nothing, nobody, within, at most,
// at least, or more, every, each). Later units ask the player to weigh more of them at once, so a strong player still
// meets a harder version of the same move. Units 1 to 3 teach; from Unit 4 on, every Try it holds at least 2, and each
// unit's average is at least the average of Units 1 to 3 together.

const LIMIT = /\d|\b(must|only|never|no|nothing|nobody|within|at most|at least|or more|every|each)\b/i;

/** How many sentences of the setup and the ask state a constraint. */
export function constraints(l: Level): number {
  const a = l.idea.attempt;
  return `${a.setup} ${a.ask}`.split(/(?<=[.?!])\s+/).filter(s => LIMIT.test(s)).length;
}

const mean = (ls: Level[]) => ls.reduce((n, l) => n + constraints(l), 0) / ls.length;
const FIRST_HARD = 3;
const early = course.units.slice(0, FIRST_HARD).flatMap(u => u.levels);

describe('difficulty curve', () => {
  it('counts constraints the way the comment says', () => {
    expect(constraints({ idea: { attempt: { setup: 'Checkout waits at most 100 ms. The team is small. Nobody writes Java.', ask: 'What do you build?' } } } as Level)).toBe(2);
  });

  for (const u of course.units.slice(FIRST_HARD)) {
    it(`${u.id}: every Try it states at least 2 constraints`, () => {
      expect(u.levels.filter(l => constraints(l) < 2).map(l => `${l.id}: ${constraints(l)}`)).toEqual([]);
    });
    it(`${u.id}: as many constraints on average as units 1 to 3`, () => {
      expect(mean(u.levels)).toBeGreaterThanOrEqual(mean(early));
    });
  }
});
