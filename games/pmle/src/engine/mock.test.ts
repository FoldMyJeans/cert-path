import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { fresh, finishLevel, finishMock, type GameState } from './game';
import { MOCK_FULL, MOCK_PACE_MIN, MOCK_SIZE, mockOpen, mockPaper, mockResult, quotas } from './mock';
import { levelsOf } from './course';
import { parseSave } from './store';
import { progressScore } from './progress';

const now = new Date('2026-12-07T10:00:00');
const ALL = ['lowcode', 'data', 'train', 'serve', 'pipeline', 'monitor'];

function learnedAll(): GameState {
  return levelsOf(course).reduce((s, l) => finishLevel(s, now, l.id, l.idea.id, true, 3, 3, 6), fresh());
}

describe('practice check', () => {
  it('splits questions by the exam weights', () => {
    expect(quotas(MOCK_SIZE, ALL)).toEqual({ lowcode: 2, data: 2, train: 3, serve: 3, pipeline: 3, monitor: 2 });
    expect(Object.values(quotas(MOCK_SIZE, ['lowcode', 'monitor'])).reduce((a, b) => a + b, 0)).toBe(MOCK_SIZE);
  });
  it('paces like the exam: two hours for 50 to 60 questions', () => {
    expect(MOCK_PACE_MIN).toBeGreaterThanOrEqual(120 / 60);
    expect(MOCK_PACE_MIN).toBeLessThanOrEqual(120 / 50);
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
    expect(ALL.map(count)).toEqual([2, 2, 3, 3, 3, 2]);
    // Interleaved, not section by section.
    expect(paper.slice(0, 3).every(q => q.unitId === paper[0].unitId)).toBe(false);
    // Repeatable from its seed.
    expect(mockPaper(learnedAll(), course, 7).map(q => q.variant.id)).toEqual(paper.map(q => q.variant.id));
  });
  it('never asks one idea or one fix twice while others are left', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const paper = mockPaper(learnedAll(), course, seed);
      expect(new Set(paper.map(q => q.level.idea.id)).size, `seed ${seed}`).toBe(paper.length);
      const fixes = paper.map(q => q.variant.options.find(o => o.id === q.variant.correct)!.label);
      expect(new Set(fixes).size, `seed ${seed}`).toBe(paper.length);
    }
  });
  it('fills a full length paper the size of the exam once everything is learned', () => {
    const full = mockPaper(learnedAll(), course, 9, MOCK_FULL);
    expect(full).toHaveLength(MOCK_FULL);
    expect(new Set(full.map(q => q.variant.id)).size).toBe(MOCK_FULL);
  });
  it('never asks one idea twice in a row, and asks exam length cases first', () => {
    for (const seed of [1, 2, 3, 9]) {
      const full = mockPaper(learnedAll(), course, seed, MOCK_FULL);
      full.forEach((q, i) => i && expect(q.level.idea.id, `seed ${seed} at ${i}`).not.toBe(full[i - 1].level.idea.id));
    }
    const exams = course.units.flatMap(u => u.levels.flatMap(l => l.idea.incidents)).filter(v => v.exam).length;
    const short = mockPaper(learnedAll(), course, 3);
    if (exams >= 60) expect(short.filter(q => q.variant.exam).length).toBeGreaterThanOrEqual(MOCK_SIZE - 3);
  });
  it('asks for two answers in about one case in eight', () => {
    const full = mockPaper(learnedAll(), course, 9, MOCK_FULL);
    expect(full.filter(q => q.variant.also).length).toBeGreaterThanOrEqual(Math.min(6, Math.round(MOCK_FULL / 8)));
    const short = mockPaper(learnedAll(), course, 3);
    expect(short.filter(q => q.variant.also).length).toBeGreaterThanOrEqual(2);
  });
  it('scores a pick two case only when both picks are right', () => {
    const two = course.units.flatMap(u => u.levels.flatMap(l => l.idea.incidents.map(v => ({ unitId: u.id, level: l, variant: v })))).find(q => q.variant.also);
    expect(two, 'at least one pick two case').toBeTruthy();
    const v = two!.variant;
    const wrong = v.options.find(o => o.id !== v.correct && o.id !== v.also)!.id;
    expect(mockResult([two!], [[v.also!, v.correct].join('+')], 2, now).right).toBe(1);
    expect(mockResult([two!], [[v.correct, wrong].sort().join('+')], 2, now).right).toBe(0);
    expect(mockResult([two!], [v.correct], 2, now).right).toBe(0);
  });
  it('draws only from learned ideas, spreading one section across its ideas', () => {
    const ls = course.units[0].levels.slice(0, 2);
    const s = ls.reduce((x, l) => finishLevel(x, now, l.id, l.idea.id, true, 3, 3, 6), fresh());
    const paper = mockPaper(s, course, 1);
    expect(paper.every(q => ls.some(l => l.id === q.level.id))).toBe(true);
    const per = ls.map(l => paper.filter(q => q.level.id === l.id).length);
    // Ideas take turns: each gets half, unless it runs out of cases and the other fills in.
    ls.forEach((l, k) => {
      const other = ls[1 - k].idea.incidents.length;
      const fair = Math.min(l.idea.incidents.length, Math.max(Math.floor(paper.length / 2), paper.length - other));
      expect(per[k]).toBeGreaterThanOrEqual(Math.min(fair, Math.floor(paper.length / 2)));
      expect(per[k]).toBeLessThanOrEqual(Math.min(l.idea.incidents.length, Math.max(Math.ceil(paper.length / 2), paper.length - other)));
    });
  });
  it('scores by section, counts a blank as wrong, and never moves the recall schedule', () => {
    const s = learnedAll();
    const paper = mockPaper(s, course, 3);
    const picks = paper.map((q, i) => (i === 0 ? null : [q.variant.correct, q.variant.also].filter(Boolean).join('+')));
    const r = mockResult(paper, picks, 25, now);
    expect(r.right).toBe(MOCK_SIZE - 1);
    expect(Object.values(r.bySection).reduce((a, x) => a + x[1], 0)).toBe(MOCK_SIZE);
    const after = finishMock(s, now, r);
    expect(after.mocks).toHaveLength(1);
    expect(after.memories).toEqual(s.memories);
    // The cloud copy's score counts real play only: a check neither raises nor lowers it.
    expect(progressScore(after)).toBe(progressScore(s));
  });
  it('asks other cases next time where the section has them', () => {
    const s = learnedAll();
    const first = mockPaper(s, course, 3);
    const after = finishMock(s, now, mockResult(first, first.map(() => null), 25, now));
    const again = mockPaper(after, course, 4);
    expect(again.filter(q => first.some(f => f.variant.id === q.variant.id))).toHaveLength(0);
  });
  it('keeps at most ten checks', () => {
    const s = learnedAll();
    const paper = mockPaper(s, course, 3);
    let x = s;
    for (let k = 0; k < 12; k++) x = finishMock(x, now, mockResult(paper, paper.map(() => null), 25, now));
    expect(x.mocks).toHaveLength(10);
  });
  it('loads a save from before checks existed, and keeps checks through a save', () => {
    const old = JSON.parse(JSON.stringify(fresh()));
    delete old.mocks;
    const loaded = parseSave(JSON.stringify(old))!;
    expect(loaded).not.toBeNull();
    expect(loaded.mocks).toBeUndefined();
    expect(mockPaper(loaded, course, 1)).toEqual([]);
    const s = learnedAll();
    const paper = mockPaper(s, course, 3);
    const withMock = finishMock(s, now, mockResult(paper, paper.map(() => null), 25, now));
    expect(parseSave(JSON.stringify(withMock))!.mocks).toEqual(withMock.mocks);
  });
});
