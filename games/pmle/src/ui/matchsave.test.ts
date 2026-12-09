import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { course } from '../content/course';
import { fresh, levelStep, saveLevelStep, type LevelProgress } from '../engine/game';
import { parseSave } from '../engine/store';
import { LevelScreen } from './Level';

// The idea check on the Done step is graded, so a confirmed pick is saved and comes back locked after a reload.
describe('the idea check pick survives a reload', () => {
  const unit = course.units[0];
  const level = unit.levels[2];
  const step: LevelProgress = { levelId: level.id, beat: 'done', incident: false, ms: 60_000, attemptPick: 'x', attemptCorrect: true, clueScore: [3, 4], said: 'keep the numbers from training', compared: true, matchPick: -1, match: 'no' };
  const render = (p: LevelProgress) => renderToStaticMarkup(createElement(LevelScreen, {
    unit, level, incident: null, done: [], resume: p, onIncident: () => {}, onFinish: () => {}, onLeave: () => {},
  }));

  it('keeps the pick and its result through the save', () => {
    const back = parseSave(JSON.stringify(saveLevelStep(fresh(), step)))!;
    expect(levelStep(back, level.id)).toEqual(step);
  });

  it('drops a pick without its result, so nothing half graded is restored', () => {
    const back = parseSave(JSON.stringify({ ...fresh(), inLevel: { ...step, match: 'maybe' } }))!;
    expect(back.inLevel?.matchPick).toBeUndefined();
    expect(back.inLevel?.match).toBeUndefined();
  });

  it('opens with the pick locked and its result shown', () => {
    const back = parseSave(JSON.stringify(saveLevelStep(fresh(), step)))!;
    const html = render(levelStep(back, level.id)!);
    // Every choice is disabled, the saved one is still pressed, and there is no button to confirm again.
    const opts = [...html.matchAll(/<button[^>]*class="opt"[^>]*>/g)].map(m => m[0]);
    expect(opts.length).toBeGreaterThanOrEqual(3);
    expect(opts.every(b => b.includes('disabled'))).toBe(true);
    expect(opts.filter(b => b.includes('aria-pressed="true"'))).toHaveLength(1);
    expect(opts[opts.length - 1]).toContain('aria-pressed="true"');
    expect(html).not.toContain('That is my pick');
    // The answer to the level's own question, then the idea behind it.
    expect(html).toContain('The answer');
    expect(html).toContain('The idea behind it');
    // The near miss is shown only after the pick, with why it is wrong.
    expect(html).toContain('A close version that is wrong');
    expect(html).toContain('Why it is wrong:');
  });

  it('never offers the near miss as a choice before the pick', () => {
    const html = render({ ...step, matchPick: undefined, match: undefined });
    expect(html).toContain('That is my pick');
    expect(html).not.toContain('A close version that is wrong');
    const opts = [...html.matchAll(/<button[^>]*class="opt"[^>]*>([\s\S]*?)<\/button>/g)].map(m => m[1]);
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // The options are the level's own answers to its question, not the idea.
    expect(opts.some(o => o.includes(esc(level.reflectOptions!.right)))).toBe(true);
    expect(opts.some(o => o.includes(esc(level.idea.nearMiss)))).toBe(false);
  });
});
