import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { course } from '../content/course';
import { fresh, levelStep, saveLevelStep, type LevelProgress } from '../engine/game';
import { parseSave } from '../engine/store';
import { LevelScreen } from './Level';

// The near miss check on the Done step is graded, so its result is saved and comes back locked after a reload.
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

  it('opens with the near miss check locked and its result shown', () => {
    const back = parseSave(JSON.stringify(saveLevelStep(fresh(), step)))!;
    const html = render(levelStep(back, level.id)!);
    // Every word of the near miss is a disabled button, and there is no Check to press again.
    const words = [...html.matchAll(/<button[^>]*aria-pressed[^>]*>/g)].map(m => m[0]);
    expect(words.length).toBe(level.idea.nearMiss.split(' ').length);
    expect(words.every(b => b.includes('disabled'))).toBe(true);
    expect(html).not.toContain('>Check<');
    // The changed words are marked, with why it is wrong, then the idea said right.
    expect(html).toContain('data-state="right"');
    expect(html).toContain('Why it is wrong:');
    expect(html).toContain('The idea, said right');
  });

  it('asks for the wrong words before showing the idea', () => {
    const html = render({ ...step, matchPick: undefined, match: undefined });
    expect(html).toContain('Which words?');
    expect(html).toContain('>Check<');
    expect(html).not.toContain('Why it is wrong:');
    expect(html).not.toContain('The idea, said right');
  });
});
