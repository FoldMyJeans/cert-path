import { describe, expect, it } from 'vitest';
import { checkUsername, cleanStats, dayOf, validGame } from './util';

describe('validGame', () => {
  it('takes 2 to 12 lowercase letters or digits', () => {
    expect(['pde', 'adp', 'pmle', 'ml2', 'ab'].every(validGame)).toBe(true);
    expect(['a', 'PDE', 'pde-2', 'abcdefghijklm', ''].some(validGame)).toBe(false);
  });
});

describe('dayOf', () => {
  it('is the local calendar day', () => {
    expect(dayOf(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(dayOf(new Date(2026, 11, 31, 0, 1))).toBe('2026-12-31');
  });
});

describe('cleanStats', () => {
  it('keeps finite numbers under plain keys', () => {
    expect(cleanStats({ levels: 3, accuracy: 0.8, bad: NaN, inf: Infinity, s: 'x', 'a.b': 1, __x: 1 })).toEqual({ levels: 3, accuracy: 0.8 });
  });
  it('keeps at most 20 keys', () => {
    expect(Object.keys(cleanStats(Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`k${i}`, i]))))).toHaveLength(20);
  });
  it('turns anything else into an empty map', () => {
    expect(cleanStats(undefined)).toEqual({});
    expect(cleanStats(5)).toEqual({});
  });
});

describe('checkUsername', () => {
  it('lowercases and trims', () => {
    expect(checkUsername('  Reza_01 ')).toEqual({ name: 'reza_01' });
  });
  it('says what to fix', () => {
    expect(checkUsername('ab')).toEqual({ error: 'Use at least 3 characters.' });
    expect(checkUsername('a'.repeat(21))).toEqual({ error: 'Use at most 20 characters.' });
    expect(checkUsername('no spaces')).toEqual({ error: 'Use only letters, numbers and underscores.' });
    expect(checkUsername('café')).toEqual({ error: 'Use only letters, numbers and underscores.' });
  });
});
