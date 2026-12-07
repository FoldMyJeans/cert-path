import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import type { Choice } from './types';

// Every question the player answers: each level's Try it and every incident variant.
const items = course.units.flatMap(u => u.levels.flatMap(l => [
  { id: `${l.id}/attempt`, options: l.idea.attempt.options as Choice[], correct: l.idea.attempt.correct },
  ...l.idea.incidents.map(v => ({ id: `${l.id}/${v.id}`, options: v.options as Choice[], correct: v.correct })),
]));
const len = (o: Choice) => o.label.length;

describe('option length is no tell', () => {
  it('the correct option is the strictly longest about as often as chance, no more', () => {
    const longest = items.filter(q => {
      const c = len(q.options.find(o => o.id === q.correct)!);
      return q.options.every(o => o.id === q.correct || len(o) < c);
    });
    const share = longest.length / items.length;
    expect(share).toBeLessThanOrEqual(0.4);
    expect(share).toBeGreaterThanOrEqual(0.15);
  });
  it('the correct option is the strictly shortest no more than chance', () => {
    const shortest = items.filter(q => {
      const c = len(q.options.find(o => o.id === q.correct)!);
      return q.options.every(o => o.id === q.correct || len(o) > c);
    });
    expect(shortest.length / items.length).toBeLessThanOrEqual(0.4);
  });
  it('no correct option outruns every other by more than 20 characters', () => {
    const far = items.filter(q => {
      const c = len(q.options.find(o => o.id === q.correct)!);
      return c - Math.max(...q.options.filter(o => o.id !== q.correct).map(len)) > 20;
    }).map(q => q.id);
    expect(far).toEqual([]);
  });
});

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

describe('clue wording', () => {
  it('deciding phrases do not give themselves away with absolutes more often than decoys do', () => {
    const abs = /\b(never|ever|always|must|only|every|no)\b/i;
    let dec = 0, decAbs = 0, lure = 0, lureAbs = 0;
    for (const u of course.units) for (const l of u.levels) for (const p of l.idea.clue.phrases) {
      if (p.owner) { dec++; if (abs.test(p.text)) decAbs++; } else { lure++; if (abs.test(p.text)) lureAbs++; }
    }
    expect(decAbs / dec).toBeLessThanOrEqual(lureAbs / lure + 0.1);
  });
});
