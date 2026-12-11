import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { story, costEnding } from '../content/story';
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

  it('every launch puts one model live under a numbered kicker, and the turn lands at the end of unit 3', () => {
    expect(course.units.length).toBe(6);
    course.units.forEach((u, i) => { expect(u.condition, u.id).toBeTruthy(); expect(u.launch.kicker, u.id).toMatch(new RegExp(`^Model ${i + 1} of 6`)); });
    expect(course.units[2].closing?.text).toMatch(/wrong for 3 weeks/);
    expect(course.units[3].clock).toMatch(/Weeks 8/);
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
    for (const who of ['quality', 'speed', 'cost', 'risk']) expect(voices.has(who as Line['by'])).toBe(true);
  });

  it('the finance partner\'s ending line follows the player\'s own launches', () => {
    expect(costEnding(6, 6)).toMatch(/all at par/);
    expect(costEnding(0, 6)).toMatch(/None at par/);
    expect(costEnding(3, 6)).toBe('6 launches, 3 at par. I am still reading your bills. Fewer of them.');
  });
});
