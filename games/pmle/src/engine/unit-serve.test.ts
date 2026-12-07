import { describe, expect, it } from 'vitest';
import { serve } from '../content/serve';
import { nameFacts } from '../content/facts';
import { factsServe } from '../content/facts-serve';
import { contentGates } from './gates';
import { score, space, withChange } from './launch';

contentGates(serve, [...nameFacts, ...factsServe]);

const spec = serve.launch;
const sp = space(spec);
const design = (mode: string, feat: string, model: string, scale: string, roll: string) => ({ mode, feat, model, scale, roll });
const PAR = design('psc', 'fs', 'trees', 'auto', 'canary');

describe('serve launch: Tycho Bank fraud at checkout', () => {
  it('has 468 designs, 4 pass, and par is the private endpoint with Feature Store, trees, autoscaling and a canary at $1,790', () => {
    expect(sp.all.length).toBe(468);
    expect(sp.best.length).toBe(4);
    expect(sp.par).toBe(1790);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual(PAR);
  });

  it('the level answers above par: the 8 bit network and a shadow both pass, at a higher bill', () => {
    const q = score(spec, sp, design('psc', 'fs', 'dnnq', 'auto', 'canary'));
    expect(q.passed).toBe(q.total);
    expect(q.par).toBe(false);
    expect(q.v.bill).toBe(1940);
    const s = score(spec, sp, design('psc', 'fs', 'trees', 'auto', 'shadow'));
    expect(s.passed).toBe(s.total);
    expect(s.v.bill).toBe(2340);
  });

  it('traps: a public endpoint fails risk, a query per swipe fails speed, scale to zero fails the first swipe, a nightly batch fails the job', () => {
    expect(score(spec, sp, { ...PAR, mode: 'public' }).checks.find(c => c.owner === 'risk')!.ok).toBe(false);
    expect(score(spec, sp, { ...PAR, feat: 'bq' }).checks.find(c => c.owner === 'speed')!.ok).toBe(false);
    expect(score(spec, sp, { ...PAR, scale: 'zero' }).checks.find(c => c.owner === 'speed')!.ok).toBe(false);
    expect(score(spec, sp, { ...PAR, mode: 'batch' }).checks.find(c => c.owner === 'job')!.ok).toBe(false);
  });

  it('a 50/50 A/B test and swipe-only features fail their checks', () => {
    expect(score(spec, sp, { ...PAR, roll: 'ab' }).checks.find(c => c.owner === 'risk')!.ok).toBe(false);
    expect(score(spec, sp, { ...PAR, feat: 'req' }).checks.find(c => c.owner === 'quality')!.ok).toBe(false);
  });

  it('change orders move par: rings to the 8 bit network, the regulator to a shadow', () => {
    const [rings, regulator] = serve.changes!;
    const r = space(withChange(spec, rings));
    expect(r.best.filter(d => d.v.bill === r.par).map(d => d.p)).toEqual([design('psc', 'fs', 'dnnq', 'auto', 'canary')]);
    const g = space(withChange(spec, regulator));
    expect(g.best.filter(d => d.v.bill === g.par).map(d => d.p)).toEqual([design('psc', 'fs', 'trees', 'auto', 'shadow')]);
  });
});
