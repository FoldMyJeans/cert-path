import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { fresh, finishLevel, finishMock, type GameState } from './game';
import { MOCK_SIZE, mockOpen, mockPaper, mockResult, quotas } from './mock';
import { levelsOf } from './course';

const now = new Date('2026-12-07T10:00:00');

function learnedAll(): GameState {
  return levelsOf(course).reduce((s, l) => finishLevel(s, now, l.id, l.idea.id, true, 3, 3, 6, []), fresh());
}

describe('practice check', () => {
  it('splits questions by the exam weights', () => {
    expect(quotas(12, ['intake', 'board', 'night', 'window'])).toEqual({ intake: 4, board: 3, night: 2, window: 3 });
    expect(Object.values(quotas(12, ['intake', 'night'])).reduce((a, b) => a + b, 0)).toBe(12);
  });
  it('opens only after a few ideas are learned', () => {
    expect(mockOpen(fresh(), course)).toBe(false);
    expect(mockOpen(learnedAll(), course)).toBe(true);
  });
  it('draws a full, mixed paper in exam proportions with no repeated case', () => {
    const paper = mockPaper(learnedAll(), course, 7);
    expect(paper).toHaveLength(MOCK_SIZE);
    expect(new Set(paper.map(q => q.variant.id)).size).toBe(MOCK_SIZE);
    const count = (id: string) => paper.filter(q => q.unitId === id).length;
    expect([count('intake'), count('board'), count('night'), count('window')]).toEqual([4, 3, 2, 3]);
    // Interleaved, not section by section.
    expect(paper.slice(0, 4).every(q => q.unitId === 'intake')).toBe(false);
    // Repeatable from its seed.
    expect(mockPaper(learnedAll(), course, 7).map(q => q.variant.id)).toEqual(paper.map(q => q.variant.id));
  });
  it('draws only from learned ideas, spreading one section across its ideas', () => {
    const ls = course.units[0].levels.slice(0, 2);
    const s = ls.reduce((x, l) => finishLevel(x, now, l.id, l.idea.id, true, 3, 3, 6, []), fresh());
    const paper = mockPaper(s, course, 1);
    expect(paper.every(q => ls.some(l => l.id === q.level.id))).toBe(true);
    const per = ls.map(l => paper.filter(q => q.level.id === l.id).length);
    // Ideas take turns: each gets half, unless it runs out of cases and the other fills in.
    ls.forEach((l, k) => expect(per[k]).toBe(Math.min(l.idea.incidents.length, paper.length - Math.min(ls[1 - k].idea.incidents.length, Math.floor(paper.length / 2)))));
  });
  it('scores by section, counts a blank as wrong, and never moves the recall schedule', () => {
    const s = learnedAll();
    const paper = mockPaper(s, course, 3);
    const picks = paper.map((q, i) => (i === 0 ? null : q.variant.correct));
    const r = mockResult(paper, picks, 20, now);
    expect(r.right).toBe(MOCK_SIZE - 1);
    expect(Object.values(r.bySection).reduce((a, x) => a + x[1], 0)).toBe(MOCK_SIZE);
    const after = finishMock(s, now, r);
    expect(after.mocks).toHaveLength(1);
    expect(after.memories).toEqual(s.memories);
  });
  it('asks other cases next time where the section has them', () => {
    const s = learnedAll();
    const first = mockPaper(s, course, 3);
    const after = finishMock(s, now, mockResult(first, first.map(() => null), 20, now));
    const again = mockPaper(after, course, 4);
    const repeats = again.filter(q => first.some(f => f.variant.id === q.variant.id));
    expect(repeats).toHaveLength(0);
  });
});
