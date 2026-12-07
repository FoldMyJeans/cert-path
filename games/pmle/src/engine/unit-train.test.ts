import { describe, expect, it } from 'vitest';
import { train } from '../content/train';
import { nameFacts } from '../content/facts';
import { factsTrain } from '../content/facts-train';
import { contentGates } from './gates';
import { score, space, withChange } from './launch';
import type { Picks } from './types';

contentGates(train, [...nameFacts, ...factsTrain]);

const dnn = (o: Partial<Picks>): Picks => ({ method: 'dnn', data: 'shards', hardware: 'tpu', tuning: 'bayes', machines: 'spotckpt', ...o });
const PAR = dnn({});

describe('train launch: the level picker', () => {
  const spec = train.launch;
  const sp = space(spec);

  it('has 147 designs, 3 pass, and par is the network on TFRecord shards, tuned 4 at a time, on a TPU slice on Spot with checkpoints', () => {
    expect(sp.all.length).toBe(147);
    expect(sp.best.length).toBe(3);
    expect(sp.par).toBe(1080);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.length).toBe(1);
    expect(atPar[0].p).toEqual(PAR);
  });

  it('the level answers above par pass: four GPUs data parallel, or standard VMs', () => {
    expect(score(spec, sp, dnn({ hardware: 'gpu4dp' })).passed).toBe(4);
    expect(score(spec, sp, dnn({ hardware: 'gpu4dp' })).par).toBe(false);
    expect(score(spec, sp, dnn({ machines: 'standard' })).passed).toBe(4);
    expect(spec.cheapHint!(dnn({ machines: 'standard' }), sp.par)).toMatch(/checkpoint/);
  });

  it('traps fail a named check', () => {
    // All 40 trials at once: fast, but learns nothing between trials.
    expect(spec.judge(dnn({ tuning: 'parallel' })).marks.quality?.ok).toBe(false);
    // Spot without checkpoints: the worst night starts over twice.
    expect(spec.judge(dnn({ machines: 'spot' })).marks.speed?.ok).toBe(false);
    // Model parallel on a model that fits on one GPU: the GPUs take turns.
    expect(spec.judge(dnn({ hardware: 'gpu4mp' })).marks.speed?.ok).toBe(false);
    // One CSV read line by line starves even the TPU.
    expect(spec.judge(dnn({ data: 'csv' })).marks.speed?.ok).toBe(false);
    // Boosted trees, the unit's first answer, fall short on per player lists of numbers.
    expect(spec.judge({ method: 'trees' }).marks.quality?.ok).toBe(false);
  });

  it('a custom operation moves par to four GPUs; a 2:30 refresh moves it to standard VMs', () => {
    const [customop, cutoff] = train.changes!;
    const a = space(withChange(spec, customop));
    expect(a.best.map(d => d.p)).toEqual([dnn({ hardware: 'gpu4dp' })]);
    const b = space(withChange(spec, cutoff));
    expect(b.best.map(d => d.p)).toEqual([dnn({ machines: 'standard' })]);
  });
});
