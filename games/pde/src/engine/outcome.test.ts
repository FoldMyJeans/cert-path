import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { score, space, withChange } from './launch';

const unit = (id: string) => course.units.find(u => u.id === id)!.launch;

describe('launch outcomes', () => {
  it('does not score Theo when the design builds nothing he can judge', () => {
    const spec = unit('ingest');
    const sp = space(spec);
    for (const d of sp.all.filter(d => d.p.in === 'direct' || d.p.work === 'bqsub')) {
      const s = score(spec, sp, d.p);
      expect(s.safeScored).toBe(false);
      expect(s.marks[3]).toBe(false);
    }
  });

  it('names what failed in the Design headline', () => {
    const spec = unit('design');
    const sp = space(spec);
    const slowMove = sp.all.find(d => d.v.lane === 'slow' && d.p.move !== 'sts')!;
    const slowFeed = sp.all.find(d => d.v.lane === 'slow' && d.p.move === 'sts')!;
    expect(spec.outcome(slowMove.v)).toMatch(/move/);
    expect(spec.outcome(slowFeed.v)).toMatch(/payments/);
    const keys = sp.all.find(d => d.v.lane === 'exposed' && d.p.keys === 'default')!;
    expect(spec.outcome(keys.v)).toMatch(/keys/);
  });

  it('gives each failing Ingest design a headline that matches its lag', () => {
    const spec = unit('ingest');
    for (const d of space(spec).all.filter(d => !(d.v.job && d.v.fast))) expect(spec.outcome(d.v)).not.toMatch(/green/);
  });
});

describe('change orders', () => {
  it('the unit par design is never par under a change order, so an unchanged design cannot finish one', () => {
    for (const u of course.units) {
      const sp = space(u.launch);
      for (const c of u.changes ?? []) {
        const spec2 = withChange(u.launch, c);
        const sp2 = space(spec2);
        for (const d of sp.best.filter(d => d.v.bill === sp.par)) expect(score(spec2, sp2, d.p).par, `${u.id}:${c.id}`).toBe(false);
      }
    }
  });
});
