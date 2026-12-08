import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { fresh, type GameState } from './game';
import { learn } from './recall';
import { finishMock, mockOpen, mockPaper, mockResult, quotas, sectionOfIdea } from './mock';
import { teaching } from '../content/teaching';

const ideas = course.units.flatMap(u => u.levels.map(l => l.idea.id));
const withIdeas = (ids: string[]): GameState => ({ ...fresh(), onboarded: true, memories: ids.map(id => ({ ...learn(id, new Date('2026-12-01'), true), seen: [] })) });

describe('practice check', () => {
  it('opens at four learned ideas', () => {
    expect(mockOpen(withIdeas(ideas.slice(0, 3)))).toBe(false);
    expect(mockOpen(withIdeas(ideas.slice(0, 4)))).toBe(true);
  });
  it('splits questions by the exam weights', () => {
    const q = quotas(15, [1, 2, 3, 4, 5]);
    expect(Object.values(q).reduce((a, b) => a + b, 0)).toBe(15);
    expect(q[2]).toBeGreaterThanOrEqual(q[4]);
  });
  it('every idea counts toward a section', () => {
    for (const id of ideas) expect(sectionOfIdea(id), id).toBeGreaterThan(0);
  });
  const s = withIdeas(ideas);
  const paper = mockPaper(s, course, 7);
  it('asks fifteen, never one case twice, never one idea twice in a row', () => {
    expect(paper).toHaveLength(15);
    expect(new Set(paper.map(m => m.variant.id)).size).toBe(15);
    for (let i = 1; i < paper.length; i++) expect(paper[i].level.idea.id === paper[i - 1].level.idea.id, `${i}`).toBe(false);
  });
  it('asks only what was learned, and no new thing the level never taught before it was met', () => {
    const few = withIdeas(ideas.slice(0, 5));
    for (const m of mockPaper(few, course, 3)) {
      expect(ideas.slice(0, 5)).toContain(m.level.idea.id);
      expect(teaching.has(m.variant.id), m.variant.id).toBe(false);
    }
  });
  it('asks exam length cases first where an idea has them', () => {
    const hasExam = course.units.some(u => u.levels.some(l => l.idea.incidents.some(v => v.exam)));
    if (!hasExam) return;
    expect(paper.filter(m => m.variant.exam).length).toBeGreaterThanOrEqual(12);
  });
  it('the next check draws other cases first', () => {
    const r = mockResult(paper, paper.map(m => m.variant.correct), 20, new Date('2026-12-08'));
    expect(r.right).toBe(15);
    const again = mockPaper(finishMock(s, r), course, 8);
    expect(again.filter(m => r.ids!.includes(m.variant.id)).length).toBeLessThanOrEqual(3);
  });
  it('scores blanks as wrong and keeps ten checks at most', () => {
    const r = mockResult(paper, paper.map(() => null), 5, new Date());
    expect(r.right).toBe(0);
    let t = s;
    for (let k = 0; k < 12; k++) t = finishMock(t, r);
    expect(t.mocks).toHaveLength(10);
  });
});
