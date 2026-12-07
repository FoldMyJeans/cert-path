import { describe, expect, it } from 'vitest';
import { lowcode } from '../content/lowcode';
import { nameFacts } from '../content/facts';
import { factsLowcode } from '../content/facts-lowcode';
import { contentGates } from './gates';
import { score, space, withChange } from './launch';

contentGates(lowcode, [...nameFacts, ...factsLowcode]);

const spec = lowcode.launch;
const sp = space(spec);
const design = (model: string, feat: string, cut: string, score: string) => ({ model, feat, cut, score });
const PAR = design('logreg', 'transform', 'curve', 'quarter');
const check = (p: Record<string, string>, owner: string) => score(spec, sp, p).checks.find(c => c.owner === owner)!.ok;

describe('lowcode launch: Tycho Market returns', () => {
  it('has 176 designs, 4 pass, and par is logistic regression with TRANSFORM, a cutoff from the curve and scoring every 15 minutes at $110', () => {
    expect(sp.all.length).toBe(176);
    expect(sp.best.length).toBe(4);
    expect(sp.par).toBe(110);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual(PAR);
  });

  it('the level answers above par: boosted trees and a query per order both pass, at a higher bill', () => {
    const t = score(spec, sp, { ...PAR, model: 'trees' });
    expect(t.passed).toBe(t.total);
    expect(t.par).toBe(false);
    expect(t.v.bill).toBe(190);
    const q = score(spec, sp, { ...PAR, score: 'each' });
    expect(q.passed).toBe(q.total);
    expect(q.v.bill).toBe(450);
  });

  it('traps: the default cutoff and class weights fail quality, features in the training query fail the job, a nightly run fails speed', () => {
    expect(check({ ...PAR, cut: 'half' }, 'quality')).toBe(false);
    expect(check({ ...PAR, cut: 'weights' }, 'quality')).toBe(false);
    expect(check({ ...PAR, feat: 'query' }, 'job')).toBe(false);
    expect(check({ ...PAR, score: 'nightly' }, 'speed')).toBe(false);
  });

  it('a forecast of the daily count fails the job, and AutoML passes the model checks but not the budget', () => {
    expect(check({ ...PAR, model: 'linreg' }, 'job')).toBe(false);
    const a = score(spec, sp, { ...PAR, model: 'automl' });
    expect(a.checks.filter(c => c.owner !== 'cost').every(c => c.ok)).toBe(true);
    expect(a.checks.find(c => c.owner === 'cost')!.ok).toBe(false);
  });

  it('change orders move par: a 5 minute warehouse to a query per order, a smaller call team to boosted trees', () => {
    const [fastpack, calls] = lowcode.changes!;
    const f = space(withChange(spec, fastpack));
    expect(f.best.filter(d => d.v.bill === f.par).map(d => d.p)).toEqual([design('logreg', 'transform', 'curve', 'each')]);
    const c = space(withChange(spec, calls));
    expect(c.best.filter(d => d.v.bill === c.par).map(d => d.p)).toEqual([design('trees', 'transform', 'curve', 'quarter')]);
  });
});
