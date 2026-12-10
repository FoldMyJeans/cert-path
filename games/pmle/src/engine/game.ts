import type { ChangeOrder, Course, Owner, Picks, Unit } from './types';
import { levelOfIdea } from './course';
import { learn, review, pickIncident, pickVariant, type Confidence, type Memory } from './recall';
import { score, space, total, withChange, type Score } from './launch';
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
  /** How many checks this launch scores. */
  total: number;
  /** Some launch passed every check. */
  cleared: boolean;
  /** Some launch hit par: every check at the lowest passing bill. */
  par: boolean;
  /**
   * Par's bill when the record was won, or at the latest launch while it is not won yet. Stored, so a later rebalance
   * of the launch never takes back a par the player already earned. Null when no design passes every check.
   */
  parBill: number | null;
  /** The first launch was the par design, as judged when it was played. The share grid reads this, never a rescore. */
  firstPar: boolean;
  /** One mark per check of the first launch, in check order, as judged when it was played. */
  firstMarks: LaunchMark[];
  /** Set when the record was carried over from a change order that was replaced: the old order's key. */
  from?: string;
}

export interface LaunchMark { owner: Owner; ok: boolean }

/** A launch record in the shape a version 1 save held it, before the stored par fields. */
export type LaunchRecordV1 = Omit<LaunchRecord, 'parBill' | 'firstPar' | 'firstMarks' | 'from'>;

export interface GameEvent {
  t: string;
  kind: string;
  data?: Record<string, unknown>;
}

/** Where Find the clue stands: each phrase sorted, then (from the second unit) an owner for each phrase that points to the answer. */
export type ClueStep = 'sort' | 'sorted' | 'owners' | 'done';
export interface ClueSave {
  sorts: Record<string, 'decides' | 'detail'>;
  owners: Record<string, Owner>;
  step: ClueStep;
}

export const LEVEL_BEATS = ['incident', 'attempt', 'clue', 'done'] as const;
export type LevelBeat = typeof LEVEL_BEATS[number];

/** A level in progress, saved at every step so a reload or a closed phone opens it where the player left it. One at a time. */
export interface LevelProgress {
  levelId: string;
  beat: LevelBeat;
  /** The level opened with an incident, so the step row still shows it once it is answered. */
  incident: boolean;
  /** Time spent in the level so far, in milliseconds. */
  ms: number;
  /** The first pick in Try it, once run. It is the one that counts. */
  attemptPick?: string;
  attemptCorrect?: boolean;
  clue?: ClueSave;
  /** The Find the clue score, once done: [right, total]. */
  clueScore?: [number, number];
  /** The player's own line on the Done step. */
  said?: string;
  compared?: boolean;
  /** The incident pick that opened the level, once committed, with how sure the player was. It stays locked. */
  incidentPick?: string;
  incidentConf?: 'sure' | 'unsure';
  /** The line picked in the idea check on the Done step (-1: none of these), and its result. It stays locked. */
  matchPick?: number;
  match?: 'yes' | 'no';
}

export interface GameState {
  /** The save's shape. A shape change bumps it and adds a step to migrate in compat.ts: see docs/save-compat.md. */
  version: 2;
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
  /** Levels the player tested out of: both exam cases right, so the level counts as done without playing it. */
  testedOut?: string[];
  /** Practice checks taken, newest last, at most 10 kept. Missing until one is taken, and on saves from before. */
  mocks?: MockResult[];
  /** The player has seen the practice check's first pitch. Missing on saves from before. */
  mockPitched?: boolean;
  /** The level being played, at its last step. Missing on saves from before, and once the level is finished. */
  inLevel?: LevelProgress | null;
  /**
   * Records kept verbatim for launches that no longer have a screen (change orders replaced under a new id), so nothing
   * a player earned is ever deleted. Missing until a save has one.
   */
  archived?: { launches: Record<string, LaunchRecordV1> };
}

export function fresh(): GameState {
  return {
    version: 2,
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

export const noLaunch = (): LaunchRecord => ({ first: null, firstPassed: 0, firstBill: null, last: null, best: null, bestPassed: 0, tries: 0, total: 0, cleared: false, par: false, parBill: null, firstPar: false, firstMarks: [] });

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

/** The review's conditions: units whose launch proves one, and how many have passed every check. */
export function conditions(s: GameState, course: Course): { met: number; total: number; open: Unit[] } {
  const units = course.units.filter(u => u.condition);
  const open = units.filter(u => !rec(s, u.id).cleared);
  return { met: units.length - open.length, total: units.length, open };
}

/** The story ends when the last launch passes every check and every condition holds. */
export function storyEnded(s: GameState, course: Course): boolean {
  return rec(s, course.units[course.units.length - 1].id).cleared && conditions(s, course).open.length === 0;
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

/** The tour, "How a model learns", is done or skipped. Level 1 opens next. */
export function finishTour(s: GameState, now: Date, skipped: boolean): GameState {
  return { ...s, onboarded: true, ...played(s, now), events: log(s, now, 'onboard.done', { skipped }) };
}

export function chooseSeat(s: GameState, now: Date, seat: Seat): GameState {
  return { ...s, seat, events: log(s, now, 'seat', { seat }) };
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

export function answerIncident(s: GameState, now: Date, ideaId: string, variantId: string, correct: boolean, confidence: Confidence): GameState {
  return {
    ...s,
    memories: s.memories.map(m => (m.ideaId === ideaId ? review(m, now, correct, confidence, variantId) : m)),
    ...played(s, now),
    events: log(s, now, 'incident', { ideaId, variantId, correct, confidence }),
  };
}

export function finishLevel(s: GameState, now: Date, levelId: string, ideaId: string, attemptCorrect: boolean, clueRight: number, clueTotal: number, minutes: number,
  /** The player's own check: did their one line say what the idea says? "no" brings the idea back as soon as a weak clue does. */
  selfCheck?: 'yes' | 'part' | 'no' | 'testout' | null): GameState {
  const day = localDay(now);
  const known = s.memories.some(m => m.ideaId === ideaId);
  // A test out: both exam cases right. The level counts as done, the idea is learned as Good, so it still comes back for review.
  if (selfCheck === 'testout') {
    const done = { ...s, events: log(s, now, 'level.testout', { levelId, passed: true, minutes }) };
    return {
      ...done,
      levelsDone: s.levelsDone.includes(levelId) ? s.levelsDone : [...s.levelsDone, levelId],
      testedOut: [...new Set([...(s.testedOut ?? []), levelId])],
      inLevel: s.inLevel?.levelId === levelId ? null : s.inLevel,
      memories: known ? s.memories : [...s.memories, learn(ideaId, now, true)],
      minutes: { ...s.minutes, [day]: (s.minutes[day] ?? 0) + minutes },
      ...played(s, now),
      events: log(done, now, 'level.done', { levelId, attemptCorrect: true, clueRight: 0, clueTotal: 0, minutes, testedOut: true }),
    };
  }
  return {
    ...s,
    levelsDone: s.levelsDone.includes(levelId) ? s.levelsDone : [...s.levelsDone, levelId],
    inLevel: s.inLevel?.levelId === levelId ? null : s.inLevel,
    memories: known ? s.memories : [...s.memories, learn(ideaId, now, attemptCorrect, (clueTotal > 0 && clueRight * 2 < clueTotal) || selfCheck === 'no')],
    minutes: { ...s.minutes, [day]: (s.minutes[day] ?? 0) + minutes },
    ...played(s, now),
    events: log(s, now, 'level.done', { levelId, attemptCorrect, clueRight, clueTotal, minutes, ...(selfCheck ? { selfCheck } : {}) }),
  };
}

/** Keeps the level's current step and answers, so the local and cloud save carry them. */
export function saveLevelStep(s: GameState, p: LevelProgress): GameState {
  return { ...s, inLevel: p };
}

/** The saved step for this level, or null when there is none. */
export function levelStep(s: GameState, levelId: string): LevelProgress | null {
  return s.inLevel?.levelId === levelId ? s.inLevel : null;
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
  // Best is the design that passes most checks, and among those the lowest bill plus expected loss, so par always shows the par design.
  const was = L.best === null ? null : score(spec, sp, L.best).v;
  const better = result.passed > L.bestPassed || (result.passed === L.bestPassed && (was === null || total(result.v) < total(was) || (total(result.v) === total(was) && result.v.bill < was.bill)));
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
        total: result.total,
        cleared: L.cleared || result.passed === result.total,
        par: L.par || result.par,
        // Par as it stood when this was played: kept once won, so a rebalance cannot take the win back.
        parBill: L.par ? L.parBill : Number.isFinite(sp.par) ? sp.par : null,
        firstPar: firstTime ? result.par : L.firstPar,
        firstMarks: firstTime ? result.checks.map(c => ({ owner: c.owner, ok: c.ok })) : L.firstMarks,
        ...(L.from ? { from: L.from } : {}),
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

/** A practice check counts as play time and a day played. It never touches the recall schedule. */
/** The practice check's pitch has been seen, so it shows once. */
export const pitchMock = (s: GameState): GameState => (s.mockPitched ? s : { ...s, mockPitched: true });

export function finishMock(s: GameState, now: Date, r: MockResult): GameState {
  const day = localDay(now);
  return {
    ...s,
    mocks: [...(s.mocks ?? []), r].slice(-10),
    mockPitched: true,
    minutes: { ...s.minutes, [day]: (s.minutes[day] ?? 0) + r.minutes },
    ...played(s, now),
    events: log(s, now, 'mock.done', { right: r.right, total: r.total }),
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
