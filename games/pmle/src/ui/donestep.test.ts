import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { course } from '../content/course';
import { LevelScreen } from './Level';

// The Done step's optional line is kept per idea on this device, and the next incident of that idea shows it back.
describe('the player\'s own line comes back at the next incident', () => {
  const unit = course.units[0];
  const from = unit.levels[0];
  const level = unit.levels[1];
  const variant = from.idea.incidents[0];
  const store: Record<string, string> = { 'tycho.pmle.said.v1': JSON.stringify({ [from.idea.id]: 'a yes or no per order is classification' }) };
  (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } };
  const render = () => renderToStaticMarkup(createElement(LevelScreen, {
    unit, level, incident: { variant, due: true, fromLevel: from }, done: [from.id],
    resume: { levelId: level.id, beat: 'incident', incident: true, ms: 0 },
    onIncident: () => {}, onFinish: () => {}, onLeave: () => {},
  }));

  it('shows "Last time you said" with the saved line', () => {
    const html = render();
    expect(html).toContain('Last time you said');
    expect(html).toContain('a yes or no per order is classification');
  });

  it('shows nothing when no line was saved for that idea', () => {
    store['tycho.pmle.said.v1'] = '{}';
    expect(render()).not.toContain('Last time you said');
  });
});

// The clue is required for the first two levels of a unit and optional after that: a Skip button shows only from the third.
describe('skipping the clue', () => {
  const unit = course.units[0];
  const at = (n: number) => renderToStaticMarkup(createElement(LevelScreen, {
    unit, level: unit.levels[n], incident: null, done: [],
    resume: { levelId: unit.levels[n].id, beat: 'clue', incident: false, ms: 0, attemptPick: 'x', attemptCorrect: true },
    onIncident: () => {}, onFinish: () => {}, onLeave: () => {},
  }));
  it('shows no Skip on levels 1 and 2', () => {
    expect(at(0)).not.toContain('Skip the clue');
    expect(at(1)).not.toContain('Skip the clue');
  });
  it('shows Skip from level 3 on', () => {
    expect(at(2)).toContain('Skip the clue');
    expect(at(unit.levels.length - 1)).toContain('Skip the clue');
  });
});
