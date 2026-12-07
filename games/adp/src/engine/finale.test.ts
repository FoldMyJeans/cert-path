import { describe, expect, it } from 'vitest';
import { verdict } from '../ui/Finale';

const all = (passed: boolean[]) => passed.map((p, i) => ({ place: `P${i}`, passed: p, line: '' }));

describe('hearing day', () => {
  it('renews for three years only when every launch passes and the morning held', () => {
    expect(verdict(all([true, true, true, true]), 4, 4)).toBe('renewed');
    expect(verdict(all([true, true, true, true]), 3, 4)).toBe('renewed');
  });
  it('renews for one year when the system passes but the morning shift went badly', () => {
    expect(verdict(all([true, true, true, true]), 2, 4)).toBe('year');
  });
  it('puts the contract on probation while any launch fails a check, however the morning went', () => {
    expect(verdict(all([true, false, true, true]), 4, 4)).toBe('probation');
  });
});
