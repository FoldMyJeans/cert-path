import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { orderFor } from './launch';

describe('answer slots in the played attempts', () => {
  for (const unit of course.units) it(`${unit.id}: no slot holds the answer in more than half of the attempts a player meets`, () => {
    const [first, ...rest] = unit.levels.map(l => l.idea);
    const firstKey = unit === course.units[0] ? 'onboard-fix-a' : first.attempt.key ?? first.id;
    const played = [{ key: firstKey, a: first.attempt }, ...rest.map(i => ({ key: i.attempt.key ?? i.id, a: i.attempt }))];
    const spots = played.map(({ key, a }) => orderFor(key, a.options).findIndex(o => o.id === a.correct));
    const counts = [0, 1, 2, 3].map(k => spots.filter(s => s === k).length);
    // Three options a question, four questions a unit: two in one slot is the fewest possible.
    expect(Math.max(...counts)).toBeLessThanOrEqual(Math.floor(played.length / 2));
  });
});

describe('three options at most', () => {
  it('no Try it or short incident offers more than three options (exam length cases may have four)', () => {
    const over: string[] = [];
    for (const u of course.units) for (const l of u.levels) {
      if (l.idea.attempt.options.length > 3) over.push(l.id);
      for (const v of l.idea.incidents) if (v.options.length > 3 && !v.exam) over.push(v.id);
    }
    expect(over).toEqual([]);
  });
});
