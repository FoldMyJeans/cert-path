import { describe, expect, it } from 'vitest';
import { parseSave } from './store';
import { onCallQueue } from './oncall';
import { course } from '../content/course';

describe('save repair', () => {
  it('drops malformed entries instead of crashing later', () => {
    const bad = '{"version":1,"seat":"zzz","onboarded":true,"levelsDone":[{"id":"zzz"},null,5,"lowcode-1"],"memories":[{"ideaId":"x"},null],"launches":{"lowcode":{"tries":"many"},"nope":1},"days":[1,2],"freezes":1,"examDay":null,"examOutcome":null,"motion":"system","sound":false,"minutes":{},"events":[]}';
    const s = parseSave(bad)!;
    expect(s.seat).toBeNull();
    expect(s.levelsDone).toEqual(['lowcode-1']);
    expect(s.memories).toEqual([]);
    expect(s.launches).toEqual({});
    expect(s.days).toEqual([]);
    expect(() => onCallQueue(s, course, new Date())).not.toThrow();
  });
  it('reads nothing from text that is not a save', () => {
    expect(parseSave('{not json')).toBeNull();
    expect(parseSave('null')).toBeNull();
  });
});

describe('keeping the save', () => {
  it('says so when storage is full or missing, and when it worked', async () => {
    const { save, KEY } = await import('./store');
    const { fresh } = await import('./game');
    const g = globalThis as { localStorage?: unknown };
    const old = g.localStorage;
    try {
      g.localStorage = undefined;
      expect(save(fresh())).toBe(false);
      g.localStorage = { setItem() { throw new Error('QuotaExceededError'); } };
      expect(save(fresh())).toBe(false);
      const m = new Map<string, string>();
      g.localStorage = { setItem: (k: string, v: string) => { m.set(k, v); } };
      expect(save(fresh())).toBe(true);
      expect(m.has(KEY)).toBe(true);
    } finally { g.localStorage = old; }
  });
  it('treats a save from a newer version as unreadable, not as a fresh one', () => {
    expect(parseSave('{"version":2,"levelsDone":[]}')).toBeNull();
  });
});
