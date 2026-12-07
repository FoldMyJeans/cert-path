import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { fresh, noLaunch, slack, SLACK_DAYS, SLIP_DAYS } from './game';

describe('story clock', () => {
  it('starts with five weeks to spare, and each failed first launch costs a week, never below zero', () => {
    const s = fresh();
    expect(slack(s, course).days).toBe(SLACK_DAYS);
    const failed = { ...noLaunch(), tries: 2, firstPassed: 2, bestPassed: 4 };
    const clean = { ...noLaunch(), tries: 1, firstPassed: 4, bestPassed: 4 };
    const t = { ...s, launches: { ingest: failed, store: clean, analyze: failed } };
    expect(slack(t, course)).toEqual({ days: SLACK_DAYS - 2 * SLIP_DAYS, slips: 2 });
    const all = { ...s, launches: Object.fromEntries(course.units.map(u => [u.id, failed])) };
    expect(slack(all, course).days).toBe(0);
  });
});

describe('ending lines', () => {
  it('Dana says what the move took and what rework cost', async () => {
    const { danaEnding } = await import('../content/story');
    expect(danaEnding(0, 35, false)).toMatch(/^Two weeks, as promised/);
    expect(danaEnding(0, 35, true)).toMatch(/^Two months, not two weeks/);
    expect(danaEnding(2, 21, false)).toMatch(/Two weeks of rework/);
    expect(danaEnding(5, 0, true)).toMatch(/not one day left/);
    for (const l of [danaEnding(1, 28, true), danaEnding(5, 0, false)]) expect(l).not.toMatch(/[\u2013\u2014]/);
  });
});
