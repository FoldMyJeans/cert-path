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
