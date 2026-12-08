import { describe, expect, it } from 'vitest';
import { course } from '../content/course';

// A testwise player who always picks the 2nd or 3rd longest label should do no better than chance either:
// across four option exam cases, the right label sits at no length rank more than 35 percent of the time.
describe('length cue across the course', () => {
  it('no length rank holds the right answer in more than 35 percent of four option exam cases', () => {
    const vs = course.units.flatMap(u => u.levels.flatMap(l => l.idea.incidents ?? [])).filter(v => v.exam && !v.also && v.options.length === 4);
    const ranks = [0, 0, 0, 0];
    for (const v of vs) {
      const byLength = [...v.options].sort((a, b) => b.label.length - a.label.length);
      ranks[byLength.findIndex(o => o.id === v.correct)]++;
    }
    expect(vs.length).toBeGreaterThan(60);
    for (const r of ranks) expect(r / vs.length).toBeLessThanOrEqual(0.35);
  });
});
