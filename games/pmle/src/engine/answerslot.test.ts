import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { levelsOf } from './course';
import { doneQuestion, trapMode } from './trapcheck';
import { orderFor } from './launch';

/** Round 2: the Done exam check's right answer sat last in about 21 of 24 checks. No slot may hold it much over a third. */
const MAX = 0.36;
const share = (slots: number[]) => {
  const counts = new Map<number, number>();
  for (const s of slots) counts.set(s, (counts.get(s) ?? 0) + 1);
  return Math.max(...counts.values()) / slots.length;
};

describe('where the right answer sits, across every check of one kind', () => {
  const levels = levelsOf(course);
  const done = levels.map((l, i) => ({ mode: trapMode(i), q: doneQuestion(l, trapMode(i), i) }));

  it('Done exam checks spread the right answer over the slots', () => {
    const slots = done.filter(d => d.mode === 'exam').map(d => d.q.claims.findIndex(c => c.right));
    expect(slots.every(s => s >= 0)).toBe(true);
    expect(share(slots)).toBeLessThanOrEqual(MAX);
  });

  it('Done true or false checks spread the true claims over the slots', () => {
    const slots = done.filter(d => d.mode === 'tf').flatMap(d => d.q.claims.flatMap((c, k) => (c.right ? [k] : [])));
    expect(share(slots)).toBeLessThanOrEqual(MAX);
  });

  it('Try it picks spread the right answer over the slots', () => {
    const slots = levels.map(l => orderFor(l.idea.attempt.key ?? l.idea.id, l.idea.attempt.options).findIndex(o => o.id === l.idea.attempt.correct));
    expect(share(slots)).toBeLessThanOrEqual(MAX);
  });

  it('incidents (review, section and practice checks) spread the right answer over the slots', () => {
    const slots = levels.flatMap(l => l.idea.incidents.map(v => orderFor(v.id, v.options).findIndex(o => o.id === v.correct)));
    expect(share(slots)).toBeLessThanOrEqual(MAX);
  });

  it('the Done order is the same on a reload', () => {
    levels.forEach((l, i) => expect(doneQuestion(l, trapMode(i), i)).toEqual(doneQuestion(l, trapMode(i), i)));
  });
});
