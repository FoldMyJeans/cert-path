import { describe, expect, it } from 'vitest';
import { course } from '../content/course';

// Every level's reflection question has its own options: 1 right answer and 2 wrong answers to the same question.
// The right one must not give itself away by length. See docs/qa-map.md.
const levels = course.units.flatMap(u => u.levels);

describe('reflect options', () => {
  it('every level has its own question and 3 options for it', () => {
    const bad = levels.filter(l => !l.reflect || !l.reflectOptions || l.reflectOptions.wrong.length !== 2 || l.reflectOptions.wrong.some(w => !w.why)).map(l => l.id);
    expect(bad).toEqual([]);
  });
  it('the right answer is the longest line in under half the levels', () => {
    const longest = levels.filter(l => { const r = l.reflectOptions!; return r.wrong.every(w => r.right.length > w.text.length); });
    expect(longest.length, longest.map(l => l.id).join(' ')).toBeLessThan(levels.length / 2);
  });
  it('the right answer is never more than 1.6 times the longest wrong one', () => {
    const bad = levels.filter(l => { const r = l.reflectOptions!; return r.right.length > 1.6 * Math.max(...r.wrong.map(w => w.text.length)); }).map(l => l.id);
    expect(bad).toEqual([]);
  });
});
