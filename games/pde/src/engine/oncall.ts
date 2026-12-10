import type { Course, IncidentVariant, Level } from './types';
import { levelOfIdea, levelsOf } from './course';
import type { GameEvent, GameState } from './game';
import { gapDue, localDay, rec, variantFor } from './game';
import { isDue, shownToday, tomorrow, type Memory } from './recall';
import { isFresh } from '../content/teaching';
import { DAY, dayOf, pace, parseDay, type PacePlan } from './exam';

// On call: the daily queue of incidents that are due. With an exam date, final review adds every idea once.

export interface Call {
  level: Level;
  variant: IncidentVariant;
  memory: Memory;
  why: 'due' | 'final';
  /** The variant brings in something new beside the idea: framed as new, and a miss does not count. */
  fresh: boolean;
  /** A new thing on its own clock: the idea itself is not due, and its schedule is left alone. */
  gap?: boolean;
}

/** Rough minutes a level and a launch take, for the pace check. Measured play replaces these later. */
export const LEVEL_MINUTES = 7;
export const LAUNCH_MINUTES = 6;

export function minutesLeft(s: GameState, course: Course): number {
  const levels = levelsOf(course).filter(l => !s.levelsDone.includes(l.id)).length;
  const launches = course.units.filter(u => !rec(s, u.id).tries).length;
  return levels * LEVEL_MINUTES + launches * LAUNCH_MINUTES;
}

/**
 * Pace: minutes in this course over calendar days, since the later of first play and 14 days ago.
 * Under 3 days of play in that window, or no play in it at all, there is no pace yet (0).
 */
export function paceMinutes(s: GameState, now: Date): number {
  const today = dayOf(now);
  const from = today - 13 * DAY;
  const days = Object.keys(s.minutes)
    .map(k => ({ t: parseDay(k), m: s.minutes[k] }))
    .filter((d): d is { t: number; m: number } => d.t !== null && d.t >= from && d.t <= today);
  if (days.length < 3) return 0;
  const first = Math.min(...days.map(d => d.t));
  const span = Math.round((today - first) / DAY) + 1;
  return Math.round(days.reduce((a, d) => a + d.m, 0) / span);
}

export function plan(s: GameState, course: Course, now: Date): PacePlan {
  return pace(s.examDay, dayOf(now), minutesLeft(s, course), levelsOf(course).length, paceMinutes(s, now));
}

/** Final review starts this many days before the exam. Null outside final review. */
function finalStart(s: GameState, course: Course, now: Date): number | null {
  const p = plan(s, course, now);
  if (p.status !== 'final') return null;
  return parseDay(s.examDay)! - (p.finalDays ?? 1) * DAY;
}

/**
 * The queue. Due ideas, most overdue first.
 * In final review, every idea not yet reviewed since final review began comes back once,
 * strongest first and weakest last, so the shakiest ideas are freshest on exam day.
 */
export function onCallQueue(s: GameState, course: Course, now: Date): Call[] {
  const levelOf = (m: Memory) => levelOfIdea(course, m.ideaId);
  const toCall = (m: Memory, why: Call['why'], gap = false): Call | null => {
    const level = levelOf(m);
    const variant = variantFor(course, m, gap);
    if (!level || !variant) return null;
    return { level, memory: m, variant, why, fresh: isFresh(variant.id, m.seen), gap };
  };
  const start = finalStart(s, course, now);
  if (start !== null) {
    const since = (m: Memory) => (m.card.last_review ? dayOf(new Date(m.card.last_review)) : -Infinity);
    return s.memories
      .filter(m => since(m) < start)
      .sort((a, b) => b.card.stability - a.card.stability)
      .map(m => toCall(m, 'final'))
      .filter((c): c is Call => !!c);
  }
  // An idea comes back at most once a day, here as at the start of a level.
  const due = s.memories
    .filter(m => isDue(m, now) && !shownToday(m, now))
    .sort((a, b) => +new Date(a.card.due) - +new Date(b.card.due))
    .map(m => toCall(m, 'due'));
  // Then the new things due on their own clock, so a player who never misses still meets every one.
  const gaps = s.memories.filter(m => gapDue(course, m, now) && !shownToday(m, now)).map(m => toCall(m, 'due', true));
  return [...due, ...gaps].filter((c): c is Call => !!c);
}

/** When the next idea falls due, for a quiet On call card. Null with nothing learned. */
export function nextDue(s: GameState, now: Date): Date | null {
  // A due idea already shown today waits for tomorrow.
  const later = s.memories.filter(m => !isDue(m, now) || shownToday(m, now)).map(m => (isDue(m, now) ? tomorrow(now) : new Date(m.card.due)));
  if (!later.length) return null;
  return new Date(Math.min(...later.map(d => +d)));
}

export interface Calibration {
  sureRight: number;
  sureWrong: number;
  unsureRight: number;
  unsureWrong: number;
  /** Share of Sure answers that were right, 0 to 100. Null under 15 Sure answers: too few to say. First meetings with new things do not count. */
  sureRate: number | null;
}

export function calibration(events: GameEvent[], since?: string): Calibration {
  const c = { sureRight: 0, sureWrong: 0, unsureRight: 0, unsureWrong: 0 };
  for (const e of events) {
    // A first meeting with something new says little about how well you judge what you know.
    if (e.kind !== 'incident' || (since && e.t < since) || e.data?.fresh) continue;
    const sure = e.data?.confidence === 'sure';
    const right = e.data?.correct === true;
    if (sure && right) c.sureRight++;
    else if (sure) c.sureWrong++;
    else if (right) c.unsureRight++;
    else c.unsureWrong++;
  }
  const sure = c.sureRight + c.sureWrong;
  return { ...c, sureRate: sure >= 15 ? Math.round((c.sureRight / sure) * 100) : null };
}

/** Did the player already clear On call today? Used for the quiet card's wording. */
export function shiftDoneToday(s: GameState, now: Date): boolean {
  const d = localDay(now);
  return s.events.some(e => e.kind === 'oncall.done' && localDay(new Date(e.t)) === d);
}
