import { describe, expect, it } from 'vitest';
import type { LaunchSpec, Picks, Verdict } from './types';
import { bots, guessRate, ownersOf, score, seeded, space, withChange } from './launch';
import { fresh, launch as doLaunch, rec } from './game';
import type { Unit } from './types';

// A toy launch: two columns, a quality check and a risk check. Cost is scored by the engine from bill and budget.
const spec: LaunchSpec = {
  brief: 'Toy brief. 1 in 100 rows is a positive.',
  checks: { job: 'Answers the question.', quality: 'Catches 80 percent.', cost: 'Under $100.', risk: 'Nobody sees a name.' },
  budget: 100,
  columns: [
    { key: 'model', title: 'Model', options: [
      { id: 'small', name: 'Small', short: 'Small', desc: '', cost: 20, care: 1 },
      { id: 'big', name: 'Big', short: 'Big', desc: '', cost: 90, care: 2 },
      { id: 'none', name: 'None', short: 'None', desc: '', cost: 0, care: 0 } ] },
    { key: 'data', title: 'Data', options: [
      { id: 'raw', name: 'Raw', short: 'Raw', desc: '', cost: 10, care: 0 },
      { id: 'masked', name: 'Masked', short: 'Masked', desc: '', cost: 30, care: 2 } ] },
  ],
  unused: (p: Picks) => (p.model === 'none' ? ['data'] : []),
  judge(p: Picks): Verdict {
    const bill = (spec.columns[0].options.find(o => o.id === p.model)?.cost ?? 0) + (p.model === 'none' ? 0 : spec.columns[1].options.find(o => o.id === p.data)?.cost ?? 0);
    return { bill, marks: {
      job: { ok: p.model !== 'none', why: '' },
      quality: { ok: p.model !== 'none', why: '' },
      risk: { ok: p.model === 'none' || p.data === 'masked', why: '' },
    } };
  },
  share: { headline: ['', ''], sub: ['', ''], parts: [], post: '' },
  lanes: [{ id: 'all', label: 'All', test: () => true }],
  laneAxis: '', outcome: () => '', kicker: '', twist: '', diagramLabel: '',
  sim: () => ({ nodes: [], edges: [] }),
};

describe('launch engine', () => {
  it('scores the owners the brief names, in check order, cost last but one', () => {
    expect(ownersOf(spec)).toEqual(['job', 'quality', 'cost', 'risk']);
  });
  it('enumerates every distinct design and finds par among the designs that pass', () => {
    const sp = space(spec);
    expect(sp.all.length).toBe(5);
    expect(sp.best.map(d => d.p)).toEqual([{ model: 'small', data: 'masked' }]);
    expect(sp.par).toBe(50);
  });
  it('cost fails above budget even when everything else passes', () => {
    const sp = space(spec);
    const r = score(spec, sp, { model: 'big', data: 'masked' });
    expect(r.checks.find(c => c.owner === 'cost')!.ok).toBe(false);
    expect(r.passed).toBe(3);
    expect(r.total).toBe(4);
  });
  it('par is the cheapest passing design, and a cheaper failing one is no par', () => {
    const sp = space(spec);
    expect(score(spec, sp, { model: 'small', data: 'masked' }).par).toBe(true);
    expect(score(spec, sp, { model: 'small', data: 'raw' }).par).toBe(false);
  });
  it('bots and guessing are measured', () => {
    expect(guessRate(spec)).toBeCloseTo(1 / 5);
    expect(score(spec, space(spec), bots.mostCareful(spec, seeded(1))).passed).toBeLessThan(4);
  });
  it('a change order re-judges the same designs', () => {
    const c = withChange(spec, { id: 'x', by: 'cost', text: 'Budget halves.', budget: 40, judge: (_p, v) => v });
    expect(space(c).best.length).toBe(0);
  });
  it('the game records total, cleared and par for a launch', () => {
    const unit = { id: 'toy', launch: spec } as unknown as Unit;
    const t = new Date('2026-12-05T10:00:00');
    let s = doLaunch(fresh(), unit, t, { model: 'small', data: 'raw' }).state;
    expect(rec(s, 'toy')).toMatchObject({ total: 4, cleared: false, par: false });
    s = doLaunch(s, unit, t, { model: 'small', data: 'masked' }).state;
    expect(rec(s, 'toy')).toMatchObject({ total: 4, cleared: true, par: true });
  });
});

describe('best design', () => {
  it('a cheaper design that passes as many checks replaces best, so par shows the par design', async () => {
    const { course } = await import('../content/course');
    const unit = course.units[0];
    const sp = space(unit.launch);
    const passing = [...sp.best].sort((a, b) => b.v.bill - a.v.bill);
    expect(passing.length).toBeGreaterThan(1);
    const dear = passing[0], cheap = passing[passing.length - 1];
    expect(dear.v.bill).toBeGreaterThan(cheap.v.bill);
    const t = new Date('2026-12-07T10:00:00');
    let s = doLaunch(fresh(), unit, t, dear.p).state;
    s = doLaunch(s, unit, t, cheap.p).state;
    expect(rec(s, unit.id).best).toEqual(cheap.p);
    s = doLaunch(s, unit, t, dear.p).state;
    expect(rec(s, unit.id).best).toEqual(cheap.p);
  });
});
