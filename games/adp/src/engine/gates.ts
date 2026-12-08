import { describe, expect, it } from 'vitest';
import type { FactRow, Unit } from './types';
import { bots, guessRate, orderFor, score, seeded, space, withChange } from './launch';

// The content gates every unit must pass. Each unit test file calls these; the course test calls them for all units.

const words = (s: string) => s.replace(/\[\[\w+\]\]/g, 'x').split(/\s+/).filter(Boolean).length;

export function allStrings(o: unknown, out: string[] = []): string[] {
  if (typeof o === 'string') out.push(o);
  else if (Array.isArray(o)) o.forEach(x => allStrings(x, out));
  else if (o && typeof o === 'object') Object.values(o).forEach(x => allStrings(x, out));
  return out;
}

/** Old product names the game must not use except to say what a thing was called. */
const OLD_NAMES = /\b(Looker Studio|Cloud Composer|Dataproc|Analytics Hub|Dataplex|Cloud Functions|Vertex AI|BigLake|Cloud Skills Boost)\b/;

export function contentGates(unit: Unit, facts: FactRow[]) {
  const factIds = new Set(facts.map(f => f.id));
  const ideas = unit.levels.map(l => l.idea);
  describe(`content gates: ${unit.id}`, () => {
    it('cites only facts that exist, and every fact has a source and a check date', () => {
      for (const i of ideas) for (const f of i.facts) expect(factIds.has(f), `${i.id} ${f}`).toBe(true);
      for (const f of facts) { expect(f.source, f.id).toMatch(/^https:\/\//); expect(f.checked, f.id).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
    });

    it('has three or more incident variants per idea, each with a valid answer and a short report', () => {
      for (const i of ideas) {
        expect(i.incidents.length, i.id).toBeGreaterThanOrEqual(3);
        for (const v of i.incidents) {
          expect(v.options.some(o => o.id === v.correct), v.id).toBe(true);
          expect(v.options.length, v.id).toBeGreaterThanOrEqual(3);
          if (v.exam) {
            // An exam length case reads like the exam: 60 to 120 words of case, three or four options.
            expect(words(v.report), v.id).toBeGreaterThanOrEqual(60);
            expect(words(v.report), v.id).toBeLessThanOrEqual(120);
            expect([3, 4], v.id).toContain(v.options.length);
          } else {
            expect(words(v.report), v.id).toBeLessThanOrEqual(30);
            expect(v.options.length, v.id).toBe(3);
          }
        }
      }
    });

    it('exam cases do not give the answer away by its length', () => {
      const exams = ideas.flatMap(i => i.incidents).filter(v => v.exam);
      if (!exams.length) return;
      // A testwise player who picks the longest label should do no better than chance.
      const longest = exams.filter(v => {
        const right = v.options.find(o => o.id === v.correct)!.label.length;
        return v.options.every(o => o.id === v.correct || o.label.length < right);
      }).length;
      expect(longest / exams.length, `${exams.length} exam cases`).toBeLessThanOrEqual(0.34);
    });

    it('does not always put the answer in the same place', () => {
      const qs = ideas.flatMap(i => [{ key: i.id, q: i.attempt }, ...i.incidents.map(v => ({ key: v.id, q: v }))]);
      const spots = qs.map(({ key, q }) => orderFor(key, q.options).findIndex(o => o.id === q.correct));
      const counts = [0, 1, 2, 3].map(k => spots.filter(s => s === k).length);
      expect(Math.max(...counts) / spots.length).toBeLessThan(0.5);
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
      for (const s of [...allStrings(unit.levels), ...allStrings(unit.launch), ...allStrings(unit.changes ?? [])]) {
        expect(s, s).not.toMatch(/[–—]/);
        if (OLD_NAMES.test(s)) expect(s, s).toMatch(/\b(was|used to be|formerly|old name)\b/i);
      }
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
      expect(sp.best.filter(d => d.v.bill === sp.par).length, 'designs at par').toBe(1);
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
        for (const d of base.best.filter(d => d.v.bill === base.par)) expect(score(spec, sp, d.p).par, `${c.id}: old par still par`).toBe(false);
        for (const [from] of c.brief ?? []) expect(unit.launch.brief.includes(from), `${c.id}: brief has ${from}`).toBe(true);
      }
    });
  });
}
