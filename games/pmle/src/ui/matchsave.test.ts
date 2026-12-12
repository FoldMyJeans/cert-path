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

  it('opens with the trap check locked and its result shown', () => {
    const back = parseSave(JSON.stringify(saveLevelStep(fresh(), step)))!;
    const html = render(levelStep(back, level.id)!);
    // Level 3 of the course is an exam check: every option is locked, the right one marked, and no Check to press again.
    const opts = [...html.matchAll(/<button[^>]*role="radio"[^>]*>/g)].map(m => m[0]);
    expect(opts.length).toBe(4);
    expect(opts.every(b => b.includes('disabled'))).toBe(true);
    expect(html).not.toContain('>Check<');
    expect(html).toContain('data-state="right"');
    expect(html).toContain('The trap:');
    // The Done step shows one part at a time: the answered check offers the next part, the idea said right.
    expect(html).toContain('Next: the idea, said right');
  });

  it('asks the exam check before showing the idea', () => {
    const html = render({ ...step, matchPick: undefined, match: undefined });
    expect(html).toContain('Exam check');
    expect(html).toContain('>Check<');
    expect(html).not.toContain('The trap:');
    expect(html).not.toContain('The idea, said right');
    expect(html).not.toContain('Next: the idea');
  });

  it('1 level in 3 asks true or false instead, the first level included', () => {
    const l0 = unit.levels[0];
    const html = renderToStaticMarkup(createElement(LevelScreen, {
      unit, level: l0, incident: null, done: [], resume: { ...step, levelId: l0.id, matchPick: undefined, match: undefined }, onIncident: () => {}, onFinish: () => {}, onLeave: () => {},
    }));
    expect(html).toContain('Tap True or False for each.');
    expect([...html.matchAll(/>True</g)].length).toBe(3);
  });
});

// Owner note, round 3: one Done screen stacked about 10 blocks with no order. It now comes in 4 parts, one at a time.
describe('the Done step shows one part at a time', () => {
  const unit = course.units[0];
  const level = unit.levels[0];
  const html = renderToStaticMarkup(createElement(LevelScreen, {
    unit, level, incident: null, done: [], resume: { levelId: level.id, beat: 'done', incident: false, ms: 60_000, attemptPick: 'classify', attemptCorrect: true },
    onIncident: () => {}, onFinish: () => {}, onLeave: () => {},
  }));
  it('opens on the result only', () => {
    expect(html).toContain('What you built');
    expect(html).toContain('1 of 4');
    expect(html).toContain('Next: say why it worked');
    for (const later of ['Tap True or False', 'Exam check', 'The idea, said right', 'Say it at work', 'Checked against', 'Next level', '>Continue<']) expect(html).not.toContain(later);
  });
});

describe('every level\'s Done step opens on the result only', () => {
  for (const unit of course.units) for (const level of unit.levels) {
    it(level.id, () => {
      const html = renderToStaticMarkup(createElement(LevelScreen, {
        unit, level, incident: null, done: [], resume: { levelId: level.id, beat: 'done', incident: false, ms: 60_000, attemptPick: level.idea.attempt.correct, attemptCorrect: true },
        onIncident: () => {}, onFinish: () => {}, onLeave: () => {},
      }));
      expect(html).toContain('1 of 4');
      for (const later of ['Tap True or False', 'Exam check', 'The idea, said right', 'Say it at work', 'Checked against', 'Next level', '>Continue<']) expect(html, later).not.toContain(later);
    });
  }
});
