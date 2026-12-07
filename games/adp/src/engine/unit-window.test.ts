import { describe, expect, it } from 'vitest';
import { window } from '../content/window';
import { factsWindow } from '../content/facts-window';
import { tourFacts, nameFacts } from '../content/facts';
import { contentGates } from './gates';
import { space } from './launch';

contentGates(window, [...tourFacts, ...nameFacts, ...factsWindow]);

describe('window launch', () => {
  it('pins the design space and par', () => {
    const sp = space(window.launch);
    expect(sp.all.length).toBe(432);
    expect(sp.best.length).toBe(7);
    expect(sp.par).toBe(47);
    expect(sp.best.filter(d => d.v.bill === sp.par).map(d => d.p)).toEqual([{ share: 'sharing', hide: 'agg', old: 'nearline', undo: 'snapshot', keys: 'default' }]);
  });
});
