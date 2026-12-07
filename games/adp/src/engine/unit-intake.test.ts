import { describe, expect, it } from 'vitest';
import { intake } from '../content/intake';
import { factsIntake } from '../content/facts-intake';
import { tourFacts, nameFacts } from '../content/facts';
import { contentGates } from './gates';
import { space, swaps, withChange } from './launch';

contentGates(intake, [...tourFacts, ...nameFacts, ...factsIntake]);

describe('intake launch', () => {
  const spec = intake.launch;
  const sp = space(spec);
  const par = { move: 'bqdts', format: 'avro', clean: 'sql', check: 'scan' };

  it('pins the design space and par', () => {
    expect(sp.all.length).toBe(192);
    expect(sp.best.length).toBe(2);
    expect(sp.par).toBe(75);
    expect(sp.best.filter(d => d.v.bill === sp.par).map(d => d.p)).toEqual([par]);
    expect(sp.best.map(d => d.v.bill).sort((a, b) => a - b)).toEqual([75, 90]);
    // Data Fusion's instance bills all month, so it can never fit Bea's budget.
    expect(sp.best.some(d => d.p.clean === 'fusion')).toBe(false);
  });

  it('every runner up differs from par in two or more parts', () => {
    for (const d of sp.best.filter(d => d.v.bill !== sp.par)) expect(swaps(spec, d.p, par), JSON.stringify(d.p)).toBeGreaterThanOrEqual(2);
  });

  it('coupling: the cleaning step must read what the way in leaves', () => {
    expect(spec.judge({ ...par, move: 'sts' }).marks.ines?.ok).toBe(false);
    expect(spec.judge({ ...par, clean: 'fusion' }).marks.ines?.ok).toBe(false);
    expect(spec.judge({ ...par, move: 'sts', clean: 'fusion' }).marks.ines?.ok).toBe(true);
  });

  it('a mark lists every reason its owner fails', () => {
    const v = spec.judge({ move: 'script', format: 'csv', clean: 'dataflow', check: 'eyes' });
    expect(v.marks.ines?.why.split('. ').length).toBeGreaterThanOrEqual(3);
    expect(v.marks.nell?.why).toMatch(/office PC[\s\S]*Dataflow[\s\S]*Gus/);
  });

  it('change order: the auditor moves par to the kept files', () => {
    const c = withChange(spec, intake.changes![0]);
    const cs = space(c);
    expect(cs.best.length).toBe(1);
    expect(cs.par).toBe(90);
  });
});
