import { describe, expect, it } from 'vitest';
import { ingest } from '../content/ingest';
import { course } from '../content/course';
import { answerIncident, examPassed, finishLevel, finishOnCall, fresh, setExam, type GameState } from './game';
import { calibration, minutesLeft, nextDue, onCallQueue, paceMinutes, plan } from './oncall';

const t0 = new Date('2026-12-01T09:00:00');
const at = (days: number) => new Date(t0.getTime() + days * 86400000);

function allLevels(day = 0): GameState {
  let s = fresh();
  ingest.levels.forEach((l, i) => { s = finishLevel(s, at(day), l.id, l.idea.id, i % 2 === 0, 2, 2, 7); });
  return s;
}

describe('on call queue', () => {
  it('is empty right after learning, and holds every idea once they fall due, most overdue first', () => {
    const s = allLevels();
    expect(onCallQueue(s, course, at(0))).toEqual([]);
    expect(nextDue(s, at(0))).not.toBeNull();
    const q = onCallQueue(s, course, at(60));
    expect(q.length).toBe(4);
    const dues = q.map(c => +new Date(c.memory.card.due));
    expect([...dues].sort((a, b) => a - b)).toEqual(dues);
  });

  it('an answered incident leaves the queue', () => {
    let s = allLevels();
    const q = onCallQueue(s, course, at(60));
    s = answerIncident(s, at(60), q[0].memory.ideaId, q[0].variant.id, true, 'sure');
    expect(onCallQueue(s, course, at(60)).map(c => c.memory.ideaId)).not.toContain(q[0].memory.ideaId);
  });

  it('final review brings every idea back once, weakest last, even when none is due', () => {
    // Learned before final review began (two days for 16 ideas).
    let s = allLevels(-3);
    s = setExam(s, at(1), '2026-12-03');
    expect(plan(s, course, at(1)).status).toBe('final');
    const q = onCallQueue(s, course, at(1));
    expect(q.length).toBe(4);
    expect(q.every(c => c.why === 'final')).toBe(true);
    const stab = q.map(c => c.memory.card.stability);
    expect([...stab].sort((a, b) => b - a)).toEqual(stab);
    for (const c of q) s = answerIncident(s, at(1), c.memory.ideaId, c.variant.id, true, 'sure');
    expect(onCallQueue(s, course, at(1))).toEqual([]);
  });

  it('passing the exam clears the date and keeps the outcome', () => {
    const s = examPassed(setExam(fresh(), t0, '2026-12-03'), at(3));
    expect(s.examDay).toBeNull();
    expect(s.examOutcome).toBe('passed');
  });
});

describe('calibration and pace', () => {
  it('counts sure and unsure answers, and says nothing about Sure under 15 answers', () => {
    let s = fresh();
    s = answerIncident(s, t0, 'fanout', 'a', true, 'sure');
    s = answerIncident(s, t0, 'fanout', 'b', false, 'sure');
    s = answerIncident(s, t0, 'fanout', 'c', true, 'unsure');
    const c = calibration(s.events);
    expect([c.sureRight, c.sureWrong, c.unsureRight, c.unsureWrong]).toEqual([1, 1, 1, 0]);
    expect(c.sureRate).toBeNull();
    for (let i = 0; i < 12; i++) s = answerIncident(s, t0, 'fanout', 'd', true, 'sure');
    expect(calibration(s.events).sureRate).toBeNull();
    s = answerIncident(s, t0, 'fanout', 'd', true, 'sure');
    expect(calibration(s.events).sureRate).toBe(93);
  });

  it('has no pace under 3 days of play, then averages over calendar days', () => {
    let s = fresh();
    s = finishOnCall(s, at(0), 2, 10);
    s = finishOnCall(s, at(2), 2, 10);
    expect(paceMinutes(s, at(2))).toBe(0);
    s = finishOnCall(s, at(3), 2, 10);
    expect(paceMinutes(s, at(3))).toBe(8); // 30 minutes over 4 calendar days
  });

  it('counts the minutes left on the path', () => {
    expect(minutesLeft(fresh(), course)).toBe(20 * 7 + 5 * 6);
    expect(minutesLeft(allLevels(), course)).toBe(6 + 4 * (4 * 7 + 6));
  });
});

describe('unit gates', () => {
  it('a unit opens only when every earlier launch is done', async () => {
    const { unitOpen, launch: doLaunch } = await import('./game');
    const { store } = await import('../content/store');
    const t = new Date('2026-12-05T10:00:00');
    let s = fresh();
    s = doLaunch(s, store, t, { layout: 'dateclust', store: 'btgood', old: 'export' }).state;
    expect(unitOpen(s, course, 'store')).toBe(false);
    expect(unitOpen(s, course, 'analyze')).toBe(false);
    s = doLaunch(s, ingest, t, { in: 'pubsub', work: 'stream', workers: 'auto', write: 'alo', access: 'sub' }).state;
    expect(unitOpen(s, course, 'analyze')).toBe(true);
  });
});

describe('once a day', () => {
  it('an idea answered today leaves the queue until tomorrow, even after a failed launch brings it forward', async () => {
    const { launch } = await import('./game');
    const t = new Date('2026-12-01T09:00:00');
    let s: GameState = { ...fresh(), onboarded: true };
    for (const l of ingest.levels) s = finishLevel(s, t, l.id, l.idea.id, true, 2, 2, 4);
    // A first launch with the job on the wrong subscription and too much access: it fails, ideas come back.
    const bad = Object.fromEntries(ingest.launch.columns.map(c => [c.key, c.options[0].id]));
    s = launch(s, ingest, new Date('2026-12-03T10:00:00'), bad).state;
    const later = new Date('2026-12-03T11:00:00');
    const first = onCallQueue(s, course, later);
    expect(first.length).toBeGreaterThan(0);
    for (const c of first) s = answerIncident(s, later, c.memory.ideaId, c.variant.id, true, 'sure');
    expect(onCallQueue(s, course, new Date('2026-12-03T12:00:00'))).toEqual([]);
  });

  it('a launch on the day an idea was learned sends it back tomorrow, not today', async () => {
    const { launch } = await import('./game');
    const t = new Date('2026-12-01T09:00:00');
    let s: GameState = { ...fresh(), onboarded: true };
    for (const l of ingest.levels) s = finishLevel(s, t, l.id, l.idea.id, true, 2, 2, 4);
    const bad = Object.fromEntries(ingest.launch.columns.map(c => [c.key, c.options[0].id]));
    s = launch(s, ingest, new Date('2026-12-01T10:00:00'), bad).state;
    expect(onCallQueue(s, course, new Date('2026-12-01T11:00:00'))).toEqual([]);
    expect(onCallQueue(s, course, new Date('2026-12-02T08:00:00')).length).toBeGreaterThan(0);
  });

  it('a miss on something new waits for tomorrow instead of serving the next new thing today', () => {
    const t = new Date('2026-12-01T09:00:00');
    let s: GameState = { ...fresh(), onboarded: true };
    for (const l of ingest.levels) s = finishLevel(s, t, l.id, l.idea.id, true, 2, 2, 4);
    const day = new Date('2026-12-09T10:00:00');
    let served = 0;
    for (let k = 0; k < 6; k++) {
      const q = onCallQueue(s, course, day);
      if (!q.length) break;
      served++;
      s = answerIncident(s, day, q[0].memory.ideaId, q[0].variant.id, false, 'sure');
    }
    // Each idea at most once that day.
    const ids = s.events.filter(e => e.kind === 'incident').map(e => e.data?.ideaId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(served).toBeLessThanOrEqual(ingest.levels.length);
  });
});
