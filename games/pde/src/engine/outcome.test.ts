import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { missedIdeas, score, space, withChange } from './launch';
import { finishLevel, fresh, launch } from './game';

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

describe('launches feed memory', () => {
  it('a failed first launch brings the ideas of its wrong slots back on call, without a lapse', () => {
    const unit = course.units.find(u => u.id === 'store')!;
    let s = fresh();
    const t0 = new Date(2026, 11, 1, 9);
    for (const l of unit.levels) s = finishLevel(s, t0, l.id, l.idea.id, true, 4, 4, 5);
    const sp = space(unit.launch);
    const bad = sp.all.find(d => !d.all4 && missedIdeas(unit.launch, sp, d.p).includes('lookups'))!;
    const t1 = new Date(2026, 11, 2, 9);
    const before = s.memories.find(m => m.ideaId === 'lookups')!;
    expect(new Date(before.card.due) > t1).toBe(true);
    const { state } = launch(s, unit, t1, bad.p);
    const after = state.memories.find(m => m.ideaId === 'lookups')!;
    expect(new Date(after.card.due) <= t1).toBe(true);
    expect(after.lapses).toBe(before.lapses);
    // A passing design sends nothing back.
    expect(missedIdeas(unit.launch, sp, sp.best[0].p)).toEqual([]);
  });
});

describe('Priya on a failed launch', () => {
  it('never says nothing that passes costs less under a design that fails a check', () => {
    for (const u of course.units) {
      const sp = space(u.launch);
      for (const d of sp.all) {
        const r = score(u.launch, sp, d.p);
        if (r.passed < 4) expect(r.whys[2]).not.toMatch(/Nothing that passes all four costs less/);
      }
    }
  });
});

describe('change order headlines', () => {
  it('a repeat failure on the no repeats order blames the write, not lateness', () => {
    const ingest = course.units.find(u => u.id === 'ingest')!;
    const change = ingest.changes!.find(c => c.id === 'norepeat')!;
    const spec = withChange(ingest.launch, change);
    const sp = space(spec);
    const alo = sp.all.find(d => d.p.write === 'alo' && ingest.launch.judge(d.p).job && ingest.launch.judge(d.p).fast)!;
    const v = spec.judge(alo.p);
    expect(v.job).toBe(false);
    expect(spec.outcome(v)).toMatch(/land twice/);
    expect(spec.outcome(v)).not.toMatch(/late/);
    const map = spec.sim(alo.p, v).nodes.find(n => n.id === 'map')!;
    expect(map.meter).toBe('some pings twice');
  });
});

describe('launch recall by option', () => {
  it('a wrong pick sends back the idea it misses, not every idea of its slot', () => {
    const ingest = course.units.find(u => u.id === 'ingest')!;
    const sp = space(ingest.launch);
    const par = sp.best.find(d => d.v.bill === sp.par)!.p;
    expect(missedIdeas(ingest.launch, sp, { ...par, access: 'editor' })).toEqual(['least-access']);
    expect(missedIdeas(ingest.launch, sp, { ...par, access: 'shared' })).toEqual(['fanout']);
    const design = course.units.find(u => u.id === 'design')!;
    const dsp = space(design.launch);
    const dpar = dsp.best.find(d => d.v.bill === dsp.par)!.p;
    expect(missedIdeas(design.launch, dsp, { ...dpar, sync: 'nightly' })).toEqual(['migrate']);
  });
});
