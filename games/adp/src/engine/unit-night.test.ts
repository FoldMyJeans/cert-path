import { describe, expect, it } from 'vitest';
import { night } from '../content/night';
import { factsNight } from '../content/facts-night';
import { contentGates } from './gates';
import { score, space, withChange } from './launch';

contentGates(night, factsNight);

describe('The Night Run launch', () => {
  const spec = night.launch;
  const sp = space(spec);
  const par = { start: 'event', order: 'workflows', transform: 'dataform', tell: 'alert' };
  const marks = (p: Record<string, string>) => score(spec, sp, p);

  it('has 117 designs, 2 pass, and one sits at par: the last file starts Workflows, Dataform counts, an alert to Nell', () => {
    expect(sp.all.length).toBe(117);
    expect(sp.best.length).toBe(2);
    expect(sp.par).toBe(17);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual(par);
  });

  it('trap: checking every 5 minutes passes, above par', () => {
    const s = marks({ ...par, start: 'poll' });
    expect(s.passed).toBe(s.total);
    expect(s.par).toBe(false);
  });

  it('trap: a clock after the latest file is complete but late for the vans', () => {
    const v = spec.judge({ ...par, start: 'clock445' });
    expect(v.marks.ines?.ok).toBe(true);
    expect(v.marks.gus?.ok).toBe(false);
  });

  it('trap: Managed Airflow runs it in order and fails Nell and Bea', () => {
    const s = marks({ ...par, order: 'airflow' });
    expect(s.v.marks.ines?.ok).toBe(true);
    expect(s.v.marks.nell?.ok).toBe(false);
    expect(s.v.bill).toBeGreaterThan(spec.budget);
  });

  it('trap: a dead-letter topic tells nobody', () => {
    expect(spec.judge({ ...par, tell: 'deadletter' }).marks.nell?.ok).toBe(false);
  });

  it('the backfill change order moves par to Managed Airflow', () => {
    const c = night.changes![0];
    const changed = withChange(spec, c);
    const csp = space(changed);
    expect(score(changed, csp, par).passed).toBeLessThan(4);
    const atPar = csp.best.filter(d => d.v.bill === csp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual({ ...par, order: 'airflow' });
  });
});
