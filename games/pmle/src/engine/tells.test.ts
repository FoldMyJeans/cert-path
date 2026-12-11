import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { levelsOf } from './course';
import { doneQuestion, trapMode } from './trapcheck';
import { orderFor } from './launch';
import { questions, TELLS } from './giveaway.test';

// Answer tells in one place: where the right answer sits, how long it is, and how often any tell points at it.
// Each rule has one threshold. They replace the separate length checks (balance, lengthcue, gates, giveaway) and the
// separate slot checks (gates, answerslot, slots), which used 7 different numbers.

/** Every question with one right option: each Try it, each pick one incident, and each Done exam check. */
const pickOne = course.units.flatMap(u => u.levels.flatMap(l => {
  const a = l.idea.attempt;
  return [
    { unit: u.id, id: `try it ${l.id}`, right: a.options.find(o => o.id === a.correct)!.label, wrong: a.options.filter(o => o.id !== a.correct).map(o => o.label) },
    ...l.idea.incidents.filter(v => !v.also).map(v => ({ unit: u.id, id: `incident ${v.id}`, right: v.options.find(o => o.id === v.correct)!.label,
      wrong: v.options.filter(o => o.id !== v.correct).map(o => o.label) })),
    ...(l.idea.check ? [{ unit: u.id, id: `check ${l.id}`, right: l.idea.check.options[0].text, wrong: l.idea.check.options.slice(1).map(o => o.text) }] : []),
  ];
}));

/** LENGTH: no length rank (longest, second, third, shortest) holds the right answer in more than 35% of questions.
 *  Chance is 25% with four options and 33% with three; 35% leaves a little noise above the three option chance, so a
 *  player who always picks the longest, or the second longest, does no better than guessing. */
const MAX_LENGTH_RANK = 0.35;
/** And the right label never outruns every other label by more than this many characters, whatever the share. */
const MAX_LEAD_CHARS = 20;

/** POSITION: no slot holds the right answer in more than 36% of any pool of questions the player meets together.
 *  With three or four options the busiest slot sits near a third by chance; 36% is a third plus a little noise.
 *  Lower only: never raise it (the ratchet test below pins it). */
const MAX_SLOT = 0.36;

/** ANY TELL: at most this share of questions may have at least one word matching tell (echo, length, odd one out,
 *  hedge) pointing at the right answer. If the tells pointed at a random option, the union would hit 48% of this bank.
 *  Lower only: it is today's measured share, 148 of 382 (38.7%, 2026-12-11). Lower it as content improves; the ratchet
 *  test below fails if it is raised. */
const MAX_ANY_TELL = 148 / 382;

const busiest = (slots: number[]) => Math.max(...[0, 1, 2, 3].map(k => slots.filter(s => s === k).length)) / slots.length;

describe('answer tells', () => {
  it(`length: no length rank holds the right answer in more than ${MAX_LENGTH_RANK * 100}% of questions`, () => {
    expect(pickOne.length).toBeGreaterThan(400);
    const ranks = [0, 0, 0, 0];
    for (const q of pickOne) ranks[[q.right, ...q.wrong].sort((a, b) => b.length - a.length).indexOf(q.right)]++;
    expect(ranks.map(r => r / pickOne.length).filter(r => r > MAX_LENGTH_RANK)).toEqual([]);
    const far = pickOne.filter(q => q.right.length - Math.max(...q.wrong.map(w => w.length)) > MAX_LEAD_CHARS).map(q => q.id);
    expect(far).toEqual([]);
  });

  it(`position: no slot holds the right answer in more than ${MAX_SLOT * 100}% of any pool`, () => {
    const levels = levelsOf(course);
    const done = levels.map((l, i) => ({ mode: trapMode(i), q: doneQuestion(l, trapMode(i), i) }));
    const trySlot = (l: (typeof levels)[number]) => orderFor(l.idea.attempt.key ?? l.idea.id, l.idea.attempt.options).findIndex(o => o.id === l.idea.attempt.correct);
    const incSlots = (ls: typeof levels) => ls.flatMap(l => l.idea.incidents.map(v => orderFor(v.id, v.options).findIndex(o => o.id === v.correct)));
    const pools: [string, number[]][] = [
      ['Done exam checks', done.filter(d => d.mode === 'exam').map(d => d.q.claims.findIndex(c => c.right))],
      ['Done true or false', done.filter(d => d.mode === 'tf').flatMap(d => d.q.claims.flatMap((c, k) => (c.right ? [k] : [])))],
      ['Try its', levels.map(trySlot)],
      ['incidents', incSlots(levels)],
      // Within one unit, the Try its and incidents a player meets in a row.
      ...course.units.map(u => [`${u.id} Try its and incidents`, [...u.levels.map(trySlot), ...incSlots(u.levels)]] as [string, number[]]),
    ];
    for (const [, slots] of pools) expect(slots.every(s => s >= 0)).toBe(true);
    expect(pools.filter(([, s]) => busiest(s) > MAX_SLOT).map(([n, s]) => `${n}: ${Math.round(busiest(s) * 100)}%`)).toEqual([]);
  });

  it(`any tell: at most ${MAX_ANY_TELL * 100}% of questions have a tell pointing at the right answer`, () => {
    const qs = questions();
    const hit = qs.filter(q => Object.values(TELLS).some(t => t(q)));
    expect(hit.length / qs.length, hit.map(q => q.id).join(', ')).toBeLessThanOrEqual(MAX_ANY_TELL);
  });

  it('the ratchets only go down: each ceiling is at or below its value on 2026-12-11', () => {
    expect(MAX_SLOT).toBeLessThanOrEqual(0.36);
    expect(MAX_ANY_TELL).toBeLessThanOrEqual(148 / 382);
  });

  it('the Done order is the same on a reload', () => {
    levelsOf(course).forEach((l, i) => expect(doneQuestion(l, trapMode(i), i)).toEqual(doneQuestion(l, trapMode(i), i)));
  });
});
