import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { facts } from '../content/facts';
import { namedAt, glossary } from '../content/glossary';
import { contentGates, allStrings } from './gates';
import { space } from './launch';
import { learn, review, pickIncident, isDue } from './recall';
import { fresh, finishLevel, finishOnboarding, launch, streak, answerIncident, nextIncident, tourRecall } from './game';
import { levelOfIdea, levelsOf, newCases } from './course';
import { pace, parseDay } from './exam';

// Course wide checks. Each unit's own launch is pinned in its unit-<id>.test.ts.

for (const u of course.units) contentGates(u, facts);

describe('the course as a whole', () => {
  const all = [course.tour!, ...levelsOf(course)];
  it('writes clue scenarios in a neutral voice: no scenario names the owner of one of its phrases', () => {
    for (const l of levelsOf(course)) {
      const c = l.idea.clue;
      if (!c) continue;
      for (const p of c.phrases) {
        if (!p.owner) continue;
        const name = p.owner[0].toUpperCase() + p.owner.slice(1);
        expect(new RegExp(`\\b${name}\\b`).test(c.scenario), `${l.id}: names ${name}`).toBe(false);
      }
    }
  });
  it('has a tour, four units in exam order, and unique level, idea and incident ids', () => {
    expect(course.tour).toBeDefined();
    expect(course.units.map(u => u.number)).toEqual([1, 2, 3, 4]);
    const ids = (xs: string[]) => expect(new Set(xs).size, xs.join()).toBe(xs.length);
    ids(all.map(l => l.id));
    ids(all.map(l => l.idea.id));
    ids(all.flatMap(l => l.idea.incidents.map(v => v.id)));
  });

  it('the tour idea comes back like a level idea', () => {
    expect(levelOfIdea(course, course.tour!.idea.id)?.id).toBe('tour');
    for (const v of course.tour!.idea.incidents) expect(v.options.some(o => o.id === v.correct), v.id).toBe(true);
    for (const s of allStrings(course.tour)) expect(s, s).not.toMatch(/[–—]/);
  });

  it('checks arrive one owner at a time: each launch adds at most one new owner', () => {
    const seen = new Set<string>();
    for (const u of course.units) {
      const owners = Object.keys(u.launch.checks);
      const fresh = owners.filter(o => !seen.has(o));
      if (u !== course.units[0]) expect(fresh.length, u.id).toBeLessThanOrEqual(1);
      owners.forEach(o => seen.add(o));
    }
    expect(seen.size).toBe(5);
  });

  it('every glossary term is named in the tour or in a real level', () => {
    const levelIds = new Set(all.map(l => l.id));
    for (const [t, at] of Object.entries(namedAt)) expect(levelIds.has(at), `${t} at ${at}`).toBe(true);
    for (const [t, d] of Object.entries(glossary)) expect(d, t).not.toMatch(/[–—]/);
  });

  it('no level uses a term before the level that names it', () => {
    const order = new Map(all.map((l, i) => [l.id, i]));
    const late: string[] = [];
    all.forEach((l, i) => {
      const text = [l.hook, l.symptom, l.idea.attempt.setup, l.idea.attempt.ask, ...l.idea.attempt.options.map(o => o.label)].join(' ');
      for (const [t, at] of Object.entries(namedAt)) {
        if ((order.get(at) ?? 0) <= i) continue;
        const re = new RegExp(`(?<![\\w-])${t.replace(/[.*+?^${}()|[\]\/]/g, '\\$&')}(?![\\w-])`, 'i');
        if (re.test(text)) late.push(`${l.id} uses "${t}" (named at ${at})`);
      }
    });
    expect(late).toEqual([]);
  });

  it('every launch has a finite par', () => {
    for (const u of course.units) expect(Number.isFinite(space(u.launch).par), u.id).toBe(true);
  });
});

describe('recall', () => {
  it('counts a first miss on new ground as Hard, not a lapse; a recall case or a second meeting does count', () => {
    const now = new Date('2026-12-01T09:00:00');
    const later = new Date('2026-12-04T09:00:00');
    const idea = levelsOf(course)[0].idea;
    const extend = idea.incidents.find(v => !v.recall)!;
    let s = finishLevel(finishOnboarding(fresh(), now, true, course.tour!.idea.id), now, levelsOf(course)[0].id, idea.id, true, 3, 3, 5, []);
    s = answerIncident(s, later, idea.id, extend.id, false, 'sure', false);
    const m1 = s.memories.find(m => m.ideaId === idea.id)!;
    expect(m1.lapses).toBe(0);
    expect(m1.seen).toContain(extend.id);
    expect(new Date(m1.card.due).getTime() - later.getTime()).toBe(24 * 60 * 60 * 1000);
    // Seen today, so it does not come back the same day.
    expect(pickIncident(s.memories, new Date('2026-12-04T15:00:00'), [course.tour!.idea.id])).toBeNull();
    s = answerIncident(s, later, idea.id, extend.id, false, 'sure', false);
    expect(s.memories.find(m => m.ideaId === idea.id)!.lapses).toBe(1);
    s = answerIncident(s, later, idea.id, 'any-recall-case', false, 'sure', true);
    expect(s.memories.find(m => m.ideaId === idea.id)!.lapses).toBe(2);
  });
  it('tags as recall only cases whose answer matches Try it in kind, and never every case of an idea', () => {
    for (const l of levelsOf(course)) expect(l.idea.incidents.every(v => v.recall), l.id).toBe(false);
  });
  const t0 = new Date('2026-12-05T10:00:00');
  it('an idea learned in a sitting comes back once, 30 minutes or more later, then waits for another day', () => {
    const m = learn('count-once', t0, true);
    expect(pickIncident([m], new Date('2026-12-05T10:20:00'))).toBeNull();
    const back = pickIncident([m], new Date('2026-12-05T10:40:00'));
    expect(back?.memory.ideaId).toBe('count-once');
    expect(back?.due).toBe(false);
    const after = review(m, new Date('2026-12-05T10:40:00'), true, 'sure', 'x');
    expect(pickIncident([after], new Date('2026-12-05T11:30:00'))).toBeNull();
  });
  it('a learned idea is not due at once, waits out the day, and comes back early on a later day', () => {
    const m = learn('count-once', t0, true);
    expect(isDue(m, t0)).toBe(false);
    expect(pickIncident([m], new Date('2026-12-05T10:10:00'))).toBeNull();
    const pick = pickIncident([m], new Date('2026-12-06T09:00:00'));
    expect(pick?.memory.ideaId).toBe('count-once');
    expect(pick?.due).toBe(false);
  });

  it('a miss brings the idea back sooner than a sure hit', () => {
    const m = learn('count-once', t0, true);
    const later = new Date('2026-12-08T10:00:00');
    const hit = review(m, later, true, 'sure', 'v1');
    const miss = review(m, later, false, 'sure', 'v1');
    expect(+new Date(miss.card.due)).toBeLessThan(+new Date(hit.card.due));
    expect(miss.lapses).toBe(1);
  });

  it('the tour seeds a memory that opens a later level with fresh wording each time', () => {
    let s = finishOnboarding(fresh(), t0, true, 'count-once');
    expect(s.onboarded).toBe(true);
    expect(nextIncident(s, course, t0)).toBeNull();
    const t1 = new Date('2026-12-06T10:00:00'), t2 = new Date('2026-12-09T10:00:00');
    const first = nextIncident(s, course, t1)!;
    expect(first.level.id).toBe('tour');
    s = answerIncident(s, t1, 'count-once', first.variant.id, true, 'sure');
    const second = nextIncident(s, course, t2)!;
    expect(second.variant.id).not.toBe(first.variant.id);
  });
});

describe('level 1 on tour day', () => {
  it('opens with the tour idea once, then never again the same way', () => {
    const t = new Date('2026-12-05T10:00:00');
    const first = course.units[0].levels[0].id;
    let s = finishOnboarding(fresh(), t, true, 'count-once');
    const r = tourRecall(s, course, first)!;
    expect(r.level.id).toBe('tour');
    expect(tourRecall(s, course, course.units[0].levels[1].id)).toBeNull();
    s = answerIncident(s, t, 'count-once', r.variant.id, true, 'sure');
    expect(tourRecall(s, course, first)).toBeNull();
  });
});

describe('game state', () => {
  it('scores the first launch and keeps the best', () => {
    const t = new Date('2026-12-05T10:00:00');
    const u = course.units[0];
    const sp = space(u.launch);
    const par = sp.best.find(d => d.v.bill === sp.par)!.p;
    const miss = sp.all.find(d => !d.all4)!.p;
    let s = fresh();
    s = launch(s, u, t, miss).state;
    s = launch(s, u, t, par).state;
    expect(s.launches[u.id].firstPassed).toBeLessThan(Object.keys(u.launch.checks).length);
    expect(s.launches[u.id].bestPassed).toBe(Object.keys(u.launch.checks).length);
    expect(s.launches[u.id].par).toBe(true);
    expect(s.launches[u.id].tries).toBe(2);
  });

  it('finishing a level learns its idea once', () => {
    const l = course.units[0].levels[0];
    const t = new Date('2026-12-05T10:00:00');
    let s = finishLevel(fresh(), t, l.id, l.idea.id, true, 2, 2, 6);
    s = finishLevel(s, t, l.id, l.idea.id, true, 2, 2, 6);
    expect(s.memories.filter(m => m.ideaId === l.idea.id).length).toBe(1);
    expect(s.levelsDone).toEqual([l.id]);
  });

  it('counts days in a row, bridges one missed day with a freeze, and never goes negative', () => {
    const s = { days: ['2026-12-01', '2026-12-02', '2026-12-04'], freezes: 1 };
    expect(streak(s, new Date('2026-12-04T09:00:00')).count).toBe(3);
    expect(streak(s, new Date('2026-12-05T09:00:00')).count).toBe(3);
    expect(streak({ ...s, freezes: 0 }, new Date('2026-12-04T09:00:00')).count).toBe(1);
    expect(streak({ days: [], freezes: 1 }, new Date('2026-12-04T09:00:00')).count).toBe(0);
  });
});

describe('exam pace', () => {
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

describe('Try it', () => {
  it('offers at most three options, so a miss leaves a real second choice and never a guessing grid', () => {
    for (const l of [course.tour!, ...levelsOf(course)]) expect(l.idea.attempt.options.length, l.id).toBeLessThanOrEqual(3);
  });
});

describe('new cases', () => {
  it('every level plays at least two new cases of its own idea, at least one with a different answer than Try it', () => {
    for (const l of levelsOf(course)) {
      const cases = newCases(l.idea);
      expect(cases.length, l.id).toBe(Math.max(2, l.idea.cases?.length ?? 0));
      expect(cases.some(c => c.correct !== l.idea.attempt.correct), l.id).toBe(true);
    }
  });
  it('marks the cases seen, so recall brings back wordings the player has not met', () => {
    const l = levelsOf(course)[0];
    const ids = newCases(l.idea).map(c => c.id);
    const s = finishLevel(fresh(), new Date('2026-12-07T10:00:00'), l.id, l.idea.id, true, 1, 1, 6, ids);
    expect(s.memories.find(m => m.ideaId === l.idea.id)!.seen).toEqual(ids);
  });
});

