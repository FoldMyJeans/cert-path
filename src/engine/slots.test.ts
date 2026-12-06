import { describe, expect, it } from 'vitest';
import { ingest } from '../content/ingest';
import { orderFor } from './launch';

describe('answer slots in the played attempts', () => {
  it('no slot holds the answer in more than half of the attempts a player meets', () => {
    const [first, ...rest] = ingest.levels.map(l => l.idea);
    const played = [{ key: 'onboard-fix-a', a: first.attempt }, ...rest.map(i => ({ key: i.attempt.key ?? i.id, a: i.attempt }))];
    const spots = played.map(({ key, a }) => orderFor(key, a.options).findIndex(o => o.id === a.correct));
    const counts = [0, 1, 2, 3].map(k => spots.filter(s => s === k).length);
    expect(Math.max(...counts)).toBeLessThanOrEqual(Math.ceil(played.length / 2) - 1 || 1);
  });
});
