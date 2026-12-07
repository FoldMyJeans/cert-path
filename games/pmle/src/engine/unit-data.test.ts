import { describe, expect, it } from 'vitest';
import { data } from '../content/data';
import { nameFacts } from '../content/facts';
import { factsData } from '../content/facts-data';
import { contentGates } from './gates';
import { score, space, withChange } from './launch';

contentGates(data, [...nameFacts, ...factsData]);

const spec = data.launch;
const sp = space(spec);
const design = (d: string, split: string, prep: string, pii: string) => ({ data: d, split, prep, pii });
const PAR = design('pickup', 'timew', 'bq', 'hash');
const check = (p: Record<string, string>, owner: string) => score(spec, sp, p).checks.find(c => c.owner === owner)!.ok;

describe('data launch: Tycho Freight late parcels', () => {
  it('has 192 designs, 9 pass, and par is pickup columns, a weighted time split, BigQuery SQL and hashed ids at $650', () => {
    expect(sp.all.length).toBe(192);
    expect(sp.best.length).toBe(9);
    expect(sp.par).toBe(650);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual(PAR);
  });

  it('the level answers above par: upsampling and Dataflow both pass, at a higher bill', () => {
    const up = score(spec, sp, { ...PAR, split: 'timeup' });
    expect(up.passed).toBe(up.total);
    expect(up.v.bill).toBe(800);
    const df = score(spec, sp, { ...PAR, prep: 'dataflow' });
    expect(df.passed).toBe(df.total);
    expect(df.v.bill).toBe(1150);
  });

  it('traps: the leaky column and a random split fail quality, pandas fails the job, policy tags fail risk', () => {
    expect(check({ ...PAR, data: 'all' }, 'quality')).toBe(false);
    expect(check({ ...PAR, split: 'random' }, 'quality')).toBe(false);
    expect(check({ ...PAR, split: 'time' }, 'quality')).toBe(false);
    expect(check({ ...PAR, prep: 'pandas' }, 'job')).toBe(false);
    expect(check({ ...PAR, pii: 'tags' }, 'risk')).toBe(false);
  });

  it('change orders move par: the penalty to the forecast feed, recontact to encrypted ids', () => {
    const [penalty, recontact] = data.changes!;
    const a = space(withChange(spec, penalty));
    expect(a.best.filter(d => d.v.bill === a.par).map(d => d.p)).toEqual([design('pickupwx', 'timew', 'bq', 'hash')]);
    const b = space(withChange(spec, recontact));
    expect(b.best.filter(d => d.v.bill === b.par).map(d => d.p)).toEqual([design('pickup', 'timew', 'bq', 'detenc')]);
  });
});
