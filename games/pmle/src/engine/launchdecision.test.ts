import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { bestEventMove, eventMonth, space, type Swap } from './launch';
import type { Picks } from './types';

// Train, Pipeline and Monitor events used to need no decision: the par build rode them out. Now keeping and swapping
// give different results for the par build and for other builds, and which is better depends on the build.

const ids = ['train', 'pipeline', 'monitor'];

describe('events that ask for a decision', () => {
  for (const id of ids) {
    const u = course.units.find(x => x.id === id)!;
    const spec = u.launch, ev = u.event!;
    const sp = space(spec);
    const beats = (a: ReturnType<typeof eventMonth>, b: ReturnType<typeof eventMonth>) => a.score.passed > b.score.passed || (a.score.passed === b.score.passed && a.month < b.month);
    /** Swaps that beat keeping the build, for a design. */
    const better = (p: Picks): Swap[] => {
      const keep = eventMonth(spec, ev, p), out: Swap[] = [];
      for (const c of spec.columns) for (const o of c.options) {
        if (o.id === p[c.key] || !p[c.key]) continue;
        if (beats(eventMonth(spec, ev, p, { key: c.key, id: o.id }), keep)) out.push({ key: c.key, id: o.id });
      }
      return out;
    };

    it(`${id}: the par build has a swap that beats keeping it, and the result line says so`, () => {
      const par = sp.parDesign!.p;
      const keep = eventMonth(spec, ev, par), best = bestEventMove(spec, ev, par);
      expect(best.swap, 'best move for par').not.toBeNull();
      expect(beats(best.m, keep)).toBe(true);
      expect(best.m.score.passed !== keep.score.passed || best.m.month !== keep.month).toBe(true);
    }, 120000);

    it(`${id}: another passing build also has a decision, and keeping wins for some builds, swapping for others`, () => {
      const par = sp.parDesign!.p;
      const others = sp.best.filter(d => Object.keys(d.p).some(k => d.p[k] !== par[k]));
      expect(others.some(d => better(d.p).length > 0), 'another build that should swap').toBe(true);
      expect(others.some(d => better(d.p).length === 0), 'a build that should keep').toBe(true);
    }, 120000);

    it(`${id}: a swap that lowers the bill can still be the worse move`, () => {
      // The decision weighs checks against money: some swap lowers the bill and still loses to keeping.
      const trap = sp.best.some(d => {
        const keep = eventMonth(spec, ev, d.p);
        return spec.columns.some(c => c.options.some(o => {
          if (o.id === d.p[c.key] || !d.p[c.key]) return false;
          const m = eventMonth(spec, ev, d.p, { key: c.key, id: o.id });
          return m.score.v.bill < keep.score.v.bill && beats(keep, m);
        }));
      });
      expect(trap).toBe(true);
    }, 120000);
  }
});
