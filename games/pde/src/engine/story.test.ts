import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { story, priyaEnding } from '../content/story';
import type { Line } from './types';

const words = (t: string) => t.trim().split(/\s+/).length;
const allLines = (): [string, Line][] => [
  ...course.units.flatMap(u => [
    [`${u.id} opening`, u.opening!] as [string, Line],
    ...(u.closing ? [[`${u.id} closing`, u.closing] as [string, Line]] : []),
    [`${u.id} launch line`, { by: u.launchBy!, text: u.launchLine }] as [string, Line],
    ...u.levels.map(l => [`${l.id} after`, l.after!] as [string, Line]),
  ]),
  ...story.ending.lines.map(l => ['ending', l] as [string, Line]),
];

describe('story', () => {
  it('every unit has a clock, an opening and a launch voice, and every level a line for after it', () => {
    for (const u of course.units) {
      expect(u.clock, u.id).toBeTruthy();
      expect(u.opening, u.id).toBeTruthy();
      expect(u.launchBy, u.id).toBeTruthy();
      for (const l of u.levels) expect(l.after, l.id).toBeTruthy();
    }
  });

  it('the four Freight launches are the bank\'s four conditions, and the last launch is the move', () => {
    const withCondition = course.units.filter(u => u.condition);
    expect(withCondition.length).toBe(4);
    expect(withCondition.every(u => u.closing)).toBe(true);
    expect(course.units[course.units.length - 1].condition).toBeUndefined();
    expect(course.units.map(u => u.launch.kicker).filter(k => k.startsWith('Bank condition')).length).toBe(4);
  });

  it('beats stay short, use no dashes, and no line repeats', () => {
    const seen = new Set<string>();
    for (const [where, l] of allLines()) {
      if (l.text === '{par}') continue;
      expect(words(l.text), where).toBeLessThanOrEqual(32);
      expect(l.text, where).not.toMatch(/[‒-―]| - /);
      expect(seen.has(l.text), `${where} repeats`).toBe(false);
      seen.add(l.text);
    }
    expect(words(story.premise)).toBeLessThanOrEqual(50);
  });

  it('each cast member opens or closes at least one unit, so no one voice carries the story', () => {
    const voices = new Set(course.units.flatMap(u => [u.opening!.by, u.closing?.by, u.launchBy]).filter(Boolean));
    for (const who of ['dana', 'priya', 'theo']) expect(voices.has(who as Line['by'])).toBe(true);
  });

  it('Priya\'s ending line follows the player\'s own launches', () => {
    expect(priyaEnding(5, 5)).toMatch(/all at par/);
    expect(priyaEnding(0, 5)).toMatch(/None at par/);
    expect(priyaEnding(3, 5)).toBe('Five launches, three at par. I am still reading your bills. Fewer of them.');
  });
});
