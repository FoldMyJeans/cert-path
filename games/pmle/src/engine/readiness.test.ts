import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { fresh, finishLevel, finishMock, pitchMock, type GameState } from './game';
import { levelsOf } from './course';
import { CHECK_WINDOW, READY, readiness, readyForFull } from './readiness';
import { lastUnitCheck, mockPaper, mockResult, reviewItem, UNIT_CHECK, unitCheckOpen, type MockResult } from './mock';
import { rightIds } from './types';
import { parseSave } from './store';
import { SECTION_UNITS } from './record';

const now = new Date('2026-12-07T10:00:00');
const learnedAll = (): GameState => levelsOf(course).reduce((s, l) => finishLevel(s, now, l.id, l.idea.id, true, 3, 3, 6), fresh());

// Round 2: a tester saw every section at 40% on a landing page before playing. A fresh save reads 0 everywhere; 40%
// is exactly the recall weight with every idea learned and no checks taken, so that page held an old full save.
describe('a brand new player', () => {
  it('reads 0 in every section, onboarded or not', () => {
    for (const s of [fresh(), { ...fresh(), onboarded: true }]) expect(readiness(s, course, now).map(r => r.score)).toEqual(readiness(s, course, now).map(() => 0));
  });
  it('40% in every section means every idea learned and no checks', () => {
    expect(readiness(learnedAll(), course, now).every(r => Math.abs(r.score - 0.4) < 0.01)).toBe(true);
  });
});
const check = (by: Record<string, [number, number]>, unit?: string): MockResult => ({
  at: now.toISOString(), right: Object.values(by).reduce((a, r) => a + r[0], 0), total: Object.values(by).reduce((a, r) => a + r[1], 0), minutes: 5, bySection: by, ...(unit ? { unit } : {}),
});
const perfect = Object.fromEntries(SECTION_UNITS.map(id => [id, [CHECK_WINDOW, CHECK_WINDOW] as [number, number]]));

describe('practice readiness', () => {
  it('is zero everywhere on a new save, and not ready', () => {
    const rs = readiness(fresh(), course, now);
    expect(rs.map(r => r.unitId)).toEqual(SECTION_UNITS);
    expect(rs.every(r => r.score === 0 && r.checkAsked === 0 && r.learned === 0)).toBe(true);
    expect(readyForFull(rs)).toBe(false);
  });
  it('rises with recall alone, but recall alone never reads ready', () => {
    const rs = readiness(learnedAll(), course, now);
    expect(rs.every(r => r.score > 0 && r.learned === r.ideas)).toBe(true);
    expect(rs.every(r => r.score < READY)).toBe(true);
  });
  it('moves only the sections a check asked, and counts a small sample for less', () => {
    const base = learnedAll();
    const before = readiness(base, course, now);
    const one = readiness(finishMock(base, now, check({ data: [1, 1] })), course, now);
    const five = readiness(finishMock(base, now, check({ data: [5, 5] })), course, now);
    const at = (rs: typeof before, id: string) => rs.find(r => r.unitId === id)!.score;
    expect(at(one, 'data')).toBeGreaterThan(at(before, 'data'));
    expect(at(five, 'data')).toBeGreaterThan(at(one, 'data'));
    expect(at(one, 'train')).toBe(at(before, 'train'));
  });
  it('reads ready in full when every section checks well and recall holds', () => {
    const s = finishMock(learnedAll(), now, check(perfect));
    const rs = readiness(s, course, now);
    expect(rs.every(r => r.score >= READY && r.score <= 1)).toBe(true);
    expect(readyForFull(rs)).toBe(true);
  });
  it('counts only the newest answers: a bad old check falls out of the window', () => {
    let s = finishMock(learnedAll(), now, check({ train: [0, CHECK_WINDOW] }));
    const low = readiness(s, course, now).find(r => r.unitId === 'train')!;
    s = finishMock(s, now, check({ train: [CHECK_WINDOW, CHECK_WINDOW] }));
    const high = readiness(s, course, now).find(r => r.unitId === 'train')!;
    expect(high.checkRight).toBe(CHECK_WINDOW);
    expect(high.checkAsked).toBe(CHECK_WINDOW);
    expect(high.score).toBeGreaterThan(low.score);
  });
});

describe('saves from before readiness', () => {
  it('load with no checks, no pitch flag and old shaped checks, and readiness still reads', () => {
    const old = { ...fresh() } as Record<string, unknown>;
    delete old.mocks; delete old.mockPitched;
    const s = parseSave(JSON.stringify(old))!;
    expect(s).not.toBeNull();
    expect(s.mockPitched).toBeUndefined();
    expect(readiness(s, course, now).every(r => r.score === 0)).toBe(true);
    const withOld = parseSave(JSON.stringify({ ...learnedAll(), mocks: [{ at: now.toISOString(), right: 2, total: 3, minutes: 4, bySection: { data: [2, 3] }, ids: ['x'] }, null, 'junk'] }))!;
    expect(withOld.mocks).toHaveLength(1);
    expect(withOld.mocks![0].unit).toBeUndefined();
    expect(readiness(withOld, course, now).find(r => r.unitId === 'data')!.checkAsked).toBe(3);
  });
  it('keeps the new fields through a save round trip, and drops a bad one', () => {
    const s = pitchMock(finishMock(learnedAll(), now, check({ data: [3, 5] }, 'data')));
    const back = parseSave(JSON.stringify(s))!;
    expect(back.mockPitched).toBe(true);
    expect(back.mocks![0].unit).toBe('data');
    const bad = parseSave(JSON.stringify({ ...s, mockPitched: 'yes', mocks: [{ ...s.mocks![0], unit: 7 }] }))!;
    expect(bad.mockPitched).toBeUndefined();
    expect(bad.mocks![0].unit).toBeUndefined();
  });
});

describe('section check at the end of a unit', () => {
  it('opens only once every level of the unit is done', () => {
    const u = course.units[1];
    expect(unitCheckOpen(fresh(), course, u.id)).toBe(false);
    const s = u.levels.reduce((x, l) => finishLevel(x, now, l.id, l.idea.id, true, 3, 3, 6), fresh());
    expect(unitCheckOpen(s, course, u.id)).toBe(true);
    expect(unitCheckOpen(s, course, course.units[2].id)).toBe(false);
  });
  it('draws only from its own section, five questions, and records which section', () => {
    const s = learnedAll();
    for (const u of course.units) {
      for (const seed of [1, 2, 3]) {
        const paper = mockPaper(s, course, seed, UNIT_CHECK, u.id);
        expect(paper.length).toBe(UNIT_CHECK);
        expect(paper.every(q => q.unitId === u.id)).toBe(true);
        expect(new Set(paper.map(q => q.variant.id)).size).toBe(UNIT_CHECK);
      }
      const paper = mockPaper(s, course, 1, UNIT_CHECK, u.id);
      const r = mockResult(paper, paper.map(q => q.variant.correct), 3, now, u.id);
      expect(Object.keys(r.bySection)).toEqual([u.id]);
      expect(lastUnitCheck(finishMock(s, now, r), u.id)?.unit).toBe(u.id);
    }
  });
});

describe('per question review', () => {
  const all = course.units.flatMap(u => u.levels.flatMap(level => level.idea.incidents.map(variant => ({ unitId: u.id, level, variant }))));
  it('has a trap and a why for every question, whatever was picked', () => {
    expect(all.length).toBeGreaterThan(100);
    for (const m of all) {
      const picks: (string | null)[] = [null, rightIds(m.variant).join('+'), ...m.variant.options.map(o => o.id)];
      for (const p of picks) {
        const r = reviewItem(m, p);
        expect(r.trap.trim().length, `${m.variant.id} ${p}`).toBeGreaterThan(20);
        expect(r.why.trim().length, m.variant.id).toBeGreaterThan(20);
        expect(r.answer.length).toBe(m.variant.also ? 2 : 1);
      }
    }
  });
  it('names the wrong pick as the trap, and a wrong option of the same case when the pick was right', () => {
    const m = all.find(x => !x.variant.also)!;
    const wrong = m.variant.options.find(o => o.id !== m.variant.correct)!;
    const miss = reviewItem(m, wrong.id);
    expect(miss.right).toBe(false);
    expect(miss.picked).toEqual([wrong.label]);
    expect(miss.trap).toContain(wrong.consequence.trim().replace(/[.!?]$/, ''));
    const hit = reviewItem(m, m.variant.correct);
    expect(hit.right).toBe(true);
    const first = m.variant.options.find(o => o.id !== m.variant.correct)!;
    expect(hit.trap.startsWith(first.label.trim().replace(/[.!?]$/, ''))).toBe(true);
    expect(reviewItem(m, null).picked).toEqual([]);
    expect(reviewItem(m, null).trap).toBe(hit.trap);
  });
});
