import { describe, expect, it } from 'vitest';
import { questions, rates } from './tellwords';

// A reader with no ML background should not be able to find the right option by matching words (playtest round 3,
// note 13: a blind no ML reader picked right on 10 of 10). Four tells, measured over every question with options:
// each incident (pick one cases) and each Done exam check. A tell may hit at most 35 percent of questions bank wide
// (chance with 4 options is 25 percent), and at most 45 percent in any one unit.

describe('word matching tells', () => {
  const qs = questions();
  const r = rates(qs);
  const pct = (x: number) => `${Math.round(x * 100)}%`;

  it('covers the bank', () => expect(qs.length).toBeGreaterThan(80));
  // The length tell has its own threshold in tells.test.ts, with the combined ceiling for all four.
  for (const [name, x] of Object.entries(r).filter(([n]) => n !== 'length')) {
    it(`${name} hits at most 35 percent of questions bank wide`, () => expect(pct(x.all), x.hits.join(', ')).toSatisfy(() => x.all <= 0.35));
    it(`${name} hits at most 45 percent of questions in any unit`, () => {
      const over = Object.entries(x.byUnit).filter(([, v]) => v > 0.45).map(([u, v]) => `${u} ${pct(v)}`);
      expect(over).toEqual([]);
    });
  }
});
