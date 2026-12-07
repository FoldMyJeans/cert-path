import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { orderFor } from './launch';

describe('answer slots in the played attempts', () => {
  for (const unit of course.units) it(`${unit.id}: no slot holds the answer in more than half of the attempts a player meets`, () => {
    const played = unit.levels.map(l => ({ key: l.idea.attempt.key ?? l.idea.id, a: l.idea.attempt }));
    const spots = played.map(({ key, a }) => orderFor(key, a.options).findIndex(o => o.id === a.correct));
    const counts = [0, 1, 2, 3].map(k => spots.filter(s => s === k).length);
    expect(Math.max(...counts)).toBeLessThanOrEqual(Math.ceil(played.length / 2));
  });
});
