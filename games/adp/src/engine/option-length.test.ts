import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { levelsOf } from './course';

// The right answer must not be findable by its length: a beginner who picks the longest, most specific
// option should do no better than chance. (Round 1, opus-learning finding 3.)
const items = levelsOf(course).flatMap(l => [{ id: `${l.id}:try`, ...l.idea.attempt }, ...l.idea.incidents]);
const ratio = (it: (typeof items)[number]) => {
  const c = it.options.find(o => o.id === it.correct)!.label.length;
  return c / Math.max(...it.options.filter(o => o.id !== it.correct).map(o => o.label.length));
};

describe('option length gives nothing away', () => {
  it('the right option is the longest in no more than 40% of questions', () => {
    const longest = items.filter(it => ratio(it) > 1).length;
    expect(longest / items.length).toBeLessThanOrEqual(0.4);
  });
  it('no right option is more than 1.3 times the longest wrong one', () => {
    expect(items.filter(it => ratio(it) > 1.3).map(it => `${it.id} ${ratio(it).toFixed(2)}`)).toEqual([]);
  });
});
