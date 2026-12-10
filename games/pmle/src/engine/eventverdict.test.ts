import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { bestEventMove, eventMonth, eventVerdict, slotOrder, space } from './launch';

// Round 2: Launch 4 showed both totals but not which move was better. The event result now says it in one line.
describe('the event result names the better move', () => {
  for (const u of course.units.filter(x => x.event)) it(`${u.id}: keep and the best swap each get a plain line`, () => {
    const launched = space(u.launch).parDesign!.p;
    const keep = eventMonth(u.launch, u.event!, launched);
    const best = bestEventMove(u.launch, u.event!, launched);
    expect(eventVerdict(u.launch, u.event!, launched, best.m)).toMatch(/^Your move was the (best|better) one/);
    const k = eventVerdict(u.launch, u.event!, launched, keep);
    expect(k).toMatch(/^(Your move|Better was)/);
    if (best.swap) expect(k).toMatch(/^Better was swapping .+: (\d+ more checks? passed|\$[\d,]+ less this month)\./);
    expect(k).not.toMatch(/undefined|NaN|\$-/);
  }, 60000);
});

describe('launch slot order', () => {
  it('no launch shows its slots in the written (level) order, and every slot is still there', () => {
    for (const u of course.units) {
      const shown = slotOrder(u.id, u.launch.columns);
      expect(shown.map(c => c.key), u.id).not.toEqual(u.launch.columns.map(c => c.key));
      expect([...shown].sort((a, b) => a.key.localeCompare(b.key))).toEqual([...u.launch.columns].sort((a, b) => a.key.localeCompare(b.key)));
    }
  });
});
