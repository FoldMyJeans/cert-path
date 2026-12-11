import { describe, expect, it } from 'vitest';
import { place } from './launch';

describe('choosing a part', () => {
  it('keeps a part that is chosen again', () => {
    const p = place({ a: null, b: 'x' }, 'a', 'one');
    expect(place(p, 'a', 'one')).toEqual({ a: 'one', b: 'x' });
  });
  it('never clears another slot', () => {
    expect(place({ a: 'one', b: 'x' }, 'b', 'y')).toEqual({ a: 'one', b: 'y' });
  });
});
