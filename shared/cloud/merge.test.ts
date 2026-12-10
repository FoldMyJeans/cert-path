import { describe, expect, it } from 'vitest';
import { pickWinner, type SaveCopy } from './merge';

const copy = (score: number, updatedAtMs: number): SaveCopy => ({ save: JSON.stringify({ score }), score, updatedAtMs });

describe('pickWinner', () => {
  it('the higher score wins, whatever the time', () => {
    expect(pickWinner(copy(5, 100), copy(3, 900))).toBe('local');
    expect(pickWinner(copy(3, 900), copy(5, 100))).toBe('cloud');
  });

  it('a tie in score goes to the newer copy', () => {
    expect(pickWinner(copy(4, 200), copy(4, 100))).toBe('local');
    expect(pickWinner(copy(4, 100), copy(4, 200))).toBe('cloud');
  });

  it('a full tie keeps the local copy, so the game does not reload', () => {
    expect(pickWinner(copy(4, 100), copy(4, 100))).toBe('local');
  });

  it('a missing side loses', () => {
    expect(pickWinner(copy(0, 0), null)).toBe('local');
    expect(pickWinner(null, copy(0, 0))).toBe('cloud');
  });

  it('nothing on either side picks nothing', () => {
    expect(pickWinner(null, null)).toBeNull();
  });
});
