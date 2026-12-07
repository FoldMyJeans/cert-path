import { describe, expect, it } from 'vitest';
import { intake } from '../content/intake';
import { factsIntake } from '../content/facts-intake';
import { tourFacts, nameFacts } from '../content/facts';
import { contentGates } from './gates';
import { space } from './launch';

contentGates(intake, [...tourFacts, ...nameFacts, ...factsIntake]);

describe('intake launch', () => {
  it('pins the design space and par', () => {
    const sp = space(intake.launch);
    expect(sp.all.length).toBe(192);
    expect(sp.best.length).toBe(2);
    expect(sp.par).toBe(75);
    expect(sp.best.filter(d => d.v.bill === sp.par).map(d => d.p)).toEqual([{ move: 'bqdts', format: 'avro', clean: 'sql', check: 'scan' }]);
  });
});
