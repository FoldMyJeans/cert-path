import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { course } from '../content/course';
import { fresh, finishLevel, pitchMock, type GameState } from '../engine/game';
import { levelsOf } from '../engine/course';
import { Ending } from './Ending';
import { PracticeEntry, ReadinessMeter } from './Readiness';

const now = new Date('2026-12-07T10:00:00');
const learnedAll = (): GameState => ({ ...levelsOf(course).reduce((s, l) => finishLevel(s, now, l.id, l.idea.id, true, 3, 3, 6), fresh()), onboarded: true });
const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

describe('the practice check is always in view', () => {
  it('says what opens it while locked, pitches once when open, then stays plain', () => {
    const noop = () => {};
    expect(html(createElement(PracticeEntry, { s: fresh(), course, onMock: noop }))).toContain('opens once you have learned');
    const open = learnedAll();
    expect(html(createElement(PracticeEntry, { s: open, course, onMock: noop }))).toContain('It just opened.');
    const seen = html(createElement(PracticeEntry, { s: pitchMock(open), course, onMock: noop }));
    expect(seen).not.toContain('It just opened.');
    expect(seen).toContain('Take a practice check');
  });
  it('calls the meter practice readiness, never an exam score', () => {
    const out = html(createElement(ReadinessMeter, { s: learnedAll(), course, now, onMock: () => {} }));
    expect(out).toContain('Practice readiness');
    expect(out).toContain('Not an exam score');
    expect(out).not.toMatch(/predicted score|official/i);
  });
  it('the ending offers the full practice check as the next step', () => {
    const out = html(createElement(Ending, { s: learnedAll(), course, due: 0, onShift: () => {}, onPath: () => {}, onMock: () => {} }));
    expect(out).toContain('Start the full practice check');
  });
});
