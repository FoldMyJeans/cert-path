import { describe, expect, it } from 'vitest';
import { course } from '../content/course';

// A reader with no ML background should not be able to find the right option by matching words (playtest round 3,
// note 13: a blind no ML reader picked right on 10 of 10). Four tells, measured over every question with options:
// each incident (pick one cases) and each Done exam check. A tell may hit at most 35 percent of questions bank wide
// (chance with 4 options is 25 percent), and at most 45 percent in any one unit.

const STOP = new Set(('a an the and or but if then so of to in on at by for with from into onto over under as is are was were be been being ' +
  'it its this that these those there their they them you your we our us he she his her i me my not no do does did can could should would will ' +
  'shall may might must has have had than which who whom what when where why how all any some more most less few one two each per only just ' +
  'up down out off about after before again same other such own very too also still yet both either neither nor ever every new use using used ' +
  'need want what should make makes made keep keeps get gets set sets').split(/\s+/));

/** Light stemming: drop common endings so "scores", "scored" and "scoring" meet. */
const stem = (w: string) => w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s|ly)$/, '').replace(/e$/, '');
export const contentWords = (s: string): Set<string> =>
  new Set(s.toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(w => w.length > 1 && !STOP.has(w)).map(stem).filter(w => w.length > 1));

/** Qualifiers that make an option sound careful and precise. */
const HEDGES = [/\bonly\b/i, /\beach\b/i, /\bevery\b/i, /\bper\b/i, /\bsized to\b/i, /\bversion tags?\b/i, /\bwith versions?\b/i, /\bjust\b/i,
  /\bexactly\b/i, /\bdedicated\b/i, /\bseparate\b/i];
const hedged = (s: string) => HEDGES.some(r => r.test(s));

/** Product or service names: runs of capitalised words. The first word counts only when it is clearly a name
 *  (an inner capital, all capitals, or the start of a longer run), since options usually open with a verb. */
export function names(s: string): string[] {
  const toks = s.replace(/[,.;:()"]/g, ' ').split(/\s+/).filter(Boolean);
  const cap = (t: string) => /^[A-Z0-9]/.test(t) && /[A-Za-z]/.test(t);
  const strong = (t: string) => /^[A-Z][a-z]*[A-Z]/.test(t) || /^[A-Z0-9]{2,}$/.test(t);
  const out: string[] = [];
  let run: string[] = [];
  const flush = () => { if (run.length) out.push(run.join(' ').toLowerCase()); run = []; };
  toks.forEach((t, i) => {
    const ok = cap(t) && (i > 0 || strong(t) || cap(toks[1] ?? ''));
    if (ok) run.push(t); else flush();
  });
  flush();
  return out;
}

export interface Q { unit: string; id: string; stem: string; right: string; wrong: string[] }

export function questions(): Q[] {
  const out: Q[] = [];
  for (const u of course.units) for (const l of u.levels) {
    for (const v of l.idea.incidents ?? []) {
      if (v.also || v.options.length < 3) continue;
      out.push({ unit: u.id, id: `incident ${v.id}`, stem: `${v.report} ${v.ask}`, right: v.options.find(o => o.id === v.correct)!.label,
        wrong: v.options.filter(o => o.id !== v.correct).map(o => o.label) });
    }
    const c = l.idea.check;
    if (c) out.push({ unit: u.id, id: `check ${l.id}`, stem: c.ask, right: c.options[0].text, wrong: c.options.slice(1).map(o => o.text) });
  }
  return out;
}

const uniqueTop = (right: number, wrong: number[]) => wrong.every(w => right > w);

export const TELLS: Record<string, (q: Q) => boolean> = {
  echo: q => {
    const s = contentWords(q.stem);
    const overlap = (o: string) => [...contentWords(o)].filter(w => s.has(w)).length;
    return uniqueTop(overlap(q.right), q.wrong.map(overlap));
  },
  length: q => uniqueTop(q.right.length, q.wrong.map(w => w.length)),
  oddOneOut: q => {
    const first = (o: string) => names(o)[0];
    const r = first(q.right);
    if (!r) return false;
    if (q.wrong.some(w => w.toLowerCase().includes(r))) return false;
    const ws = q.wrong.map(first);
    if (ws.some(w => !w)) return false;
    const shared = ws.map(w => new Set(w!.split(' ')));
    return [...shared[0]].some(t => shared.every(s => s.has(t)));
  },
  hedge: q => hedged(q.right) && !q.wrong.some(hedged),
};

export function rates(qs: Q[]) {
  const units = [...new Set(qs.map(q => q.unit))];
  const r: Record<string, { all: number; byUnit: Record<string, number>; hits: string[] }> = {};
  for (const [name, tell] of Object.entries(TELLS)) {
    const hit = qs.filter(tell);
    r[name] = {
      all: hit.length / qs.length,
      byUnit: Object.fromEntries(units.map(u => [u, hit.filter(q => q.unit === u).length / qs.filter(q => q.unit === u).length])),
      hits: hit.map(q => q.id),
    };
  }
  return r;
}

describe('word matching tells', () => {
  const qs = questions();
  const r = rates(qs);
  const pct = (x: number) => `${Math.round(x * 100)}%`;

  it('covers the bank', () => expect(qs.length).toBeGreaterThan(80));
  // The length tell has its own threshold in tells.test.ts, with the combined ceiling for all four.
  for (const [name, x] of Object.entries(r).filter(([n]) => n !== 'length')) {
    it(`${name} hits at most 35 percent of questions bank wide`, () => expect(pct(x.all), x.hits.join(', ')).toSatisfy(() => x.all <= 0.35));
    it(`${name} hits at most 45 percent of questions in any unit`, () => {
      const over = Object.entries(x.byUnit).filter(([, v]) => v > 0.45).map(([u, v]) => `${u} ${pct(v)}`);
      expect(over).toEqual([]);
    });
  }
});
