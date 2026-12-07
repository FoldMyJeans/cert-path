import { describe, expect, it } from 'vitest';
import { pipeline } from '../content/pipeline';
import { nameFacts } from '../content/facts';
import { factsPipeline } from '../content/facts-pipeline';
import { contentGates } from './gates';
import { score, space, withChange } from './launch';

contentGates(pipeline, [...nameFacts, ...factsPipeline]);

const spec = pipeline.launch;
const sp = space(spec);
const design = (orch: string, data: string, gate: string, trigger: string, ship: string) => ({ orch, data, gate, trigger, ship });
const PAR = design('kfp', 'mature', 'eval', 'weekly', 'cloudbuild');
const check = (p: Record<string, string>, owner: string) => score(spec, sp, p).checks.find(c => c.owner === owner)!.ok;

describe('pipeline launch: Market returns model, rebuilt', () => {
  it('has 552 designs, 8 pass, and par is Pipelines, final labels, the gate, weekly and tested builds at $215', () => {
    expect(sp.all.length).toBe(552);
    expect(sp.best.length).toBe(8);
    expect(sp.par).toBe(215);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual(PAR);
  });

  it('the level answers pass above par: both checks with a drift trigger, and an Airflow DAG', () => {
    const lv = score(spec, sp, design('kfp', 'mature', 'both', 'drift', 'cloudbuild'));
    expect(lv.passed).toBe(lv.total);
    expect(lv.par).toBe(false);
    expect(lv.v.bill).toBe(260);
    const af = score(spec, sp, { ...PAR, orch: 'airflow' });
    expect(af.passed).toBe(af.total);
    expect(af.v.bill).toBe(405);
  });

  it('traps: rows up to yesterday fail quality, a quality trigger fails speed, untested builds fail the job, data checks alone fail quality', () => {
    expect(check({ ...PAR, data: 'all' }, 'quality')).toBe(false);
    expect(check({ ...PAR, trigger: 'quality' }, 'speed')).toBe(false);
    expect(check({ ...PAR, ship: 'cdonly' }, 'job')).toBe(false);
    expect(check({ ...PAR, gate: 'data' }, 'quality')).toBe(false);
  });

  it('change orders move par: the spring sale to a drift trigger, the broken export to both checks', () => {
    const [spring, exportCo] = pipeline.changes!;
    const s = space(withChange(spec, spring));
    expect(s.best.filter(d => d.v.bill === s.par).map(d => d.p)).toEqual([design('kfp', 'mature', 'eval', 'drift', 'cloudbuild')]);
    const x = space(withChange(spec, exportCo));
    expect(x.best.filter(d => d.v.bill === x.par).map(d => d.p)).toEqual([design('kfp', 'mature', 'both', 'weekly', 'cloudbuild')]);
  });
});
