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
