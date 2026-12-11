import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { course } from '../content/course';
import { enumerate, withChange } from './launch';
import { CurveRows } from '../ui/Launch';

// Round 3, notes 4 and 5: a threshold was picked by guessing, since the builder showed only the targets. A launch part
// that chooses a threshold shows the curve rows it is read from, built from the numbers the judge scores.

const thresholdColumn = (u: (typeof course.units)[number]) =>
  u.launch.columns.find(c => c.options.some(o => /threshold/i.test(`${o.name} ${o.desc}`)))?.key;

describe('the curve a threshold is read from', () => {
  it('every launch part that sets a threshold has its curve rows', () => {
    const missing = course.units.filter(u => thresholdColumn(u) && u.launch.curve?.column !== thresholdColumn(u)).map(u => u.id);
    expect(missing).toEqual([]);
    expect(course.units.filter(u => u.launch.curve).map(u => u.id)).toContain('lowcode');
  });

  it('each row matches what the judge scores for that threshold: caught, and flags real as caught over flagged', () => {
    const u = course.units.find(x => x.id === 'lowcode')!;
    const spec = u.launch, cut = spec.curve!.column;
    const order = ['half', 'curve', 'low', 'weights'];
    let checked = 0;
    for (const d of enumerate(spec)) {
      const t = spec.curve!.table(d.p);
      if (!t) continue;
      expect(t.rows.map(r => r.length)).toEqual(order.map(() => 3));
      order.forEach((id, i) => {
        const v = spec.judge({ ...d.p, [cut]: id });
        const why = v.marks.quality!.why;
        const [, returns, flagged] = t.rows[i] as [string, number, number];
        const caught = Number(why.match(/Caught (\d+) of 100/)![1]);
        expect(returns).toBe(caught * 4);
        const real = why.match(/(\d+) of (?:every )?100 flags real/);
        if (real) expect(Math.round((100 * returns) / flagged)).toBe(Number(real[1]));
        checked++;
      });
    }
    expect(checked).toBeGreaterThan(20);
  });

  it('says which parts to pick first until the model has a curve, and keeps it under a change order', () => {
    const u = course.units.find(x => x.id === 'lowcode')!;
    expect(u.launch.curve!.table({})).toBeNull();
    const html = renderToStaticMarkup(createElement(CurveRows, { spec: u.launch, picks: {} }));
    expect(html).toContain('Pick what the model answers');
    const p = { model: 'logreg', feat: 'transform' };
    const shown = renderToStaticMarkup(createElement(CurveRows, { spec: withChange(u.launch, u.changes![1]), picks: p }));
    expect(shown).toContain('ML.ROC_CURVE');
    expect(shown).toContain('929');
  });
});
