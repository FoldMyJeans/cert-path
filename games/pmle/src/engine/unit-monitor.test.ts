import { describe, expect, it } from 'vitest';
import { monitor } from '../content/monitor';
import { nameFacts } from '../content/facts';
import { factsMonitor } from '../content/facts-monitor';
import { contentGates } from './gates';
import { score, space, withChange } from './launch';

contentGates(monitor, [...nameFacts, ...factsMonitor]);

describe('monitor launch: Care triage queue', () => {
  const spec = monitor.launch;
  const sp = space(spec);
  const base = { watch: 'none', labels: 'daily', fair: 'slice', explain: 'shap' };

  it('has 144 designs, 4 pass, and par is $190: daily nurse labels, no input watch', () => {
    expect(sp.all.length).toBe(144);
    expect(sp.best.length).toBe(4);
    expect(sp.par).toBe(190);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual(base);
  });

  it('a skew watch on every message passes and sits above par', () => {
    const s = score(spec, sp, { ...base, watch: 'skew10' });
    expect(s.passed).toBe(s.total);
    expect(s.par).toBe(false);
  });

  it('drift only misses voicemails that were there from day one', () => {
    const s = score(spec, sp, { ...base, labels: 'monthly', watch: 'drift' });
    expect(s.checks.find(c => c.owner === 'quality')!.ok).toBe(false);
  });

  it('dropping the group columns fails Yara, and a global report fails the ticket', () => {
    expect(score(spec, sp, { ...base, fair: 'drop' }).checks.find(c => c.owner === 'risk')!.ok).toBe(false);
    expect(score(spec, sp, { ...base, explain: 'global' }).checks.find(c => c.owner === 'job')!.ok).toBe(false);
  });

  it('the simpler model fails quality at 0.81', () => {
    expect(score(spec, sp, { ...base, explain: 'simple' }).checks.find(c => c.owner === 'quality')!.ok).toBe(false);
  });

  it('labels 30 days late move par to sampled skew at $250', () => {
    const audit = withChange(spec, monitor.changes![0]);
    const sa = space(audit);
    expect(sa.best.length).toBe(2);
    expect(sa.par).toBe(250);
    expect(sa.best.find(d => d.v.bill === sa.par)!.p).toEqual({ ...base, watch: 'skew10' });
  });
});
