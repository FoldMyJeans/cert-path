import { describe, expect, it } from 'vitest';
import { night } from '../content/night';
import { factsNight } from '../content/facts-night';
import { contentGates } from './gates';
import { score, space, swaps, withChange } from './launch';

contentGates(night, factsNight);

describe('The Night Run launch', () => {
  const spec = night.launch;
  const sp = space(spec);
  const par = { start: 'event', order: 'workflows', transform: 'dataform', tell: 'alert' };
  const marks = (p: Record<string, string>) => score(spec, sp, p);

  it('has 156 designs, 3 pass, and one sits at par: the last file starts Workflows, Dataform counts, an alert to Nell', () => {
    expect(sp.all.length).toBe(156);
    expect(sp.best.length).toBeGreaterThanOrEqual(3);
    expect(sp.par).toBe(17);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual(par);
    expect(sp.best.map(d => d.v.bill).sort((a, b) => a - b)).toEqual([17, 393, 393]);
  });

  it('every runner up differs from par in two or more parts', () => {
    for (const d of sp.best.filter(d => d.v.bill !== sp.par)) expect(swaps(spec, d.p, par), JSON.stringify(d.p)).toBeGreaterThanOrEqual(2);
  });

  it('coupling: what starts it must be able to start the steps tool', () => {
    const v = spec.judge({ ...par, order: 'airflow' });
    expect(v.lane).toBe('none');
    expect(v.marks.ines?.ok).toBe(false);
    expect(spec.judge({ ...par, start: 'sensor' }).lane).toBe('none');
    expect(spec.judge({ ...par, start: 'sensor', order: 'airflow' }).marks.ines?.ok).toBe(true);
  });

  it('coupling: SQL steps inside Workflows cannot rerun one step, inside Airflow they can', () => {
    expect(spec.judge({ ...par, transform: 'bqsteps' }).marks.nell?.ok).toBe(false);
    expect(spec.judge({ start: 'sensor', order: 'airflow', transform: 'bqsteps', tell: 'alert' }).marks.nell?.ok).toBe(true);
  });

  it('a mark lists every reason its owner fails', () => {
    const v = spec.judge({ start: 'clock2', order: 'script', transform: 'dataflow', tell: 'logs' });
    expect(v.marks.nell?.why).toMatch(/function[\s\S]*Beam[\s\S]*Cloud Logging/);
    expect(spec.judge({ start: 'sensor', order: 'workflows', transform: 'dataform', tell: 'alert' }).marks.gus?.why).toMatch(/Nothing runs/);
  });

  it('trap: a clock after the latest file is complete but late for the vans', () => {
    const v = spec.judge({ ...par, start: 'clock445' });
    expect(v.marks.ines?.ok).toBe(true);
    expect(v.marks.gus?.ok).toBe(false);
  });

  it('trap: Managed Airflow passes every check, $376 above par, for an environment billed all month', () => {
    const s = marks({ start: 'sensor', order: 'airflow', transform: 'dataform', tell: 'alert' });
    expect(s.passed).toBe(s.total);
    expect(s.par).toBe(false);
    expect(s.v.bill - sp.par).toBe(376);
    expect(s.hint).toMatch(/Airflow environment/);
  });

  it('trap: a dead-letter topic tells nobody', () => {
    expect(spec.judge({ ...par, tell: 'deadletter' }).marks.nell?.ok).toBe(false);
  });

  it('the backfill change order moves par to Managed Airflow and keeps two designs passing', () => {
    const changed = withChange(spec, night.changes![0]);
    const csp = space(changed);
    expect(score(changed, csp, par).passed).toBeLessThan(4);
    expect(csp.best.length).toBeGreaterThanOrEqual(2);
    expect(csp.par).toBe(393);
    for (const d of csp.best) expect(d.p.order).toBe('airflow');
  });
});
