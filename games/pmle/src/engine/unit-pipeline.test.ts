import { describe, expect, it } from 'vitest';
import { pipeline } from '../content/pipeline';
import { nameFacts } from '../content/facts';
import { factsPipeline } from '../content/facts-pipeline';
import { contentGates } from './gates';
import { parWhy, score, space, withChange } from './launch';

contentGates(pipeline, [...nameFacts, ...factsPipeline]);

const spec = pipeline.launch;
const sp = space(spec);
const design = (orch: string, data: string, gate: string, trigger: string, ship: string) => ({ orch, data, gate, trigger, ship });
const PAR = design('kfp', 'mature', 'both', 'drift', 'cloudbuild');
const check = (p: Record<string, string>, owner: string) => score(spec, sp, p).checks.find(c => c.owner === owner)!.ok;

describe('pipeline launch: Market returns model, rebuilt', () => {
  it('has 552 designs, 8 pass, and par is Pipelines, final labels, data checks and the gate, a drift trigger and tested builds at $260', () => {
    expect(sp.all.length).toBe(552);
    expect(sp.best.length).toBe(8);
    expect(sp.par).toBe(260);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual(PAR);
  });

  it('par is the level answer: it keeps the data checks U5 L3 taught and the drift trigger U5 L5 taught', () => {
    expect(sp.parDesign!.p.gate).toBe('both');
    expect(sp.parDesign!.p.trigger).toBe('drift');
    const cheap = score(spec, sp, design('kfp', 'mature', 'eval', 'weekly', 'cloudbuild'));
    expect(cheap.passed).toBe(cheap.total);
    expect(cheap.par).toBe(false);
    expect(cheap.v.bill).toBe(215);
    expect(cheap.checks.find(c => c.owner === 'cost')!.why).toContain('Par passes every check for $260, $45 more, and loses $950 a month less to wrong days after a shift and broken exports.');
    expect(spec.cheapHint!(design('kfp', 'mature', 'eval', 'weekly', 'cloudbuild'), sp.par)).toBe(
      'Without data checks, each broken export trains a version on bad rows: 2 a year at $3,000 is $500 a month, against $15 for the checks. '
      + 'A Sunday run leaves the old version scoring 4 days after a shift on average, a drift trigger 3. 1 day at $1,800, 3 times a year, is $450 a month, against $30 for the trigger.');
    expect(parWhy(spec, sp)).toBe('Par keeps Data checks and gate and On drift: $45 more a month than the lowest passing bill, and $950 a month less lost to wrong days after a shift and broken exports.');
    const af = score(spec, sp, { ...PAR, orch: 'airflow' });
    expect(af.passed).toBe(af.total);
    expect(af.v.bill).toBe(450);
    expect(spec.cheapHint!({ ...PAR, orch: 'airflow' }, sp.par)).toContain('$190 less');
  });

  it('traps: rows up to yesterday fail quality, a quality trigger fails speed, untested builds fail the job, data checks alone fail quality', () => {
    expect(check({ ...PAR, data: 'all' }, 'quality')).toBe(false);
    expect(check({ ...PAR, trigger: 'quality' }, 'speed')).toBe(false);
    expect(check({ ...PAR, ship: 'cdonly' }, 'job')).toBe(false);
    expect(check({ ...PAR, gate: 'data' }, 'quality')).toBe(false);
  });

  it('change orders move par: Saturday promotions to the Sunday run, a data contract on the export to the gate alone', () => {
    const [saturday, contract] = pipeline.changes!;
    const s = space(withChange(spec, saturday));
    expect(s.parDesign!.p).toEqual(design('kfp', 'mature', 'both', 'weekly', 'cloudbuild'));
    const x = space(withChange(spec, contract));
    expect(x.parDesign!.p).toEqual(design('kfp', 'mature', 'eval', 'drift', 'cloudbuild'));
  });
});
