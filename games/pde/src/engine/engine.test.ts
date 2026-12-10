import { describe, expect, it } from 'vitest';
import { ingest } from '../content/ingest';
import { store } from '../content/store';
import { analyze } from '../content/analyze';
import { maintain } from '../content/maintain';
import { design } from '../content/design';
import { course } from '../content/course';
import { facts } from '../content/facts';
import { bots, enumerate, guessRate, orderFor, randomDesign, score, seeded, space, withChange } from './launch';
import { learn, review, pickIncident, isDue } from './recall';
import { fresh, finishLevel, finishOnboarding, launch, streak, answerIncident, nextIncident, backfillPar, noLaunch } from './game';
import { pace, parseDay } from './exam';

const spec = ingest.launch;

const PAR = { in: 'pubsub', work: 'stream', workers: 'auto', write: 'alo', access: 'sub' };

describe('launch solver', () => {
  it('enumerates every buildable design once', () => {
    // Files: batch x 3 writers, BigQuery subscription, streaming x 3 worker plans x 3 writers = 13
    // Pub/Sub: batch x 3 writers x 4 reads, BigQuery subscription, streaming x 3 x 3 x 4 = 49
    // Straight to BigQuery: 1
    expect(enumerate(spec).length).toBe(63);
  });

  it('is a choice: several designs pass all four, and par is the cheapest of them', () => {
    const sp = space(spec);
    expect(sp.best.length).toBeGreaterThanOrEqual(3);
    expect(sp.par).toBe(310);
    const atPar = sp.best.filter(d => d.v.bill === sp.par);
    expect(atPar.map(d => d.p)).toEqual([PAR]);
  });

  it('joining the subscription billing reads does not pass: it splits the pings', () => {
    const copy = { in: 'pubsub', work: 'stream', workers: 'auto', write: 'alo', access: 'shared' };
    const s = score(spec, space(spec), copy);
    expect(s.marks[0]).toBe(false);
  });

  it('no habit bot passes all four checks', () => {
    for (const [name, bot] of Object.entries(bots)) {
      const s = score(spec, space(spec), bot(spec, seeded(1)));
      expect(s.passed, name).toBeLessThan(4);
    }
  });

  it('a random clicker passes under 5% of the time and hits par under 2%', () => {
    expect(guessRate(spec)).toBeLessThan(0.05);
    const rng = seeded(42);
    const sp = space(spec);
    let wins = 0;
    let pars = 0;
    for (let i = 0; i < 5000; i++) {
      const r = score(spec, sp, randomDesign(spec, rng));
      if (r.passed === 4) wins++;
      if (r.par) pars++;
    }
    expect(wins / 5000).toBeLessThan(0.05);
    expect(pars / 5000).toBeLessThan(0.02);
  });

  it('exactly-once passes but is not par, and says why', () => {
    const s = score(spec, space(spec), { ...PAR, write: 'eo' });
    expect(s.marks).toEqual([true, true, true, true]);
    expect(s.par).toBe(false);
    expect(s.hint).toMatch(/redraws a dot/);
  });

  it('rush hour decides the workers: two fixed workers are late, six blow the budget with exactly-once', () => {
    const sp = space(spec);
    expect(score(spec, sp, { ...PAR, workers: 'fixed2' }).marks[1]).toBe(false);
    expect(score(spec, sp, { ...PAR, workers: 'fixed6' }).passed).toBe(4);
    expect(score(spec, sp, { ...PAR, workers: 'fixed6', write: 'eo' }).marks[2]).toBe(false);
  });

  it('no single option is in every working design, except the inputs and engine the brief forces', () => {
    const sp = space(spec);
    const working = sp.all.filter(d => d.works);
    for (const c of spec.columns) {
      if (c.key === 'in' || c.key === 'work') continue;
      for (const o of c.options) {
        const inAll = working.length > 0 && working.every(d => d.p[c.key] === o.id);
        expect(inAll, `${c.key}.${o.id}`).toBe(false);
      }
    }
  });
});

const factIds = new Set(facts.map(f => f.id));
const words = (s: string) => s.replace(/\[\[\w+\]\]/g, 'x').split(/\s+/).filter(Boolean).length;

function allStrings(o: unknown, out: string[] = []): string[] {
  if (typeof o === 'string') out.push(o);
  else if (Array.isArray(o)) o.forEach(x => allStrings(x, out));
  else if (o && typeof o === 'object') Object.values(o).forEach(x => allStrings(x, out));
  return out;
}

for (const unit of course.units) describe(`content gates (game-design skill): ${unit.id}`, () => {
  const ideas = unit.levels.map(l => l.idea);
  it('cites only facts that exist', () => {
    for (const i of ideas) for (const f of i.facts) expect(factIds.has(f), `${i.id} ${f}`).toBe(true);
  });

  it('has three or more incident variants per idea, each with a valid answer', () => {
    for (const i of ideas) {
      expect(i.incidents.length, i.id).toBeGreaterThanOrEqual(3);
      for (const v of i.incidents) {
        expect(v.options.some(o => o.id === v.correct), v.id).toBe(true);
        expect(v.options.length, v.id).toBeGreaterThanOrEqual(3);
        if (!v.exam) expect(words(v.report), v.id).toBeLessThanOrEqual(30);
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
    for (const s of allStrings(unit.levels)) expect(s, s).not.toMatch(/[–—]/);
    for (const s of allStrings(unit.launch)) expect(s, s).not.toMatch(/[–—]/);
  });

  it('every level has a peak, and no level id repeats across the course', () => {
    for (const l of unit.levels) expect(l.peak.text.length, l.id).toBeGreaterThan(0);
    const ids = course.units.flatMap(u => u.levels.map(l => l.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('analyze launch solver', () => {
  const an = analyze.launch;
  const AN_PAR = { serve: 'matview', access: 'authview', creds: 'viewer', flags: 'bqml' };

  it('enumerates 72 designs, 3 pass, and par is an authorized view over a materialized view', () => {
    const sp = space(an);
    expect(sp.all.length).toBe(72);
    expect(sp.best.length).toBe(3);
    expect(sp.par).toBe(200);
    expect(sp.best.filter(d => d.v.bill === sp.par).map(d => d.p)).toEqual([AN_PAR]);
  });

  it('row policies turn off the materialized view speedup, so the level answer blows the budget', () => {
    const s = score(an, space(an), { ...AN_PAR, access: 'rowpolicy' });
    expect(s.marks).toEqual([true, true, false, true]);
  });

  it("owner's credentials never pass: the report filter leaks, row policies and the view show nothing", () => {
    const sp = space(an);
    expect(score(an, sp, { ...AN_PAR, access: 'dashfilter', creds: 'owner' }).marks[3]).toBe(false);
    for (const access of ['rowpolicy', 'authview']) {
      const s = score(an, sp, { ...AN_PAR, access, creds: 'owner' });
      expect(s.marks[0]).toBe(false);
      expect(s.marks[3]).toBe(true);
      expect(an.judge({ ...AN_PAR, access, creds: 'owner' }).lane).toBe('empty');
    }
  });

  it('no habit bot passes, a random clicker passes under 5%, and every design sits in one chart row', () => {
    for (const [name, bot] of Object.entries(bots)) expect(score(an, space(an), bot(an, seeded(1))).passed, name).toBeLessThan(4);
    expect(guessRate(an)).toBeLessThan(0.05);
    for (const d of space(an).all) expect(an.lanes.filter(l => l.test(d.v)).length).toBe(1);
  });
});

describe('maintain launch solver', () => {
  const mt = maintain.launch;
  const MT_PAR = { orch: 'workflows', slots: 'own', watch: 'alert', undo: 'tt7' };

  it('enumerates 108 designs, 3 pass, and par is Workflows with its own autoscaling reservation', () => {
    const sp = space(mt);
    expect(sp.all.length).toBe(108);
    expect(sp.best.length).toBe(3);
    expect(sp.par).toBe(2615);
    expect(sp.best.filter(d => d.v.bill === sp.par).map(d => d.p)).toEqual([MT_PAR]);
  });

  it('the level answer, an Airflow DAG, passes above par and says why', () => {
    const s = score(mt, space(mt), { ...MT_PAR, orch: 'airflow' });
    expect(s.passed).toBe(4);
    expect(s.par).toBe(false);
    expect(s.hint).toMatch(/Workflows/);
  });

  it('fixed times price wrong, shared or batch slots are late, no alert is late, a 2 day window cannot undo', () => {
    const sp = space(mt);
    expect(score(mt, sp, { ...MT_PAR, orch: 'cron' }).marks[0]).toBe(false);
    for (const slots of ['shared', 'batch']) expect(score(mt, sp, { ...MT_PAR, slots }).marks[1]).toBe(false);
    for (const watch of ['dashboard', 'none']) expect(score(mt, sp, { ...MT_PAR, watch }).marks[1]).toBe(false);
    expect(score(mt, sp, { ...MT_PAR, slots: 'bigbase' }).marks).toEqual([true, true, false, true]);
    expect(score(mt, sp, { ...MT_PAR, undo: 'tt2' }).marks[3]).toBe(false);
  });

  it('no habit bot passes, a random clicker passes under 5%, and every design sits in one chart row', () => {
    for (const [name, bot] of Object.entries(bots)) expect(score(mt, space(mt), bot(mt, seeded(1))).passed, name).toBeLessThan(4);
    expect(guessRate(mt)).toBeLessThan(0.05);
    for (const d of space(mt).all) expect(mt.lanes.filter(l => l.test(d.v)).length).toBe(1);
  });
});

describe('design launch solver', () => {
  const dz = design.launch;
  const DZ_PAR = { move: 'sts', sync: 'dsflow', keys: 'cmek', pii: 'deid' };

  it('enumerates 144 designs, 2 pass, and par is Storage Transfer over the Interconnect', () => {
    const sp = space(dz);
    expect(sp.all.length).toBe(144);
    expect(sp.best.length).toBe(2);
    expect(sp.par).toBe(4730);
    expect(sp.best.filter(d => d.v.bill === sp.par).map(d => d.p)).toEqual([DZ_PAR]);
  });

  it('two parts decide together: Datastream straight into BigQuery leaves the live notes raw, whatever cleans the history', () => {
    const sp = space(dz);
    const s = score(dz, sp, { ...DZ_PAR, sync: 'datastream' });
    expect(s.v.bill).toBeLessThan(sp.par);
    expect(s.marks[3]).toBe(false);
    expect(s.whys[3]).toMatch(/live notes/);
    // The map blames the feed, not the cleaning step that did its own job.
    const p = { ...DZ_PAR, sync: 'datastream' };
    const sim = dz.sim(p, dz.judge(p));
    const tone = (id: string) => sim.nodes.find(n => n.id === id)?.tone;
    expect(tone('s')).toBe('bad');
    expect(tone('a')).toBe('good');
  });

  it('cleaning at query time fails Theo: the raw card numbers are still stored', () => {
    for (const keys of ['cmek', 'ekm']) {
      const s = score(dz, space(dz), { ...DZ_PAR, keys, pii: 'remote' });
      expect(s.marks[3]).toBe(false);
      expect(s.whys[3]).toMatch(/stay stored/);
    }
  });

  it('the level answer, a Transfer Appliance, is cheaper but misses the two weeks', () => {
    const s = score(dz, space(dz), { ...DZ_PAR, move: 'appliance' });
    expect(s.v.bill).toBeLessThan(space(dz).par);
    expect(s.marks[1]).toBe(false);
    expect(s.whys[1]).toMatch(/two weeks/);
  });

  it('the map blames the part that failed: the appliance goes red, the analysts stay green', () => {
    const p = { ...DZ_PAR, move: 'appliance' };
    const sim = dz.sim(p, dz.judge(p));
    const tone = (id: string) => sim.nodes.find(n => n.id === id)?.tone;
    expect(tone('m')).toBe('bad');
    expect(tone('a')).toBe('good');
  });

  it('Migration Service misses BigQuery, a blocked column loses the notes, default keys and raw notes fail Theo', () => {
    const sp = space(dz);
    expect(score(dz, sp, { ...DZ_PAR, sync: 'dms' }).marks[0]).toBe(false);
    expect(score(dz, sp, { ...DZ_PAR, pii: 'colpolicy' }).marks[0]).toBe(false);
    expect(score(dz, sp, { ...DZ_PAR, move: 'cp' }).marks[1]).toBe(false);
    expect(score(dz, sp, { ...DZ_PAR, sync: 'nightly' }).marks[1]).toBe(false);
    expect(score(dz, sp, { ...DZ_PAR, keys: 'default' }).marks[3]).toBe(false);
    expect(score(dz, sp, { ...DZ_PAR, pii: 'none' }).marks[3]).toBe(false);
  });

  it('no habit bot passes, a random clicker passes under 5%, and every design sits in one chart row', () => {
    for (const [name, bot] of Object.entries(bots)) expect(score(dz, space(dz), bot(dz, seeded(1))).passed, name).toBeLessThan(4);
    expect(guessRate(dz)).toBeLessThan(0.05);
    for (const d of space(dz).all) expect(dz.lanes.filter(l => l.test(d.v)).length).toBe(1);
  });
});

describe('store launch solver', () => {
  const st = store.launch;
  const STORE_PAR = { layout: 'dateclust', store: 'btgood', old: 'export' };

  it('enumerates 80 designs, 3 pass, and par is clustering, Bigtable by parcel id, and Coldline for year two', () => {
    const sp = space(st);
    expect(sp.all.length).toBe(80);
    expect(sp.best.length).toBe(3);
    expect(sp.par).toBe(830);
    expect(sp.best.filter(d => d.v.bill === sp.par).map(d => d.p)).toEqual([STORE_PAR]);
  });

  it('the level answers pass, above par, and say why', () => {
    const s = score(st, space(st), { ...STORE_PAR, old: 'expire' });
    expect(s.passed).toBe(4);
    expect(s.par).toBe(false);
    expect(s.hint).toMatch(/Coldline/);
  });

  it('Spanner and Cloud SQL work but never fit the budget; a time-first key is slow', () => {
    const sp = space(st);
    expect(score(st, sp, { ...STORE_PAR, store: 'spanner' }).marks).toEqual([true, true, false, true]);
    expect(score(st, sp, { ...STORE_PAR, store: 'sql' }).marks[2]).toBe(false);
    expect(score(st, sp, { ...STORE_PAR, store: 'bthot' }).marks[1]).toBe(false);
    expect(score(st, sp, { layout: 'parcel', store: 'btgood', old: 'expire' }).marks[3]).toBe(false);
  });

  it('no habit bot passes, and a random clicker passes under 5%', () => {
    for (const [name, bot] of Object.entries(bots)) expect(score(st, space(st), bot(st, seeded(1))).passed, name).toBeLessThan(4);
    expect(guessRate(st)).toBeLessThan(0.05);
  });

  it('every design sits in exactly one chart row', () => {
    for (const d of space(st).all) expect(st.lanes.filter(l => l.test(d.v)).length).toBe(1);
    for (const d of space(spec).all) expect(spec.lanes.filter(l => l.test(d.v)).length).toBe(1);
  });
});

describe('recall', () => {
  const t0 = new Date('2026-12-05T10:00:00');
  it('a learned idea is not due at once, waits out the day, and comes back early on a later day', () => {
    const m = learn('fanout', t0, true);
    expect(isDue(m, t0)).toBe(false);
    expect(pickIncident([m], new Date('2026-12-05T10:10:00'))).toBeNull();
    const pick = pickIncident([m], new Date('2026-12-06T09:00:00'));
    expect(pick?.memory.ideaId).toBe('fanout');
    expect(pick?.due).toBe(false);
  });

  it('in a first session, an idea learned today comes back once, after another idea came between', () => {
    const a = learn('fanout', t0, true);
    const b = learn('least-access', new Date('2026-12-05T10:20:00'), true);
    const at = new Date('2026-12-05T10:40:00');
    expect(pickIncident([a], at)).toBeNull();
    expect(pickIncident([a, b], at)?.memory.ideaId).toBe('fanout');
    const reviewed = review(a, at, true, 'sure', 'v1');
    expect(pickIncident([reviewed, b], new Date('2026-12-05T11:00:00'))).toBeNull();
  });

  it('a missed first run comes back at the start of the very next level, as the level says', () => {
    const a = learn('fanout', t0, true);
    const b = learn('least-access', new Date('2026-12-05T10:20:00'), false);
    const at = new Date('2026-12-05T10:30:00');
    const pick = pickIncident([a, b], at, ['windows']);
    expect(pick?.memory.ideaId).toBe('least-access');
    expect(pick?.due).toBe(true);
  });

  it('a right answer minutes after learning is a learning step: a missed idea is still due tomorrow', () => {
    const m = learn('fanout', t0, false);
    const again = review(m, new Date('2026-12-05T10:30:00'), true, 'sure', 'v1');
    expect(again.card.due).toEqual(m.card.due);
    expect(pickIncident([again], new Date('2026-12-05T11:00:00'))).toBeNull();
    expect(pickIncident([again], new Date('2026-12-06T10:30:00'))?.due).toBe(true);
  });

  it('a right pick with a weak clue score is learned as Hard, not Good', () => {
    expect(+new Date(learn('fanout', t0, true, true).card.due)).toBeLessThan(+new Date(learn('fanout', t0, true).card.due));
  });

  it('a missed first run comes back sooner than a right one', () => {
    // Graded Again: due the next day. Hard would wait two.
    expect(+new Date(learn('fanout', t0, false).card.due) - +t0).toBeLessThanOrEqual(86_400_000);
    expect(+new Date(learn('fanout', t0, false).card.due)).toBeLessThan(+new Date(learn('fanout', t0, true).card.due));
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
    expect(nextIncident(s, course, t0)).toBeNull();
    const t1 = new Date('2026-12-06T10:00:00'), t2 = new Date('2026-12-09T10:00:00');
    const first = nextIncident(s, course, t1)!;
    s = answerIncident(s, t1, 'fanout', first.variant.id, true, 'sure');
    const second = nextIncident(s, course, t2)!;
    expect(second.variant.id).not.toBe(first.variant.id);
  });
});

describe('change orders', () => {
  for (const unit of course.units) {
    for (const c of unit.changes ?? []) {
      it(`${unit.id}:${c.id} bites, stays solvable and beats every bot`, () => {
        const base = space(unit.launch);
        const spec = withChange(unit.launch, c);
        const sp = space(spec);
        expect(sp.best.length, 'some design passes').toBeGreaterThan(0);
        // A change that relaxes a limit lets more designs pass; the goal is the new par, so a random design must rarely hit it.
        expect(sp.best.filter(d => d.v.bill === sp.par).length / sp.all.length, 'par guess rate').toBeLessThan(0.05);
        expect(guessRate(spec), 'pass guess rate').toBeLessThan(0.12);
        for (const [name, bot] of Object.entries(bots)) expect(score(spec, sp, bot(spec, seeded(1))).passed, name).toBeLessThan(4);
        // The old par design must stop being par: it fails a check, or something cheaper now passes.
        for (const d of base.best.filter(d => d.v.bill === base.par)) expect(score(spec, sp, d.p).par, 'old par still par').toBe(false);
        expect(/[–—]/.test(c.text), 'no dashes').toBe(false);
        const hints = JSON.stringify(unit.launch.cheapHint?.toString() ?? '');
        for (const d of c.dropTips ?? []) expect(unit.launch.cheapHint?.toString().includes(d.replace(/'/g, "\\'")) || hints.includes(d), `tip exists: ${d}`).toBe(true);
        for (const [from, to] of c.brief ?? []) { expect(unit.launch.brief.includes(from), `brief has: ${from}`).toBe(true); expect(/[–—]/.test(to)).toBe(false); }
      });
    }
  }
  it('every unit has at least one change order', () => {
    for (const u of course.units) expect(u.changes?.length ?? 0, u.id).toBeGreaterThan(0);
  });
});

describe('game state', () => {
  it('works out par for saves made before par was kept', () => {
    const parPicks = { orch: 'workflows', slots: 'own', watch: 'alert', undo: 'tt7' };
    const s = fresh();
    const old = { ...noLaunch(), first: parPicks, firstPassed: 4, tries: 1 };
    delete (old as { par?: boolean }).par;
    const off = { ...old, first: { ...parPicks, undo: 'snap' } };
    const out = backfillPar({ ...s, launches: { maintain: old, design: { ...off, first: null } } }, course);
    expect(out.launches.maintain.par).toBe(true);
    expect(out.launches.design.par).toBe(false);
    expect(backfillPar(out, course)).toBe(out);
  });

  it('scores the first launch and keeps it', () => {
    const t = new Date('2026-12-05T10:00:00');
    let s = fresh();
    s = launch(s, ingest, t, { ...PAR, workers: 'fixed2' }).state;
    s = launch(s, ingest, t, PAR).state;
    expect(s.launches.ingest.firstPassed).toBe(2);
    expect(s.launches.ingest.bestPassed).toBe(4);
    expect(s.launches.ingest.tries).toBe(2);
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

describe('launch maps show failure on the map', () => {
  for (const unit of course.units) for (const c of [undefined, ...(unit.changes ?? [])]) {
    const spec = c ? withChange(unit.launch, c) : unit.launch;
    it(`${unit.id}${c ? ` after ${c.id}` : ''}: a failing design shows red; one passing all four shows none`, () => {
      const sp = space(spec);
      for (const d of sp.all) {
        const sim = spec.sim(d.p, d.v);
        const red = sim.nodes.some(n => n.tone === 'bad') || sim.edges.some(e => e.tone === 'bad');
        if (!d.v.job || !d.v.fast || !d.v.safe) expect(red, JSON.stringify(d.p)).toBe(true);
        // Over budget may show red on the part that costs too much; a design passing all four shows none.
        else if (score(spec, sp, d.p).passed === 4) expect(red, JSON.stringify(d.p)).toBe(false);
      }
    });
  }
});

