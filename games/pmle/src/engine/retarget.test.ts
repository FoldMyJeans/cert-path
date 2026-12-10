import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { space, withChange } from './launch';
import type { TilesArt } from './types';

// Round 2: after a change order raised the budget and the bar, the launch picture still showed the old ones.
describe('change orders move the launch picture\'s targets', () => {
  for (const u of course.units) for (const c of u.changes ?? []) it(`${u.id} ${c.id}`, () => {
    const spec = withChange(u.launch, c);
    const par = space(spec).parDesign;
    if (!par) return;
    const tiles = (spec.sim(par.p, par.v).art ?? []).filter((a): a is TilesArt => a.kind === 'tiles').flatMap(a => a.tiles);
    if (c.budget && c.budget !== u.launch.budget) {
      expect(tiles.some(t => t.target?.includes(`$${u.launch.budget.toLocaleString('en-US')}`))).toBe(false);
      const bill = tiles.find(t => t.label === 'Bill');
      if (bill && bill.tone !== 'idle') expect(bill.tone).toBe('good');
    }
    for (const [from, to] of c.targets ?? []) {
      expect(tiles.some(t => t.target === from)).toBe(false);
      expect(tiles.some(t => t.target === to)).toBe(true);
    }
  });
});
