import { describe, expect, it } from 'vitest';
import { choose, throwsLocked } from './builder';
import { isThrow, MIN_THROW } from './fling';

// Round 3, note 6: tapping "Threshold read off ML.ROC_CURVE" again cleared a launch that had passed, and a stray drag
// could throw a part out. A tap on the part already picked keeps it; only Delete, a real throw or Clear all remove.

describe('the launch builder keeps a part unless it is removed on purpose', () => {
  const picks = { model: 'trees', feat: 'transform', cut: 'curve', score: 'quarter' };

  it('a tap on the option already in the slot changes nothing', () => {
    expect(choose(picks, 'cut', 'curve')).toBeNull();
  });

  it('a tap on another option replaces the part, and only that part', () => {
    expect(choose(picks, 'cut', 'half')).toEqual({ ...picks, cut: 'half' });
    expect(choose({ ...picks, cut: null }, 'cut', 'curve')).toEqual(picks);
  });

  it('a launch that passed every check locks throws while it is on screen', () => {
    expect(throwsLocked({ passed: 3, total: 3 })).toBe(true);
    expect(throwsLocked({ passed: 2, total: 3 })).toBe(false);
    expect(throwsLocked(null)).toBe(false);
  });

  it('a short drag never removes a part, however fast', () => {
    expect(isThrow(30, 3, 120)).toBe(false);
    expect(isThrow(-(MIN_THROW - 1), -3, 120)).toBe(false);
  });

  it('a long enough drag removes it: past half its width, or fast the way it went', () => {
    expect(isThrow(MIN_THROW + 6, 1, 120)).toBe(true);
    expect(isThrow(-(MIN_THROW + 6), -1, 120)).toBe(true);
    expect(isThrow(100, 0.1, 200)).toBe(true);
    expect(isThrow(80, 0.1, 200)).toBe(false);
    expect(isThrow(80, -1, 400)).toBe(false);
  });
});
