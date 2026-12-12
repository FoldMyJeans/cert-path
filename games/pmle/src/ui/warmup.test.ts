import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { course } from '../content/course';
import { AttemptBeat } from './Beats';

// Owner note, round 3: a page dumps too much at once. A Try it with a warm up (here level 1's sort) showed the sort,
// the ask and every option together. The warm up now comes first on its own, then the ask and the options.
describe('a Try it warm up comes before the pick', () => {
  const level = course.units[0].levels[0];
  const a = level.idea.attempt;
  const render = (first?: string) => renderToStaticMarkup(createElement(AttemptBeat, { a, qkey: level.idea.id, onDone: () => {}, first }));
  it('level 1 has a warm up', () => expect(a.play?.kind).toBe('sort'));
  it('opens on the warm up alone', () => {
    const html = render();
    expect(html).toContain('Next: make your pick');
    expect(html).not.toContain(a.ask.replace(/'/g, '&#x27;'));
    for (const o of a.options) expect(html).not.toContain(o.label);
    expect(html).not.toContain('>Run it<');
  });
  it('a run already made opens with the ask and the pick shown', () => {
    const html = render(a.correct);
    expect(html).not.toContain('Next: make your pick');
    expect(html).toContain(a.options.find(o => o.id === a.correct)!.label);
  });
});

describe('every level with a warm up shows it alone first', () => {
  for (const unit of course.units) for (const level of unit.levels) {
    const a = level.idea.attempt;
    if (!a.play || !['sort', 'order', 'spot'].includes(a.play.kind)) continue;
    it(level.id, () => {
      const html = renderToStaticMarkup(createElement(AttemptBeat, { a, qkey: a.key ?? level.idea.id, onDone: () => {} }));
      expect(html).toContain('Next: make your pick');
      expect(html).not.toContain('>Run it<');
    });
  }
});
