import { describe, expect, it } from 'vitest';
import { parseSave, RETIRED_CHANGE_ORDERS } from './store';
import { fresh, rec } from './game';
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

describe('change orders that changed their ids', () => {
  const rows = (tries: number) => ({ first: null, firstPassed: 1, firstBill: null, last: null, best: null, bestPassed: 2, tries, total: 4, cleared: false, par: false });
  const ids = new Set(course.units.flatMap(u => (u.changes ?? []).map(c => `${u.id}:${c.id}`)));

  it('no retired id is a live change order, and the live replacements exist', () => {
    for (const k of RETIRED_CHANGE_ORDERS) expect(ids.has(k), k).toBe(false);
    for (const k of ['lowcode:email', 'pipeline:saturday', 'pipeline:contract']) expect(ids.has(k), k).toBe(true);
  });

  it('drops an old save\'s records for the replaced orders and keeps every other record', () => {
    const old = { ...fresh(), launches: {
      lowcode: rows(3), 'lowcode:calls': rows(2), 'lowcode:email': rows(1),
      pipeline: rows(4), 'pipeline:spring': rows(2), 'pipeline:export': rows(1), 'pipeline:saturday': rows(5),
    } };
    const s = parseSave(JSON.stringify(old))!;
    expect(Object.keys(s.launches).sort()).toEqual(['lowcode', 'lowcode:email', 'pipeline', 'pipeline:saturday']);
    // The unit's own launch is untouched, and a dropped order reads as not tried.
    expect(rec(s, 'lowcode').tries).toBe(3);
    expect(rec(s, 'lowcode:calls').tries).toBe(0);
    expect(rec(s, 'pipeline:spring').tries).toBe(0);
    // The save is still a usable one: nothing else was lost.
    expect(parseSave(JSON.stringify(s))!.launches).toEqual(s.launches);
  });
});
