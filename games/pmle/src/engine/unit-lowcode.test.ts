import { describe, expect, it } from 'vitest';
import { lowcode } from '../content/lowcode';
import { nameFacts } from '../content/facts';
import { factsLowcode } from '../content/facts-lowcode';
import { contentGates } from './gates';
import { parWhy, score, space, withChange } from './launch';

contentGates(lowcode, [...nameFacts, ...factsLowcode]);

const spec = lowcode.launch;
const sp = space(spec);
const design = (model: string, feat: string, cut: string, score: string) => ({ model, feat, cut, score });
const PAR = design('trees', 'transform', 'curve', 'quarter');
const check = (p: Record<string, string>, owner: string) => score(spec, sp, p).checks.find(c => c.owner === owner)!.ok;

describe('lowcode launch: Tycho Market returns', () => {
  it('has 176 designs, 4 pass, and par is boosted trees with TRANSFORM, a cutoff from the curve and scoring every 15 minutes at $190', () => {
    expect(sp.all.length).toBe(176);
    expect(sp.best.length).toBe(4);
    expect(sp.par).toBe(190);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual(PAR);
  });

  it('par counts the $1 fit check messages: logistic regression passes $80 cheaper and sends 20,537 more a month', () => {
    const l = score(spec, sp, { ...PAR, model: 'logreg' });
    expect(l.passed).toBe(l.total);
    expect(l.par).toBe(false);
    expect(l.v.bill).toBe(110);
    expect(l.checks.find(c => c.owner === 'cost')!.why).toContain('Par passes every check for $190, $80 more, and loses $20,537 a month less to returns and fit check messages.');
    expect(spec.cheapHint!({ ...PAR, model: 'logreg' }, sp.par)).toBe('Boosted trees with TRANSFORM make 38 of every 100 flags real; this design makes 31. That is 20,537 more fit check messages a month, at $1 each.');
    expect(parWhy(spec, sp)).toBe('Par keeps Boosted trees: $80 more a month than the lowest passing bill, and $20,537 a month less lost to returns and fit check messages.');
    const q = score(spec, sp, { ...PAR, model: 'logreg', score: 'each' });
    expect(q.passed).toBe(q.total);
    expect(q.v.bill).toBe(450);
    expect(spec.cheapHint!({ ...PAR, model: 'logreg', score: 'each' }, sp.par)).toContain('$340 more than scoring every 15 minutes');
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

  it('change orders move par: a 5 minute warehouse to logistic regression per order (trees per order is over budget), free fit check emails to logistic regression', () => {
    const [fastpack, email] = lowcode.changes!;
    const f = space(withChange(spec, fastpack));
    expect(f.parDesign!.p).toEqual(design('logreg', 'transform', 'curve', 'each'));
    const c = space(withChange(spec, email));
    expect(c.parDesign!.p).toEqual(design('logreg', 'transform', 'curve', 'quarter'));
    expect(parWhy(withChange(spec, email), c)).toBeNull();
  });
});
