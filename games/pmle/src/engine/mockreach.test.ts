import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { MOCK_FULL, MOCK_SIZE, mockPaper, notReached, UNIT_CHECK } from './mock';
import { parseSave } from './store';
import { levelsOf } from './course';
import mid from './fixtures/saves/v1-e889033-mid-unit2.json';

// Round 3, note 12: 8 levels in, the practice check asked about ideas the game names later. A case that leans on a
// level the player has not done is left out until it is done, as the results say "No idea learned there yet".

const s = parseSave(JSON.stringify(mid))!;
const done = new Set(s.levelsDone);
const cases = course.units.flatMap(u => u.levels.flatMap(l => l.idea.incidents.map(v => ({ u, l, v }))));

describe('the practice check asks only what the player has reached', () => {
  it('finds cases of learned ideas that lean on later levels', () => {
    const learned = new Set(s.memories.map(m => m.ideaId));
    const later = cases.filter(c => learned.has(c.l.idea.id) && notReached(c.v, done));
    expect(later.length).toBeGreaterThan(0);
    // Each one names a level the player has not done.
    for (const c of later) expect(done.has(notReached(c.v, done)!)).toBe(false);
  });

  it('leaves them out of the practice check, the full length check and the section check', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const papers = [mockPaper(s, course, seed), mockPaper(s, course, seed, MOCK_FULL), mockPaper(s, course, seed, UNIT_CHECK, 'data')];
      for (const p of papers) expect(p.filter(q => notReached(q.variant, done)).map(q => q.variant.id)).toEqual([]);
    }
  });

  it('still fills the practice check 8 levels in', () => {
    expect(mockPaper(s, course, 3)).toHaveLength(MOCK_SIZE);
  });

  it('asks them once every level is done', () => {
    const all = new Set(levelsOf(course).map(l => l.id));
    expect(cases.filter(c => notReached(c.v, all)).map(c => c.v.id)).toEqual([]);
  });
});
