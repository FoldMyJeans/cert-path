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
    { unit: u.id, exam: false, id: `try it ${l.id}`, right: a.options.find(o => o.id === a.correct)!.label, wrong: a.options.filter(o => o.id !== a.correct).map(o => o.label) },
    ...l.idea.incidents.filter(v => !v.also).map(v => ({ unit: u.id, exam: !!v.exam, id: `incident ${v.id}`, right: v.options.find(o => o.id === v.correct)!.label,
      wrong: v.options.filter(o => o.id !== v.correct).map(o => o.label) })),
    ...(l.idea.check ? [{ unit: u.id, exam: false, id: `check ${l.id}`, right: l.idea.check.options[0].text, wrong: l.idea.check.options.slice(1).map(o => o.text) }] : []),
  ];
}));

/** LENGTH: no length rank (longest, second, third, shortest) holds the right answer in more than 35% of questions.
 *  Chance is 25% with four options and 33% with three; 35% leaves a little noise above the three option chance, so a
 *  player who always picks the longest, or the second longest, does no better than guessing. */
const MAX_LENGTH_RANK = 0.35;
/** Per unit, where a player meets the questions together: no length rank over 40% of the unit's questions, nor of its
 *  exam cases alone. The pools are smaller (15 to 90), so a little more noise is allowed than bank wide. */
const MAX_LENGTH_RANK_UNIT = 0.4;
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

/** PICK TWO: 22 incidents ask for 2 right options of 4, so chance puts a right answer on top of any measure half the
 *  time. No tell (length, echo, odd one out, hedge) may put a right answer uniquely on top in more than 55% of them, and
 *  the 2 longest may both be right in at most a third (chance is 1 in 6). */
const MAX_PICK_TWO_TELL = 0.55;
const MAX_PICK_TWO_BOTH_LONGEST = 1 / 3;
/** Lower only: pick two questions with any tell on a right answer, 17 of 22 on 2026-12-11. */
const MAX_PICK_TWO_ANY_TELL = 17 / 22;

const pickTwo = course.units.flatMap(u => u.levels.flatMap(l => l.idea.incidents.filter(v => v.also).map(v => {
  const right = (o: { id: string }) => o.id === v.correct || o.id === v.also;
  return { unit: u.id, id: `incident ${v.id}`, stem: `${v.report} ${v.ask}`, rights: v.options.filter(right).map(o => o.label),
    wrong: v.options.filter(o => !right(o)).map(o => o.label) };
})));
/** A tell points at a right answer of a pick two when that answer is uniquely on top of all 4 options. */
const twoTells = (q: (typeof pickTwo)[number]) => Object.entries(TELLS).filter(([, t]) =>
  q.rights.some((r, i) => t({ unit: q.unit, id: q.id, stem: q.stem, right: r, wrong: [q.rights[1 - i], ...q.wrong] }))).map(([n]) => n);

const rank = (q: { right: string; wrong: string[] }) => [q.right, ...q.wrong].sort((a, b) => b.length - a.length).indexOf(q.right);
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

  it(`length: no length rank holds the right answer in more than ${MAX_LENGTH_RANK_UNIT * 100}% of a unit's questions, or of its exam cases`, () => {
    const share = (qs: typeof pickOne) => Math.max(...[0, 1, 2, 3].map(k => qs.filter(q => rank(q) === k).length)) / qs.length;
    const pools = course.units.flatMap(u => {
      const qs = pickOne.filter(q => q.unit === u.id);
      return [[`${u.id} questions`, qs], [`${u.id} exam cases`, qs.filter(q => q.exam)]] as [string, typeof pickOne][];
    });
    for (const [, qs] of pools) expect(qs.length).toBeGreaterThan(10);
    expect(pools.filter(([, qs]) => share(qs) > MAX_LENGTH_RANK_UNIT).map(([n, qs]) => `${n}: ${Math.round(share(qs) * 100)}%`)).toEqual([]);
  });

  it(`pick two: no tell puts a right answer on top in more than ${Math.round(MAX_PICK_TWO_TELL * 100)}% of them, and the 2 longest are rarely both right`, () => {
    expect(pickTwo.length).toBeGreaterThanOrEqual(20);
    expect(pickTwo.every(q => q.rights.length === 2 && q.wrong.length >= 2)).toBe(true);
    const tells = pickTwo.map(twoTells);
    const over = Object.keys(TELLS).map(n => [n, tells.filter(t => t.includes(n)).length / pickTwo.length] as const).filter(([, x]) => x > MAX_PICK_TWO_TELL);
    expect(over).toEqual([]);
    const both = pickTwo.filter(q => [...q.rights, ...q.wrong].sort((a, b) => b.length - a.length).slice(0, 2).every(o => q.rights.includes(o)));
    expect(both.length / pickTwo.length, both.map(q => q.id).join(', ')).toBeLessThanOrEqual(MAX_PICK_TWO_BOTH_LONGEST);
    const far = pickTwo.filter(q => Math.max(...q.rights.map(r => r.length)) - Math.max(...q.wrong.map(w => w.length)) > MAX_LEAD_CHARS).map(q => q.id);
    expect(far).toEqual([]);
    const any = pickTwo.filter((_, i) => tells[i].length);
    expect(any.length / pickTwo.length, any.map(q => q.id).join(', ')).toBeLessThanOrEqual(MAX_PICK_TWO_ANY_TELL);
  });

  it('a Try it answer sits in one slot in fewer than half of a unit\'s Try its', () => {
    const over = course.units.map(u => {
      const spots = u.levels.map(l => orderFor(l.idea.attempt.key ?? l.idea.id, l.idea.attempt.options).findIndex(o => o.id === l.idea.attempt.correct));
      const top = Math.max(...[0, 1, 2, 3].map(k => spots.filter(s => s === k).length));
      return { u: u.id, top, cap: Math.ceil(spots.length / 2) - 1 || 1 };
    }).filter(x => x.top > x.cap);
    expect(over).toEqual([]);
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
      ...course.units.map(u => [`${u.id} incidents`, incSlots(u.levels)] as [string, number[]]),
    ];
    for (const [, slots] of pools) expect(slots.every(s => s >= 0)).toBe(true);
    expect(pools.filter(([, s]) => busiest(s) > MAX_SLOT).map(([n, s]) => `${n}: ${Math.round(busiest(s) * 100)}%`)).toEqual([]);
  });

  it(`any tell: at most ${(MAX_ANY_TELL * 100).toFixed(1)}% of questions have a tell pointing at the right answer`, () => {
    const qs = questions();
    const hit = qs.filter(q => Object.values(TELLS).some(t => t(q)));
    expect(hit.length / qs.length, hit.map(q => q.id).join(', ')).toBeLessThanOrEqual(MAX_ANY_TELL);
  });

  it('the ratchets only go down: each ceiling is at or below its value on 2026-12-11', () => {
    expect(MAX_SLOT).toBeLessThanOrEqual(0.36);
    expect(MAX_ANY_TELL).toBeLessThanOrEqual(148 / 382);
    expect(MAX_PICK_TWO_ANY_TELL).toBeLessThanOrEqual(17 / 22);
  });

  it('the Done order is the same on a reload', () => {
    levelsOf(course).forEach((l, i) => expect(doneQuestion(l, trapMode(i), i)).toEqual(doneQuestion(l, trapMode(i), i)));
  });
});
