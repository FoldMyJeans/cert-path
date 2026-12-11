import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import type { Choice } from './types';

// Option length and answer position are checked in tells.test.ts.

describe('no keyword matching passes', () => {
  const stop = new Set('a an the of to on in for and or with its it is are be by from as at that this each every one no not new your their own'.split(' '));
  const words = (s: string) => new Set((s.toLowerCase().match(/[a-z0-9_]+/g) ?? []).filter(w => w.length > 2 && !stop.has(w)));
  const questions = course.units.flatMap(u => u.levels.flatMap(l => [
    { text: `${l.idea.attempt.setup} ${l.idea.attempt.ask}`, idea: l.idea.idea, options: l.idea.attempt.options as Choice[], correct: l.idea.attempt.correct },
    ...l.idea.incidents.map(v => ({ text: `${v.report} ${v.ask}`, idea: l.idea.idea, options: v.options as Choice[], correct: v.correct })),
  ]));
  // A bot that picks the option sharing the most words with a reference text, winning only on a clear top score.
  const bot = (ref: (q: typeof questions[number]) => string) => questions.filter(q => {
    const r = words(ref(q));
    const sc = q.options.map(o => [...words(o.label)].filter(w => r.has(w)).length);
    const top = q.options.filter((_, i) => sc[i] === Math.max(...sc));
    return top.length === 1 && top[0].id === q.correct;
  }).length / questions.length;
  const chance = questions.reduce((s, q) => s + 1 / q.options.length, 0) / questions.length;
  it('matching the question wording does no better than chance', () => expect(bot(q => q.text)).toBeLessThanOrEqual(chance + 0.05));
  it('matching the idea, once learned, does no better than chance', () => expect(bot(q => q.idea)).toBeLessThanOrEqual(chance + 0.05));
});
