import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { fresh, launch as doLaunch, rec } from './game';
import { againstPar, isPar, normalize, ownersOf, parWhy, score, space, total, usd, withChange, type Design } from './launch';
import type { LaunchSpec, Picks } from './types';

// Par thinks like a business: the passing design with the lowest bill plus the expected loss the brief prices.
// These tests hold every launch, and every change order, to that rule, so the brief, the hints and par never argue.

const dollars = (s: string) => (s.match(/\$[\d,]+/g) ?? []).map(m => Number(m.slice(1).replace(/,/g, '')));

/** Every design one part away from p: the swaps a money hint can talk about. */
function neighbours(spec: LaunchSpec, all: Design[], p: Picks): Design[] {
  return spec.columns.flatMap(c => c.options.map(o => normalize(spec, { ...p, [c.key]: o.id })))
    .map(q => all.find(d => spec.columns.every(c => (d.p[c.key] ?? null) === (q[c.key] ?? null)))!)
    .filter(Boolean);
}

const launches = course.units.flatMap(u => [
  { name: `${u.id} launch`, spec: u.launch },
  ...(u.changes ?? []).map(c => ({ name: `${u.id}:${c.id}`, spec: withChange(u.launch, c) })),
]);

describe('par is the lowest bill plus expected loss', () => {
  for (const { name, spec } of launches) {
    const sp = space(spec);
    it(`${name}: no passing design saves more on the bill than it loses`, () => {
      const par = sp.parDesign!;
      for (const d of sp.best) expect(total(d.v), JSON.stringify(d.p)).toBeGreaterThanOrEqual(total(par.v));
      for (const d of sp.best.filter(d => d.v.bill < par.v.bill))
        expect((d.v.loss ?? 0) - (par.v.loss ?? 0), JSON.stringify(d.p)).toBeGreaterThan(par.v.bill - d.v.bill);
    });

    it(`${name}: a loss is only counted when the brief names what it counts`, () => {
      if (sp.all.some(d => d.v.loss !== undefined)) expect(spec.lossWhat, 'lossWhat').toBeTruthy();
    });
  }
});

describe('Oskar\'s deltas come from the same numbers as par', () => {
  for (const { name, spec } of launches) {
    const sp = space(spec);
    const par = sp.parDesign!;
    it(`${name}: the cost line names par's bill, the bill delta and the loss delta, as computed`, () => {
      for (const d of sp.best.filter(d => !isPar(sp, d))) {
        const why = score(spec, sp, d.p).checks.find(c => c.owner === 'cost')!.why;
        const save = d.v.bill - par.v.bill, loss = (d.v.loss ?? 0) - (par.v.loss ?? 0);
        expect(why, JSON.stringify(d.p)).toContain(`Par passes every check for ${usd(par.v.bill)}`);
        if (save) expect(why).toContain(`${usd(Math.abs(save))} ${save > 0 ? 'less' : 'more'}`);
        if (loss > 0) expect(why).toContain(`loses ${usd(loss)} a month less`);
        expect(why).toContain(againstPar(spec, sp, d)!);
      }
    });

    it(`${name}: every dollar figure in a money hint is a one-part swap's bill or loss delta, or a price the brief states`, () => {
      const stated = new Set(dollars(`${spec.brief} ${Object.values(spec.checks).join(' ')}`));
      for (const d of sp.all.filter(d => d.works)) {
        const hint = spec.cheapHint?.(d.p, sp.par);
        if (!hint) continue;
        const near = neighbours(spec, sp.all, d.p);
        const deltas = new Set(near.flatMap(n => [Math.abs(n.v.bill - d.v.bill), Math.abs((n.v.loss ?? 0) - (d.v.loss ?? 0))]));
        for (const x of dollars(hint)) expect(deltas.has(x) || stated.has(x), `${usd(x)} in "${hint}" for ${JSON.stringify(d.p)}`).toBe(true);
      }
    });

    it(`${name}: the line under the chart says why par is par exactly when par is not the lowest passing bill`, () => {
      const why = parWhy(spec, sp);
      expect(why === null, String(why)).toBe(isPar(sp, sp.cheapest!));
      if (why) {
        const low = sp.cheapest!;
        expect(why).toContain(`${usd(par.v.bill - low.v.bill)} more`);
        expect(why).toContain(`${usd((low.v.loss ?? 0) - (par.v.loss ?? 0))} a month less lost`);
      }
    });
  }
});

describe('par keeps the parts each unit taught as the fix for a risk its brief names', () => {
  // Column: the option the unit taught, for a risk the brief names in words or dollars.
  const taught: Record<string, Picks> = {
    lowcode: { feat: 'transform', cut: 'curve', score: 'quarter', model: 'trees' }, // raw rows at scoring; flags that pay; packing in 2 h; $1 messages
    data: { data: 'pickup', split: 'timew', pii: 'hash' }, // leakage; 8 in 100 late; driver names
    train: { data: 'shards', hardware: 'tpu', machines: 'spotckpt' }, // 900 M rows by 6:00
    serve: { mode: 'psc', feat: 'fs', model: 'dnnq', scale: 'auto', roll: 'canary' }, // card numbers; history; $400 frauds; payday; 5%
    pipeline: { data: 'mature', gate: 'both', trigger: 'drift', ship: 'cloudbuild' }, // late returns; broken exports; shifts; code twice a week
    monitor: { labels: 'daily', fair: 'slice', explain: 'shap' }, // same day labels; every slice; reasons per message
  };
  for (const u of course.units) {
    it(`${u.id}: par keeps ${Object.values(taught[u.id]).join(', ')}`, () => {
      const p = space(u.launch).parDesign!.p;
      for (const [k, v] of Object.entries(taught[u.id])) expect(p[k], k).toBe(v);
    });
  }

  it('Launch 4 par does not trade away fraud catches worth $400 each to save less', () => {
    const serve = course.units.find(u => u.id === 'serve')!.launch;
    const sp = space(serve);
    for (const d of sp.best) {
      const fewer = (d.v.loss ?? 0) - (sp.parDesign!.v.loss ?? 0);
      if (fewer > 0) expect(fewer, JSON.stringify(d.p)).toBeGreaterThan(sp.parDesign!.v.bill - d.v.bill);
    }
    expect(sp.parDesign!.p.model).toBe('dnnq');
  });

  it('Launch 5 par keeps validation, and its brief prices the broken exports', () => {
    const pipeline = course.units.find(u => u.id === 'pipeline')!.launch;
    expect(space(pipeline).parDesign!.p.gate).toBe('both');
    expect(pipeline.brief).toContain('$3,000');
  });
});

describe('Best: N of M counts checks, and M is the number of checks', () => {
  for (const u of course.units) {
    it(`${u.id}: a launch record's total is the number of checks the launch scores, not its parts`, () => {
      const spec = u.launch;
      const sp = space(spec);
      const t = new Date('2026-12-09T10:00:00');
      const s = doLaunch(fresh(), u, t, sp.parDesign!.p).state;
      expect(rec(s, u.id).total).toBe(ownersOf(spec).length);
      expect(score(spec, sp, sp.parDesign!.p).total).toBe(ownersOf(spec).length);
      expect(rec(s, u.id)).toMatchObject({ cleared: true, par: true, bestPassed: ownersOf(spec).length });
    });
  }
});
