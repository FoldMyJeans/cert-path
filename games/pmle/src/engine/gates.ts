import { describe, expect, it } from 'vitest';
import type { FactRow, Unit } from './types';
import { bots, guessRate, score, seeded, space, total, withChange } from './launch';

// The content gates every unit must pass. Each unit test file calls these; the course test calls them for all units.

const words = (s: string) => s.replace(/\[\[\w+\]\]/g, 'x').split(/\s+/).filter(Boolean).length;

export function allStrings(o: unknown, out: string[] = []): string[] {
  if (typeof o === 'string') out.push(o);
  else if (Array.isArray(o)) o.forEach(x => allStrings(x, out));
  else if (o && typeof o === 'object') Object.values(o).forEach(x => allStrings(x, out));
  return out;
}

/** Old product names the game must not use except to say what a thing was called. */
const OLD_NAMES = /\b(Cloud Composer|Dataproc|Vertex AI|Agent Builder|Cloud Skills Boost|Looker Studio|Cloud Functions|Analytics Hub|Dataplex|[Gg]emini[ -]2\.5|AutoML [Tt]ext|AutoML Natural Language)\b/i;

/** Every artefact in a unit, wherever it sits: attempts, options, incidents, peaks, the launch build. */
export function allArt(o: unknown, out: Record<string, unknown>[] = []): Record<string, unknown>[] {
  if (Array.isArray(o)) o.forEach(x => allArt(x, out));
  else if (o && typeof o === 'object') {
    const r = o as Record<string, unknown>;
    if (typeof r.kind === 'string' && ['table', 'curve', 'tiles', 'hist', 'grid', 'text'].includes(r.kind)) out.push(r);
    Object.values(r).forEach(x => allArt(x, out));
  }
  return out;
}

/** Hyphenated words in prose. Product names keep their own spelling; everything else is written as separate words.
 *  Resource names (tables, buckets, endpoints, packages) are names, not prose, and keep their hyphens. */
const HYPHEN_OK = /^(scikit-learn|e-mail|X-rays?|Speech-to-Text|k-means|all-reduce|multi-region|de-identif\w*|cloudml-hypertune|jupyterlab-git|gemini-[\w-]+|care-[\w-]+|fraud-[\w-]+|returns-weekly|market-returns-photos|workbench-freight|loan-\w+|rec-b|play-cheat)$/i;
export const hyphenated = (copy: string) => (copy.match(/\b[A-Za-z]+(?:-[A-Za-z]+)+\b/g) ?? []).filter(w => !HYPHEN_OK.test(w));

/** The words that may come right before a retired name: "Agent Platform (formerly Vertex AI)", "It used to be called Dataproc". */
const NOTE_BEFORE = /(?:\bformerly|\bused to be called|\bwas called|\bthe old name,)\s+$/i;
/** A string with an en or em dash, or a retired product name that is not itself the note. Each mention is checked: the
 *  note must sit right before it. A video title may keep the old name only when the same string ends with
 *  "(it uses the old name, X)" for that name. A "was" anywhere in the string no longer excuses it. */
export const badCopy = (s: string) => /[–—]/.test(s) || [...s.matchAll(new RegExp(OLD_NAMES.source, 'gi'))].some(m => {
  if (NOTE_BEFORE.test(s.slice(0, m.index))) return false;
  const name = m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return !new RegExp(`\\(it uses the old name, ${name}\\)$`, 'i').test(s);
});

export function contentGates(unit: Unit, facts: FactRow[]) {
  const factIds = new Set(facts.map(f => f.id));
  const ideas = unit.levels.map(l => l.idea);
  describe(`content gates: ${unit.id}`, () => {
    it('cites only facts that exist, and every fact has a source and a check date', () => {
      for (const i of ideas) for (const f of i.facts) expect(factIds.has(f), `${i.id} ${f}`).toBe(true);
      for (const f of facts) { expect(f.source, f.id).toMatch(/^https:\/\//); expect(f.checked, f.id).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
    });

    it('has 3 or more incident variants per idea, each with a valid answer and a short report', () => {
      for (const i of ideas) {
        expect(i.incidents.length, i.id).toBeGreaterThanOrEqual(3);
        for (const v of i.incidents) {
          expect(v.options.some(o => o.id === v.correct), v.id).toBe(true);
          expect(v.options.length, v.id).toBeGreaterThanOrEqual(3);
          // Exam items carry several facts, so a report may run longer, but it still reads in one breath.
          if (v.exam) {
            // An exam length case reads like the exam: 60 to 120 words of case, three or four options (games/pmle/docs/design.md, Rules),
            // and four for pick two.
            expect(words(v.report), v.id).toBeGreaterThanOrEqual(60);
            expect(words(v.report), v.id).toBeLessThanOrEqual(120);
            if (v.also) expect(v.options.length, v.id).toBe(4);
            else expect([3, 4], v.id).toContain(v.options.length);
          } else expect(words(v.report), v.id).toBeLessThanOrEqual(70);
          if (v.also) {
            // A pick two case: four options, two different right ones, and an ask that says two.
            expect(v.options.length, v.id).toBe(4);
            expect(v.also, v.id).not.toBe(v.correct);
            expect(v.options.some(o => o.id === v.also), v.id).toBe(true);
            expect(v.ask, v.id).toMatch(/\b(two|2)\b/i);
          }
        }
      }
    });

    it('writes no hyphenated words in case copy', () => {
      for (const i of ideas) for (const v of [i.attempt, ...i.incidents]) {
        const copy = [('report' in v ? v.report : v.setup), v.ask, v.why, ...v.options.flatMap(o => [o.label, o.consequence])].join(' ');
        expect(hyphenated(copy), 'id' in v ? v.id : i.id).toEqual([]);
      }
    });

    it('exam cases mostly have 4 options', () => {
      const exams = ideas.flatMap(i => i.incidents).filter(v => v.exam);
      if (!exams.length) return;
      // The exam gives four options; three is allowed only where no fourth real approach exists.
      // Option length and answer position are checked once, course wide, in tells.test.ts.
      expect(exams.filter(v => v.options.length === 4).length / exams.length).toBeGreaterThanOrEqual(0.75);
    });

    it('the attempt names a runner up that is one of its options', () => {
      for (const i of ideas) {
        expect(i.attempt.options.some(o => o.id === i.attempt.runnerUp), i.id).toBe(true);
        expect(i.attempt.runnerUp).not.toBe(i.attempt.correct);
      }
    });

    it('every wrong option in an attempt is the right answer somewhere in the unit', () => {
      const rightSomewhere = new Set(ideas.flatMap(i => [i.attempt, ...i.incidents]).map(q => q.correct));
      for (const i of ideas) for (const o of i.attempt.options) {
        if (o.id === i.attempt.correct) continue;
        expect(rightSomewhere.has(o.id), `${i.id}: ${o.id}`).toBe(true);
      }
    });

    it('clues are under 70 words, mark every phrase, decide with 3 taps at most, and carry 2 or more decoys', () => {
      for (const i of ideas) {
        const c = i.clue;
        expect(words(c.scenario), i.id).toBeLessThanOrEqual(70);
        const marked = [...c.scenario.matchAll(/\[\[(\w+)\]\]/g)].map(m => m[1]);
        expect(new Set(marked)).toEqual(new Set(c.phrases.map(p => p.id)));
        const deciders = c.phrases.filter(p => p.owner);
        expect(deciders.length, i.id).toBeGreaterThan(0);
        expect(deciders.length, i.id).toBeLessThanOrEqual(3);
        expect(c.phrases.filter(p => !p.owner).length, i.id).toBeGreaterThanOrEqual(2);
      }
    });

    it('uses no en or em dashes and no retired product names except "was ..." notes', () => {
      expect([...allStrings(unit.levels), ...allStrings(unit.launch), ...allStrings(unit.changes ?? [])].filter(badCopy)).toEqual([]);
    });

    it('artefacts are whole: table rows fill every column, curves and histograms have a point per bin', () => {
      const arts = allArt([unit.levels, unit.changes ?? []]);
      for (const a of arts) {
        if (a.kind === 'table') for (const r of a.rows as unknown[][]) expect(r.length, `${a.title}: ${JSON.stringify(r)}`).toBe((a.cols as string[]).length);
        if (a.kind === 'table' && a.label !== undefined) expect(a.label as number, String(a.title)).toBeLessThan((a.cols as string[]).length);
        if (a.kind === 'hist') {
          const n = (a.bins as string[]).length;
          expect((a.a as { v: number[] }).v.length, String(a.title)).toBe(n);
          if (a.b) expect((a.b as { v: number[] }).v.length, String(a.title)).toBe(n);
        }
        if (a.kind === 'curve') {
          const s = a.series as { pts: number[] }[];
          for (const x of s) expect(x.pts.length, String(a.title)).toBeGreaterThan(1);
        }
      }
      // The launch draws its build for every design; check those artefacts too.
      for (const d of space(unit.launch).all.slice(0, 400)) for (const a of allArt(unit.launch.sim(d.p, d.v)))
        if (a.kind === 'table') for (const r of a.rows as unknown[][]) expect(r.length, String(a.title)).toBe((a.cols as string[]).length);
    });

    it('every level has a peak and a unique id', () => {
      for (const l of unit.levels) expect(l.peak.text.length, l.id).toBeGreaterThan(0);
      const ids = unit.levels.map(l => l.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('launch: a real choice. Several designs pass, par is one design, bots and random clickers fail', () => {
      const spec = unit.launch;
      const sp = space(spec);
      expect(sp.best.length, 'designs that pass').toBeGreaterThanOrEqual(2);
      expect(sp.best.filter(d => total(d.v) === total(sp.parDesign!.v) && d.v.bill === sp.par).length, 'designs at par').toBe(1);
      for (const [name, bot] of Object.entries(bots)) {
        const s = score(spec, sp, bot(spec, seeded(1)));
        expect(s.passed, name).toBeLessThan(s.total);
      }
      expect(guessRate(spec)).toBeLessThan(0.05);
      for (const d of sp.all) expect(spec.lanes.filter(l => l.test(d.v)).length, JSON.stringify(d.p)).toBe(1);
    });

    it('change orders bite, stay solvable and beat every bot', () => {
      expect(unit.changes?.length ?? 0).toBeGreaterThan(0);
      const base = space(unit.launch);
      for (const c of unit.changes ?? []) {
        const spec = withChange(unit.launch, c);
        const sp = space(spec);
        expect(sp.best.length, `${c.id}: some design passes`).toBeGreaterThan(0);
        expect(guessRate(spec), `${c.id}: guess rate`).toBeLessThan(0.12);
        for (const [name, bot] of Object.entries(bots)) {
          const s = score(spec, sp, bot(spec, seeded(1)));
          expect(s.passed, `${c.id}: ${name}`).toBeLessThan(s.total);
        }
        expect(score(spec, sp, base.parDesign!.p).par, `${c.id}: old par still par`).toBe(false);
        for (const [from] of c.brief ?? []) expect(unit.launch.brief.includes(from), `${c.id}: brief has ${from}`).toBe(true);
      }
    });
  });
}
