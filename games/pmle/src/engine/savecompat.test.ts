// Old saves meet every update. Each fixture is a save a real player had at a past commit, played through that
// commit's own engine (see fixtures/saves). Loading it today must keep everything the player earned.
// Never delete a fixture: add one when the save's shape changes. See docs/save-compat.md.
import { describe, expect, it } from 'vitest';
import { parseSave } from './store';
import { migrate, REPLACED_CHANGE_ORDERS, SAVE_VERSION, specOf } from './compat';
import { fresh, launch, rec, streak, type GameState, type LaunchRecordV1 } from './game';
import { levelOfIdea } from './course';
import { normalize, sameDesign, score, space } from './launch';
import { progressScore } from './progress';
import { launchGrid } from './share';
import { course } from '../content/course';
import type { Unit } from './types';

// Every save fixture, as the raw text a browser or Firestore would hold.
const fixtures = Object.entries(import.meta.glob<string>('./fixtures/saves/*.json', { eager: true, query: '?raw', import: 'default' }))
  .map(([path, raw]) => ({ name: path.split('/').pop()!, raw })).sort((a, b) => a.name.localeCompare(b.name));
const NOW = new Date('2026-11-20T15:00:00Z');

const levels = new Map(course.units.flatMap(u => u.levels.map(l => [l.id, l] as const)));
const units = new Set(course.units.map(u => u.id));

describe('save fixtures', () => {
  it('there is at least one version 1 save, kept forever', () => {
    expect(fixtures.filter(f => JSON.parse(f.raw).version === 1).length).toBeGreaterThanOrEqual(4);
  });

  it('there is a version 2 save, as the engine writes it today, kept forever', () => {
    expect(fixtures.filter(f => JSON.parse(f.raw).version === 2).length).toBeGreaterThanOrEqual(2);
  });
});

describe.each(fixtures)('$name', ({ raw }) => {
  const old = JSON.parse(raw) as GameState & { version: number; launches: Record<string, LaunchRecordV1> };
  const s = parseSave(raw)!;

  it('loads, at the current version', () => {
    expect(s).not.toBeNull();
    expect(s.version).toBe(SAVE_VERSION);
  });

  it('migrate never refuses it', () => {
    expect(migrate(JSON.parse(raw)).version).toBe(SAVE_VERSION);
  });

  it('every done level stays done, and still names a level in the game', () => {
    expect(s.levelsDone).toEqual(old.levelsDone);
    for (const id of old.levelsDone) expect(levels.has(id), `level id ${id} no longer exists`).toBe(true);
    for (const id of old.testedOut ?? []) expect(levels.has(id), `tested out level ${id}`).toBe(true);
    expect(s.testedOut).toEqual(old.testedOut);
  });

  it('every learned idea keeps its recall state, and still names an idea and its incidents', () => {
    expect(s.memories.length).toBe(old.memories.length);
    for (const m of old.memories) {
      const now = s.memories.find(x => x.ideaId === m.ideaId);
      expect(now, `memory ${m.ideaId}`).toEqual(m);
      const level = levelOfIdea(course, m.ideaId);
      expect(level, `idea id ${m.ideaId} no longer exists`).toBeTruthy();
      const variants = new Set(level!.idea.incidents.map(v => v.id));
      for (const v of m.seen) expect(variants.has(v), `incident ${v} of ${m.ideaId}`).toBe(true);
    }
  });

  it('the level in progress stays where the player left it', () => {
    if (!old.inLevel) return;
    expect(s.inLevel).toEqual(old.inLevel);
    expect(levels.has(old.inLevel.levelId), `in-progress level ${old.inLevel.levelId}`).toBe(true);
  });

  it('every launch record keeps its tries, first try and best, under a key the game still has', () => {
    for (const [key, r] of Object.entries(old.launches)) {
      const moved = REPLACED_CHANGE_ORDERS[key];
      if (moved) {
        // Kept as it was, and the new order shows the player's tries.
        expect(s.archived?.launches[key], `archived ${key}`).toEqual(r);
        expect(s.launches[key]).toBeUndefined();
        const now = old.launches[moved] ?? null;
        expect(rec(s, moved).tries).toBe(now ? now.tries : r.tries);
        if (!now) expect(rec(s, moved).from).toBe(key);
        expect(specOf(moved), `replacement ${moved}`).not.toBeNull();
        continue;
      }
      expect(specOf(key), `launch key ${key} no longer exists`).not.toBeNull();
      expect(s.launches[key], key).toMatchObject(r as unknown as Record<string, unknown>);
    }
  });

  it('a launch won at par stays at par, and its first launch is stored', () => {
    for (const [key, r] of Object.entries(s.launches)) {
      if (old.launches[key]?.par) expect(r.par, key).toBe(true);
      expect(Array.isArray(r.firstMarks) && typeof r.firstPar === 'boolean', key).toBe(true);
      if (r.first) expect(r.firstMarks.filter(m => m.ok).length, key).toBe(r.firstPassed);
    }
  });

  it('streak, play history, practice checks and settings stay', () => {
    for (const k of ['seat', 'onboarded', 'days', 'freezes', 'examDay', 'examOutcome', 'motion', 'sound', 'minutes', 'events', 'mocks'] as const)
      expect(s[k], k).toEqual(old[k]);
    if (old.mockPitched) expect(s.mockPitched).toBe(true);
    expect(streak(s, NOW)).toEqual(streak(old, NOW));
    for (const m of old.mocks ?? []) for (const u of [...Object.keys(m.bySection), ...(m.unit ? [m.unit] : [])]) expect(units.has(u), `mock unit ${u}`).toBe(true);
  });

  it('progress never goes down, so a migrated copy never loses the sign in merge to an older one', () => {
    expect(progressScore(s)).toBeGreaterThanOrEqual(progressScore(old));
  });

  it('is idempotent: load, save, load again gives the same state', () => {
    const again = parseSave(JSON.stringify(s));
    expect(again).toEqual(s);
    expect(JSON.stringify(again)).toBe(JSON.stringify(s));
  });

  it('fits the cloud save limit', () => {
    expect(new TextEncoder().encode(JSON.stringify(s)).length).toBeLessThan(400000);
  });
});

describe('par is stored when earned', () => {
  const unit = course.units[0];
  const parPicks = space(unit.launch).parDesign!.p;
  let s = fresh();
  s = launch(s, unit, NOW, parPicks).state;

  // The same unit after a rebalance: the old par design now costs far more, so it is no longer par.
  const cheaper: Unit = { ...unit, launch: { ...unit.launch, judge: p => {
    const v = unit.launch.judge(p);
    return sameDesign(normalize(unit.launch, p), normalize(unit.launch, parPicks)) ? { ...v, bill: v.bill + 10000 } : v;
  } } };

  it('the rebalance really moves par', () => {
    expect(score(unit.launch, space(unit.launch), parPicks).par).toBe(true);
    expect(score(cheaper.launch, space(cheaper.launch), parPicks).par).toBe(false);
  });

  it('the record, the ending count and the share grid keep the win', () => {
    const loaded = parseSave(JSON.stringify(s))!;
    expect(rec(loaded, unit.id)).toMatchObject({ par: true, firstPar: true });
    expect(rec(loaded, unit.id).parBill).toBe(space(unit.launch).par);
    const grid = launchGrid([cheaper], id => rec(loaded, id));
    expect(grid[0].par).toBe(true);
    // Playing the rebalanced launch again does not take the par away either.
    const after = launch(loaded, cheaper, NOW, parPicks).state;
    expect(rec(after, unit.id)).toMatchObject({ par: true, firstPar: true, parBill: space(unit.launch).par });
  });

  it('a record from before the stored fields gets them once, then keeps them', () => {
    const { parBill: _a, firstPar: _b, firstMarks: _c, ...v1 } = rec(s, unit.id);
    const loaded = parseSave(JSON.stringify({ ...s, version: 1, launches: { [unit.id]: v1 } }))!;
    expect(rec(loaded, unit.id)).toMatchObject({ firstPar: true, parBill: space(unit.launch).par });
    expect(rec(loaded, unit.id).firstMarks.every(m => m.ok)).toBe(true);
  });
});
