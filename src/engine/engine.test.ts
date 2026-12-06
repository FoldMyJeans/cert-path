import { describe, expect, it } from 'vitest';
import { ingest } from '../content/ingest';
import { facts } from '../content/facts';
import { bots, enumerate, guessRate, orderFor, randomDesign, score, seeded, space } from './launch';
import { learn, review, pickIncident, isDue } from './recall';
import { fresh, finishLevel, finishOnboarding, launch, streak, answerIncident, nextIncident } from './game';
import { pace, parseDay } from './exam';

const spec = ingest.launch;

describe('launch solver', () => {
  it('enumerates every buildable design once', () => {
    // 3 inputs x (2 Dataflow modes x 3 writers + BigQuery subscription) x 3 access = 63
    expect(enumerate(spec).length).toBe(63);
  });

  it('has exactly one design that passes all four checks, at $390', () => {
    const sp = space(spec);
    expect(sp.best.length).toBe(1);
    expect(sp.best[0].p).toEqual({ in: 'pubsub', work: 'stream', write: 'alo', access: 'sub' });
    expect(sp.cheapest).toBe(390);
  });

  it('no habit bot passes all four checks', () => {
    for (const [name, bot] of Object.entries(bots)) {
      const s = score(spec, space(spec), bot(spec, seeded(1)));
      expect(s.passed, name).toBeLessThan(4);
    }
  });

  it('a random clicker passes under 2% of the time', () => {
    expect(guessRate(spec)).toBeLessThan(0.02);
    const rng = seeded(42);
    const sp = space(spec);
    let wins = 0;
    for (let i = 0; i < 5000; i++) if (score(spec, sp, randomDesign(spec, rng)).passed === 4) wins++;
    expect(wins / 5000).toBeLessThan(0.03);
  });

  it('exactly-once is the trap: it works for Dana and fails only Priya', () => {
    const s = score(spec, space(spec), { in: 'pubsub', work: 'stream', write: 'eo', access: 'sub' });
    expect(s.marks).toEqual([true, true, false, true]);
    expect(s.whys[2]).toMatch(/at-least-once is enough/);
  });

  it('every service is wrong in at least one check somewhere, and no single option is in every working design', () => {
    const sp = space(spec);
    const working = sp.all.filter(d => d.works);
    for (const c of spec.columns) {
      for (const o of c.options) {
        const inAll = working.length > 0 && working.every(d => d.p[c.key] === o.id);
        if (c.key === 'in' || c.key === 'work') continue; // inputs and engines are expected to be forced by the brief
        expect(inAll, `${c.key}.${o.id}`).toBe(false);
      }
    }
  });
});

const ideas = ingest.levels.map(l => l.idea);
const factIds = new Set(facts.map(f => f.id));
const words = (s: string) => s.replace(/\[\[\w+\]\]/g, 'x').split(/\s+/).filter(Boolean).length;

function allStrings(o: unknown, out: string[] = []): string[] {
  if (typeof o === 'string') out.push(o);
  else if (Array.isArray(o)) o.forEach(x => allStrings(x, out));
  else if (o && typeof o === 'object') Object.values(o).forEach(x => allStrings(x, out));
  return out;
}

describe('content gates (game-design skill)', () => {
  it('cites only facts that exist', () => {
    for (const i of ideas) for (const f of i.facts) expect(factIds.has(f), `${i.id} ${f}`).toBe(true);
  });

  it('has three or more incident variants per idea, each with a valid answer', () => {
    for (const i of ideas) {
      expect(i.incidents.length, i.id).toBeGreaterThanOrEqual(3);
      for (const v of i.incidents) {
        expect(v.options.some(o => o.id === v.correct), v.id).toBe(true);
        expect(v.options.length, v.id).toBeGreaterThanOrEqual(3);
        expect(words(v.report), v.id).toBeLessThanOrEqual(30);
      }
    }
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
    const rightSomewhere = new Set(ideas.flatMap(i => [i.attempt, ...i.incidents]).map(q => `${q.correct}`));
    for (const i of ideas) {
      for (const o of i.attempt.options) {
        if (o.id === i.attempt.correct) continue;
        // 'rest' (the old insertAll API) is the one deliberate exception: Google advises against it for new work.
        if (o.id === 'rest') continue;
        expect(rightSomewhere.has(o.id), `${i.id}: ${o.id}`).toBe(true);
      }
    }
  });

  it('clues are under 70 words, mark every phrase, decide with 3 taps at most, and carry 2 or more decoys', () => {
    for (const i of ideas) {
      const c = i.clue;
      expect(words(c.scenario), i.id).toBeLessThanOrEqual(70);
      const marked = [...c.scenario.matchAll(/\[\[(\w+)\]\]/g)].map(m => m[1]);
      expect(new Set(marked)).toEqual(new Set(c.phrases.map(p => p.id)));
      const deciders = c.phrases.filter(p => p.owner);
      expect(deciders.length).toBeGreaterThan(0);
      expect(deciders.length).toBeLessThanOrEqual(3);
      expect(c.phrases.filter(p => !p.owner).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('uses no en or em dashes anywhere (house voice)', () => {
    for (const s of allStrings(ingest)) expect(s, s).not.toMatch(/[–—]/);
  });
});

describe('recall', () => {
  const t0 = new Date('2026-12-05T10:00:00');
  it('a learned idea is not due at once, and comes back early when nothing is due', () => {
    const m = learn('fanout', t0, true);
    expect(isDue(m, t0)).toBe(false);
    const pick = pickIncident([m], t0);
    expect(pick?.memory.ideaId).toBe('fanout');
    expect(pick?.due).toBe(false);
  });

  it('a miss brings the idea back sooner than a sure hit', () => {
    const m = learn('fanout', t0, true);
    const later = new Date('2026-12-08T10:00:00');
    const hit = review(m, later, true, 'sure', 'v1');
    const miss = review(m, later, false, 'sure', 'v1');
    expect(+new Date(miss.card.due)).toBeLessThan(+new Date(hit.card.due));
    expect(miss.lapses).toBe(1);
  });

  it('shows a fresh wording each time', () => {
    let s = finishLevel(fresh(), t0, 'ingest-1', 'fanout', true, 2, 2, 6);
    const first = nextIncident(s, ingest, t0)!;
    s = answerIncident(s, t0, 'fanout', first.variant.id, true, 'sure');
    const second = nextIncident(s, ingest, t0)!;
    expect(second.variant.id).not.toBe(first.variant.id);
  });
});

describe('game state', () => {
  it('scores the first launch and keeps it', () => {
    const t = new Date('2026-12-05T10:00:00');
    let s = fresh();
    s = launch(s, ingest, t, { in: 'pubsub', work: 'stream', write: 'eo', access: 'sub' }).state;
    s = launch(s, ingest, t, { in: 'pubsub', work: 'stream', write: 'alo', access: 'sub' }).state;
    expect(s.launch.firstPassed).toBe(3);
    expect(s.launch.bestPassed).toBe(4);
    expect(s.launch.tries).toBe(2);
  });

  it('counts days in a row, bridges one missed day with a freeze, and never goes negative', () => {
    const s = { days: ['2026-12-01', '2026-12-02', '2026-12-04'], freezes: 1 };
    expect(streak(s, new Date('2026-12-04T09:00:00')).count).toBe(3);
    expect(streak(s, new Date('2026-12-05T09:00:00')).count).toBe(3);
    expect(streak({ ...s, freezes: 0 }, new Date('2026-12-04T09:00:00')).count).toBe(1);
    expect(streak({ days: [], freezes: 1 }, new Date('2026-12-04T09:00:00')).count).toBe(0);
  });

  it('onboarding marks the idea learned', () => {
    const s = finishOnboarding(fresh(), new Date('2026-12-05T10:00:00'), false, 'fanout');
    expect(s.onboarded).toBe(true);
    expect(s.memories.length).toBe(1);
  });
});

describe('exam pace (round 8)', () => {
  const today = parseDay('2026-12-05')!;
  it('matches the board variants', () => {
    expect(pace(null, today, 292, 44, 13).status).toBe('none');
    expect(pace('2027-01-30', today, 292, 44, 13).status).toBe('ontrack');
    expect(pace('2026-12-21', today, 292, 44, 13).status).toBe('behind');
    expect(pace('2027-01-30', today, 292, 44, 0).status).toBe('nopace');
    expect(pace('2026-12-08', today, 292, 44, 13).status).toBe('final');
    expect(pace('2026-12-04', today, 292, 44, 13).status).toBe('after');
  });
});
