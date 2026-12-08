import type { ChangeOrder, Course, IncidentVariant, Picks, Unit } from './types';
import { levelOfIdea } from './course';
import { gapReady, isDue, learn, review, pickIncident, pickVariant, sameDay, tomorrow, type Confidence, type Memory } from './recall';
import { missedIdeas, score, space, withChange, type Score } from './launch';
import { isFresh, teaching } from '../content/teaching';
import type { MockResult } from './mock';

export type Seat = 'engineer' | 'analyst' | 'manager';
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
  seat: Seat | null;
  /** The first incident is done (it needs no sign up and no seat). */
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
  /** Finished practice checks, newest last. They never move the recall schedule. */
  mocks?: MockResult[];
}

export function fresh(): GameState {
  return {
    version: 1,
    seat: null,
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
  const s = raw as GameState & { launch?: LaunchRecord };
  if (s.version !== 1) return fresh();
  // Saves from before units: one launch record, which was Ingest's.
  if (s.launch && !s.launches) { s.launches = { ingest: s.launch }; delete s.launch; }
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

/** The bank's conditions: units whose launch proves one, and how many have passed all four checks. */
export function conditions(s: GameState, course: Course): { met: number; total: number; open: Unit[] } {
  const units = course.units.filter(u => u.condition);
  const open = units.filter(u => rec(s, u.id).bestPassed !== 4);
  return { met: units.length - open.length, total: units.length, open };
}

/** Weeks of slack the plan starts with before the bank's lease ends, and what a failed first launch costs. */
export const SLACK_DAYS = 35, SLIP_DAYS = 7;

/**
 * The story clock: days to spare before the lease ends. Every launch whose first try failed a check cost a week
 * of rework. Retries are free in play, but not on the calendar, so the ending can say how close it was.
 */
export function slack(s: GameState, course: Course): { days: number; slips: number } {
  const slips = course.units.filter(u => { const r = rec(s, u.id); return r.tries > 0 && r.firstPassed < 4; }).length;
  return { days: Math.max(0, SLACK_DAYS - SLIP_DAYS * slips), slips };
}

/** The story ends when the last launch passes all four and every condition holds. */
export function storyEnded(s: GameState, course: Course): boolean {
  return rec(s, course.units[course.units.length - 1].id).bestPassed === 4 && conditions(s, course).open.length === 0;
}

export function localDay(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

function log(s: GameState, now: Date, kind: string, data?: Record<string, unknown>): GameEvent[] {
  // Enough for a whole course and months of On call: the record (engine/record.ts) is built from this log.
  return [...s.events, { t: now.toISOString(), kind, data }].slice(-3000);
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

export function chooseSeat(s: GameState, now: Date, seat: Seat): GameState {
  return { ...s, seat, events: log(s, now, 'seat', { seat }) };
}

/** The idea's new things still to meet or get right once: missed ones first, then the ones never shown. */
export function pendingNew(course: Course, m: Memory): IncidentVariant[] {
  const vs = levelOfIdea(course, m.ideaId)?.idea.incidents ?? [];
  const retry = (m.retry ?? []).map(id => vs.find(v => v.id === id)).filter((v): v is IncidentVariant => !!v);
  const again = (m.once ?? []).map(id => vs.find(v => v.id === id)).filter((v): v is IncidentVariant => !!v);
  // Missed ones first, then ones never met, then a second right answer for ones right once.
  return [...retry, ...vs.filter(v => teaching.has(v.id) && !m.seen.includes(v.id)), ...again];
}

/** A new thing for this idea is due on its own clock, while the idea itself is not. */
export const gapDue = (course: Course, m: Memory, now: Date) => !isDue(m, now) && gapReady(m, now) && pendingNew(course, m).length > 0;

/** The variant to show for a memory: on the gap clock, the next new thing; otherwise the usual pick. */
export function variantFor(course: Course, m: Memory, gap: boolean): IncidentVariant | null {
  const level = levelOfIdea(course, m.ideaId);
  if (!level) return null;
  return (gap && pendingNew(course, m)[0]) || pickVariant(level.idea.incidents, m.seen, id => teaching.has(id), level.idea.attempt.correct);
}

/** What the next level opens with. Null when nothing has been learned yet. */
export function nextIncident(s: GameState, course: Course, now: Date, exclude: string[] = []) {
  const pick = pickIncident(s.memories, now, exclude, m => gapDue(course, m, now));
  if (!pick) return null;
  const level = levelOfIdea(course, pick.memory.ideaId);
  const variant = variantFor(course, pick.memory, pick.gap);
  if (!level || !variant) return null;
  // Learned today: a right answer now is a learning step, and the idea still comes back tomorrow.
  const today = !!pick.memory.card.last_review && new Date(pick.memory.card.last_review).toDateString() === now.toDateString();
  return { level, variant, due: pick.due, today, fresh: isFresh(variant.id, pick.memory.seen), gap: pick.gap };
}

export function answerIncident(s: GameState, now: Date, ideaId: string, variantId: string, correct: boolean, confidence: Confidence): GameState {
  const seen = s.memories.find(m => m.ideaId === ideaId)?.seen ?? [];
  return {
    ...s,
    // A new thing shown while the idea is not due is on its own clock: it leaves the idea's schedule alone.
    memories: s.memories.map(m => (m.ideaId === ideaId ? review(m, now, correct, confidence, variantId, isFresh(variantId, m.seen), teaching.has(variantId) && !isDue(m, now), teaching.has(variantId)) : m)),
    ...played(s, now),
    events: log(s, now, 'incident', { ideaId, variantId, correct, confidence, ...(isFresh(variantId, seen) ? { fresh: true } : {}) }),
  };
}

export function finishLevel(s: GameState, now: Date, levelId: string, ideaId: string, attemptCorrect: boolean, clueRight: number, clueTotal: number, minutes: number): GameState {
  const day = localDay(now);
  const known = s.memories.some(m => m.ideaId === ideaId);
  return {
    ...s,
    levelsDone: s.levelsDone.includes(levelId) ? s.levelsDone : [...s.levelsDone, levelId],
    memories: known ? s.memories : [...s.memories, learn(ideaId, now, attemptCorrect, clueTotal > 0 && clueRight * 2 < clueTotal)],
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
  // A failed first launch is a test too: the ideas behind the slots it got wrong come back on call now.
  // Not a lapse (the launch mixes several ideas at once), only an earlier review.
  const missed = firstTime && !change ? missedIdeas(spec, sp, picks) : [];
  const memories = missed.length ? s.memories.map(m => (missed.includes(m.ideaId) && new Date(m.card.due) > now
    // Reviewed today already: it comes back tomorrow, not twice in one day.
    ? { ...m, card: { ...m.card, due: sameDay(m.shown ?? m.card.last_review, now) ? tomorrow(now) : new Date(now) } } : m)) : s.memories;
  const better = result.passed > L.bestPassed || (result.passed === L.bestPassed && (L.best === null));
  return {
    result,
    state: {
      ...s,
      memories,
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
      events: log(s, now, 'launch', { unit: unit.id, change: change?.id ?? null, picks, passed: result.passed, bill: result.v.bill, first: firstTime, ...(missed.length ? { recall: missed } : {}) }),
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

export function setMotion(s: GameState, motion: MotionPref): GameState {
  return { ...s, motion };
}

/** Average minutes a day over the last 7 days that had play. 0 for a new player. */
export function minutesPerDay(s: GameState): number {
  const v = Object.keys(s.minutes).sort().slice(-7).map(k => s.minutes[k]);
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0;
}
