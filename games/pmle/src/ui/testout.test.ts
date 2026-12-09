import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { fresh, finishLevel } from '../engine/game';
import { parseSave } from '../engine/store';
import { testOutCases } from './TestOut';

describe('test out', () => {
  const level = course.units[0].levels[0];
  const now = new Date('2026-12-09T12:00:00Z');

  it('offers exactly 2 exam cases, or none when the idea has fewer than 2', () => {
    for (const l of course.units.flatMap(u => u.levels)) {
      const n = l.idea.incidents.filter(v => v.exam).length;
      const cases = testOutCases(l);
      expect(cases.length).toBe(n >= 2 ? 2 : 0);
      expect(cases.every(v => v.exam)).toBe(true);
    }
  });

  it('a pass counts the level done, learns the idea as Good, logs level.testout and survives a save', () => {
    const s = finishLevel(fresh(), now, level.id, level.idea.id, true, 0, 0, 2, 'testout');
    expect(s.levelsDone).toContain(level.id);
    expect(s.testedOut).toEqual([level.id]);
    expect(s.memories.map(m => m.ideaId)).toContain(level.idea.id);
    expect(s.memories[0].card.due.getTime()).toBeGreaterThan(now.getTime() + 86_400_000 - 1);
    expect(s.events.map(e => e.kind)).toEqual(expect.arrayContaining(['level.testout', 'level.done']));
    expect(parseSave(JSON.stringify(s))!.testedOut).toEqual([level.id]);
  });
});
