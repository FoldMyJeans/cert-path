import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import type { Choice } from './types';

// Every question the player answers: each level's Try it and every incident variant.
const items = course.units.flatMap(u => u.levels.flatMap(l => [
  { id: `${l.id}/attempt`, options: l.idea.attempt.options as Choice[], correct: l.idea.attempt.correct },
  ...l.idea.incidents.map(v => ({ id: `${l.id}/${v.id}`, options: v.options as Choice[], correct: v.correct })),
]));
const len = (o: Choice) => o.label.length;

describe('option length is no tell', () => {
  it('the correct option is the strictly longest about as often as chance, no more', () => {
    const longest = items.filter(q => {
      const c = len(q.options.find(o => o.id === q.correct)!);
      return q.options.every(o => o.id === q.correct || len(o) < c);
    });
    const share = longest.length / items.length;
    expect(share).toBeLessThanOrEqual(0.4);
    expect(share).toBeGreaterThanOrEqual(0.15);
  });
  it('the correct option is the strictly shortest no more than chance', () => {
    const shortest = items.filter(q => {
      const c = len(q.options.find(o => o.id === q.correct)!);
      return q.options.every(o => o.id === q.correct || len(o) > c);
    });
    expect(shortest.length / items.length).toBeLessThanOrEqual(0.4);
  });
  it('no correct option outruns every other by more than 20 characters', () => {
    const far = items.filter(q => {
      const c = len(q.options.find(o => o.id === q.correct)!);
      return c - Math.max(...q.options.filter(o => o.id !== q.correct).map(len)) > 20;
    }).map(q => q.id);
    expect(far).toEqual([]);
  });
});
