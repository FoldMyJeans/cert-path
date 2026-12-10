import { describe, expect, it } from 'vitest';
import { serve } from '../content/serve';
import { nameFacts } from '../content/facts';
import { factsServe } from '../content/facts-serve';
import { contentGates } from './gates';
import { parWhy, score, space, withChange } from './launch';

contentGates(serve, [...nameFacts, ...factsServe]);

const spec = serve.launch;
const sp = space(spec);
const design = (mode: string, feat: string, model: string, scale: string, roll: string) => ({ mode, feat, model, scale, roll });
const PAR = design('psc', 'fs', 'dnnq', 'auto', 'canary');

describe('serve launch: Tycho Bank fraud at checkout', () => {
  it('has 468 designs, 4 pass, and par is the private endpoint with Feature Store, the 8 bit network, autoscaling and a canary at $1,940', () => {
    expect(sp.all.length).toBe(468);
    expect(sp.best.length).toBe(4);
    expect(sp.par).toBe(1940);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual(PAR);
  });

  it('par does not trade fraud catches worth $400 each for a lower bill: trees pass $150 cheaper and lose $288,000 more', () => {
    const t = score(spec, sp, { ...PAR, model: 'trees' });
    expect(t.passed).toBe(t.total);
    expect(t.par).toBe(false);
    expect(t.v.bill).toBe(1790);
    expect((t.v.loss ?? 0) - (sp.parDesign!.v.loss ?? 0)).toBe(288000);
    expect(t.checks.find(c => c.owner === 'cost')!.why).toContain('Par passes every check for $1,940, $150 more, and loses $288,000 a month less to missed frauds');
    expect(spec.cheapHint!({ ...PAR, model: 'trees' }, sp.par)).toBe('Boosted trees save $150 a month and catch 2 fewer frauds in 100 than the 8 bit network: 720 more frauds a month at $400 each, $288,000.');
    expect(parWhy(spec, sp)).toBe('Par keeps Deep net 8 bit, CPU: $150 more a month than the lowest passing bill, and $288,000 a month less lost to missed frauds, at $400 each.');
    const s = score(spec, sp, { ...PAR, roll: 'shadow' });
    expect(s.passed).toBe(s.total);
    expect(s.v.bill).toBe(2490);
    expect(spec.cheapHint!({ ...PAR, roll: 'shadow' }, sp.par)).toContain('for $550 less');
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

  it('change orders move par: rings to the full network on GPUs under a $3,000 budget, the regulator to a shadow', () => {
    const [rings, regulator] = serve.changes!;
    const r = space(withChange(spec, rings));
    expect(r.parDesign!.p).toEqual(design('psc', 'fs', 'dnngpu', 'auto', 'canary'));
    expect(r.par).toBe(2990);
    const g = space(withChange(spec, regulator));
    expect(g.parDesign!.p).toEqual(design('psc', 'fs', 'dnnq', 'auto', 'shadow'));
  });
});
