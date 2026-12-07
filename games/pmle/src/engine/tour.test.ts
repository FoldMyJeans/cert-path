import { describe, expect, it } from 'vitest';
import { bestLine, guessParcels, lineRule, machineRounds, newParcels, right, trainParcels, wigglyRule } from '../content/tour';

// The tour quotes these counts, and the copy is written around them. If the rows change, the story must too.
describe('tour: How a model learns', () => {
  it('six parcels to guess, long trips mostly late', () => {
    expect(guessParcels.length).toBe(6);
    expect(guessParcels.filter(p => p.late).every(p => p.km > 30)).toBe(true);
  });
  it('the best straight line gets 6 of 8: two parcels break the pattern', () => {
    expect(trainParcels.length).toBe(8);
    expect(bestLine(trainParcels).score).toBe(6);
    expect(right(lineRule(42), trainParcels)).toBeLessThan(6);
  });
  it('the wiggly rule gets 8 of 8 on the past and 3 of 8 on new parcels', () => {
    expect(right(wigglyRule, trainParcels)).toBe(8);
    expect(right(wigglyRule, newParcels)).toBe(3);
  });
  it('whichever best line the player found, it beats the wiggly rule on new parcels', () => {
    for (const c of bestLine(trainParcels).cuts) expect(right(lineRule(c), newParcels), `cut ${c}`).toBeGreaterThan(3);
  });
  it('no best line scores higher on new parcels than on the past ones', () => {
    for (const c of bestLine(trainParcels).cuts) expect(right(lineRule(c), newParcels), `cut ${c}`).toBeLessThanOrEqual(6);
  });
  it('the machine\'s error falls, and it learned an earlier cut for rain', () => {
    const m = machineRounds();
    expect(m.wrong[0]).toBeGreaterThan(m.wrong[m.wrong.length - 1]);
    for (let i = 1; i < m.wrong.length; i++) expect(m.wrong[i]).toBeLessThanOrEqual(m.wrong[i - 1]);
    expect(m.cutRain).toBeLessThan(m.cutDry);
  });
});
