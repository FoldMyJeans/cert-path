import type { ChangeOrder, Course, Picks, Unit } from './types';
import { levelOfIdea } from './course';
import { isFresh, learn, review, pickIncident, pickVariant, type Confidence, type Memory } from './recall';
import { score, space, withChange, type Score } from './launch';
import type { MockResult } from './mock';

export type MotionPref = 'system' | 'reduced' | 'full';

export interface LaunchRecord {
  first: Picks | null;
  firstPassed: number;
  firstBill: number | null;
  last: Picks | null;
  best: Picks | null;
  bestPassed: number;
  tries: number;
  /** Some launch hit par: all four checks at the lowest passing bill. Missing on saves from before it was kept. */
  par?: boolean;
}

export interface GameEvent {
  t: string;
  kind: string;
  data?: Record<string, unknown>;
}

export interface GameState {
  version: 1;
  /** The tour is done (it needs no sign up). */
  onboarded: boolean;
  levelsDone: string[];
  memories: Memory[];
  /** One launch record per unit, by unit id. */
  launches: Record<string, LaunchRecord>;
  /** Local days played, as YYYY-MM-DD. The streak counts showing up, never correctness. */
  days: string[];
  freezes: number;
  examDay: string | null;
  examOutcome: 'passed' | null;
  motion: MotionPref;
  sound: boolean;
  /** Minutes spent in levels, by day, for the pace check. */
  minutes: Record<string, number>;
  events: GameEvent[];
  /** Hearing day, the finale: how many of its incidents held. Missing until played. */
  hearing?: { held: number; at: string };
  /** Practice checks taken, newest last, at most 10 kept. Missing until one is taken. */
  mocks?: MockResult[];
}

export function fresh(): GameState {
  return {
    version: 1,
    onboarded: false,
    levelsDone: [],
    memories: [],
    launches: {},
    days: [],
    freezes: 1,
    examDay: null,
    examOutcome: null,
    motion: 'system',
    sound: false,
    minutes: {},
    events: [],
  };
}

/** A parsed save, checked and brought up to date. Anything unreadable or from another version starts fresh. */
export function fromSave(raw: unknown): GameState {
  if (!raw || typeof raw !== 'object') return fresh();
  const s = raw as GameState;
  if (s.version !== 1) return fresh();
  return { ...fresh(), ...s };
}

export const noLaunch = (): LaunchRecord => ({ first: null, firstPassed: 0, firstBill: null, last: null, best: null, bestPassed: 0, tries: 0, par: false });

/** Saves from before par was kept: work it out from the launches on record (first, best, last). */
export function backfillPar(s: GameState, course: Course): GameState {
  let launches = s.launches;
  for (const u of course.units) {
    const L = s.launches[u.id];
    if (!L || L.par !== undefined) continue;
    const sp = space(u.launch);
    const par = [L.first, L.best, L.last].some(p => p && score(u.launch, sp, p).par);
    launches = { ...launches, [u.id]: { ...L, par } };
  }
  return launches === s.launches ? s : { ...s, launches };
}

/** This unit's launch record, empty when never launched. */
export function rec(s: GameState, unitId: string): LaunchRecord {
  return s.launches[unitId] ?? noLaunch();
}

/** A unit is finished once its launch has been tried. The next unit opens then. */
export function unitOpen(s: GameState, course: Course, unitId: string): boolean {
  const i = course.units.findIndex(u => u.id === unitId);
  // Every earlier unit's launch, not only the one before: a gap never opens a later unit.
  return i <= 0 || course.units.slice(0, i).every(u => rec(s, u.id).tries > 0);
}

export function localDay(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

function log(s: GameState, now: Date, kind: string, data?: Record<string, unknown>): GameEvent[] {
  return [...s.events, { t: now.toISOString(), kind, data }].slice(-400);
}

function played(s: GameState, now: Date): Pick<GameState, 'days' | 'freezes'> {
  const d = localDay(now);
  if (s.days.includes(d)) return { days: s.days, freezes: s.freezes };
  const days = [...s.days, d];
  // One freeze earned for every 7 days in a row, at most 2 held.
  const run = streak({ ...s, days }, now).count;
  const freezes = run > 0 && run % 7 === 0 ? Math.min(2, s.freezes + 1) : s.freezes;
  return { days, freezes };
}

/**
 * Days in a row up to today (or yesterday, if today is not played yet).
 * A single missed day is bridged when a freeze is held; the bridge is shown, never a loss.
 */
export function streak(s: Pick<GameState, 'days' | 'freezes'>, now: Date): { count: number; today: boolean; bridged: number } {
  const set = new Set(s.days);
  const step = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
  let cur = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const today = set.has(localDay(cur));
  if (!today) cur = step(cur);
  let count = 0;
  let bridged = 0;
  let freezes = s.freezes;
  for (;;) {
    if (set.has(localDay(cur))) { count++; cur = step(cur); continue; }
    const before = step(cur);
    if (freezes > 0 && count > 0 && set.has(localDay(before))) { freezes--; bridged++; cur = before; continue; }
    break;
  }
  return { count, today, bridged };
}

// Actions. Each one is pure: state in, state out. The UI, the tests and the bot playtesters call the same functions.

export function finishOnboarding(s: GameState, now: Date, firstTryCorrect: boolean, ideaId: string): GameState {
  const has = s.memories.some(m => m.ideaId === ideaId);
  return {
    ...s,
    onboarded: true,
    memories: has ? s.memories : [...s.memories, learn(ideaId, now, firstTryCorrect)],
    ...played(s, now),
    events: log(s, now, 'onboard.done', { firstTryCorrect }),
  };
}

/** What the next level opens with. Null when nothing has been learned yet. */
export function nextIncident(s: GameState, course: Course, now: Date, exclude: string[] = []) {
  const pick = pickIncident(s.memories, now, exclude);
  if (!pick) return null;
  const level = levelOfIdea(course, pick.memory.ideaId);
  if (!level) return null;
  const variant = pickVariant(level.idea.incidents, pick.memory.seen);
  return { level, variant, due: pick.due };
}

/**
 * Level 1 on the day of the tour: the tour's idea comes back once, a few minutes after it was learned.
 * One early retrieval is the strongest boost there is, and it lets level 1 open like every other level.
 */
export function tourRecall(s: GameState, course: Course, levelId: string) {
  const tour = course.tour;
  if (!tour || course.units[0]?.levels[0]?.id !== levelId) return null;
  const m = s.memories.find(x => x.ideaId === tour.idea.id);
  if (!m || m.seen.length) return null;
  return { level: tour, variant: pickVariant(tour.idea.incidents, m.seen), due: false };
}

export function answerIncident(s: GameState, now: Date, ideaId: string, variantId: string, correct: boolean, confidence: Confidence, recall = false): GameState {
  const m0 = s.memories.find(m => m.ideaId === ideaId);
  const fresh = !!m0 && isFresh(m0, { id: variantId, recall: recall || undefined });
  return {
    ...s,
    memories: s.memories.map(m => (m.ideaId === ideaId ? review(m, now, correct, confidence, variantId, fresh) : m)),
    ...played(s, now),
    events: log(s, now, 'incident', { ideaId, variantId, correct, confidence, fresh }),
  };
}

export function finishLevel(s: GameState, now: Date, levelId: string, ideaId: string, attemptCorrect: boolean, clueRight: number, clueTotal: number, minutes: number, cases: string[] = []): GameState {
  const day = localDay(now);
  const known = s.memories.some(m => m.ideaId === ideaId);
  return {
    ...s,
    levelsDone: s.levelsDone.includes(levelId) ? s.levelsDone : [...s.levelsDone, levelId],
    // The level's new cases count as seen, so recall brings back wordings the player has not met yet.
    memories: known ? s.memories : [...s.memories, { ...learn(ideaId, now, attemptCorrect), seen: cases }],
    minutes: { ...s.minutes, [day]: (s.minutes[day] ?? 0) + minutes },
    ...played(s, now),
    events: log(s, now, 'level.done', { levelId, attemptCorrect, clueRight, clueTotal, minutes }),
  };
}

/** Where a launch record lives: the unit's id, or unit:change for a change order. */
export const launchKey = (unitId: string, change?: ChangeOrder) => (change ? `${unitId}:${change.id}` : unitId);

export function launch(s: GameState, unit: Unit, now: Date, picks: Picks, change?: ChangeOrder): { state: GameState; result: Score } {
  const spec = change ? withChange(unit.launch, change) : unit.launch;
  const key = launchKey(unit.id, change);
  const sp = space(spec);
  const result = score(spec, sp, picks);
  const L = rec(s, key);
  const firstTime = L.first === null;
  const better = result.passed > L.bestPassed || (result.passed === L.bestPassed && (L.best === null));
  return {
    result,
    state: {
      ...s,
      launches: { ...s.launches, [key]: {
        first: firstTime ? picks : L.first,
        firstPassed: firstTime ? result.passed : L.firstPassed,
        firstBill: firstTime ? result.v.bill : L.firstBill,
        last: picks,
        best: better ? picks : L.best,
        bestPassed: Math.max(L.bestPassed, result.passed),
        tries: L.tries + 1,
        par: !!L.par || result.par,
      } },
      ...played(s, now),
      events: log(s, now, 'launch', { unit: unit.id, change: change?.id ?? null, picks, passed: result.passed, bill: result.v.bill, first: firstTime }),
    },
  };
}

export function setExam(s: GameState, now: Date, day: string | null): GameState {
  return { ...s, examDay: day, examOutcome: null, events: log(s, now, 'exam.set', { day }) };
}

/** The exam went well: clear the date, keep the outcome. Not passing needs no action, only a new date. */
export function examPassed(s: GameState, now: Date): GameState {
  return { ...s, examDay: null, examOutcome: 'passed', events: log(s, now, 'exam.passed', { day: s.examDay }) };
}

/** A finished On call shift. Its minutes count toward pace like level minutes. */
export function finishOnCall(s: GameState, now: Date, answered: number, minutes: number): GameState {
  const day = localDay(now);
  return {
    ...s,
    minutes: { ...s.minutes, [day]: (s.minutes[day] ?? 0) + minutes },
    ...played(s, now),
    events: log(s, now, 'oncall.done', { answered, minutes }),
  };
}

/** Hearing day is done: the story's last scene. It can be replayed; the best shift is kept. */
export function finishHearing(s: GameState, now: Date, held: number, minutes: number): GameState {
  const day = localDay(now);
  return {
    ...s,
    hearing: { held: Math.max(held, s.hearing?.held ?? 0), at: now.toISOString() },
    minutes: { ...s.minutes, [day]: (s.minutes[day] ?? 0) + minutes },
    ...played(s, now),
    events: log(s, now, 'hearing.done', { held }),
  };
}

/** A practice check counts as play time and a day played. It never touches the recall schedule. */
export function finishMock(s: GameState, now: Date, r: MockResult): GameState {
  const day = localDay(now);
  return {
    ...s,
    mocks: [...(s.mocks ?? []), r].slice(-10),
    minutes: { ...s.minutes, [day]: (s.minutes[day] ?? 0) + r.minutes },
    ...played(s, now),
    events: log(s, now, 'mock.done', { right: r.right, total: r.total }),
  };
}

/** Every unit's launch has been tried: City Hall opens. */
export const hearingOpen = (s: GameState, course: Course) => course.units.every(u => rec(s, u.id).tries > 0);

export function setMotion(s: GameState, motion: MotionPref): GameState {
  return { ...s, motion };
}

/** Average minutes a day over the last 7 days that had play. 0 for a new player. */
export function minutesPerDay(s: GameState): number {
  const v = Object.keys(s.minutes).sort().slice(-7).map(k => s.minutes[k]);
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0;
}
