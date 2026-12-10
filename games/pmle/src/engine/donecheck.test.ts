import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { levelsOf } from './course';
import { doneQuestion, trapMode } from './trapcheck';
import { termsIn } from './terms';

// The Done step's last check must test understanding, not proofreading (playtest, December 2026).
// A swapped word twin is 2 options that share most of their words. Word overlap is the share of the shorter
// option's words that the other option also has. The old twins sat at 0.8 to 1.0; written scenario options sit
// well under 0.5.
export const TWIN_OVERLAP = 0.5;
/** Longest option over shortest, in characters. Keeps "the long one is right" from being a cue. */
export const MAX_LENGTH_RATIO = 3;

const wordsOf = (s: string) => new Set(s.toLowerCase().match(/[a-z0-9_]+/g) ?? []);
export function overlap(a: string, b: string): number {
  const x = wordsOf(a), y = wordsOf(b);
  const shared = [...x].filter(w => y.has(w)).length;
  return shared / Math.max(1, Math.min(x.size, y.size));
}

const levels = levelsOf(course);
const all = levels.map((l, i) => ({ l, unit: course.units.find(u => u.levels.includes(l))!.id, mode: trapMode(i) }));
const exams = all.filter(x => x.mode === 'exam');
const tfs = all.filter(x => x.mode === 'tf');

describe('Done step exam checks', () => {
  it('every exam check level has a written scenario check with 3 or 4 options', () => {
    for (const { l } of exams) {
      expect(l.idea.check, l.id).toBeTruthy();
      expect(l.idea.check!.options.length, l.id).toBeGreaterThanOrEqual(3);
      expect(l.idea.check!.options.length, l.id).toBeLessThanOrEqual(4);
      for (const o of l.idea.check!.options.slice(1)) expect(o.why.length, `${l.id}: ${o.text}`).toBeGreaterThan(20);
    }
  });

  const twins = (claims: { text: string }[]) => {
    const out: string[] = [];
    for (let i = 0; i < claims.length; i++) for (let j = i + 1; j < claims.length; j++)
      if (overlap(claims[i].text, claims[j].text) > TWIN_OVERLAP) out.push(`${claims[i].text} | ${claims[j].text}`);
    return out;
  };

  it(`no two options share more than ${TWIN_OVERLAP * 100}% of their words, except at most 1 pair per unit`, () => {
    const byUnit: Record<string, string[]> = {};
    for (const { l, unit, mode } of all) (byUnit[unit] ??= []).push(...twins(doneQuestion(l, mode).claims).map(t => `${l.id}: ${t}`));
    for (const [unit, pairs] of Object.entries(byUnit)) expect(pairs.length, `${unit}: ${pairs.join('\n')}`).toBeLessThanOrEqual(1);
  });

  it('the overlap measure flags a swapped word twin', () => {
    expect(overlap('An A/B test compares an outcome between versions; a shadow gets a copy of the traffic.',
      'A shadow compares an outcome between versions; an A/B test gets a copy of the traffic.')).toBeGreaterThan(TWIN_OVERLAP);
  });

  it(`options in a check are within ${MAX_LENGTH_RATIO}x of each other in length`, () => {
    for (const { l, mode } of all) {
      const n = doneQuestion(l, mode).claims.map(c => c.text.length);
      expect(Math.max(...n) / Math.min(...n), l.id).toBeLessThanOrEqual(MAX_LENGTH_RATIO);
    }
  });

  it('options are short: 16 words at most', () => {
    for (const { l } of exams) for (const o of l.idea.check!.options) expect(o.text.split(/\s+/).length, `${l.id}: ${o.text}`).toBeLessThanOrEqual(16);
  });
});

describe('Done step true or false', () => {
  it('every true or false level has 3 written statements, at least 1 false', () => {
    for (const { l } of tfs) {
      expect(l.idea.tf?.length, l.id).toBe(3);
      expect(l.idea.tf!.some(c => !c.right), l.id).toBe(true);
      for (const c of l.idea.tf!.filter(c => !c.right)) expect(c.why.length, `${l.id}: ${c.text}`).toBeGreaterThan(20);
    }
  });

  it('one claim per statement: no 2 glossary terms joined by and, while, whereas or but', () => {
    const bad: string[] = [];
    for (const { l, mode } of tfs) for (const c of doneQuestion(l, mode).claims) {
      if ((c.text.match(/[.!?](\s|$)/g) ?? []).length > 1) bad.push(`${l.id}: 2 sentences: ${c.text}`);
      const parts = c.text.split(/\b(?:and|while|whereas|but)\b/i);
      for (let k = 1; k < parts.length; k++)
        if (termsIn(parts.slice(0, k).join(' ')).length && termsIn(parts.slice(k).join(' ')).length) { bad.push(`${l.id}: ${c.text}`); break; }
    }
    expect(bad).toEqual([]);
  });
});
