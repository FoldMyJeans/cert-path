import { describe, expect, it } from 'vitest';
import { course } from '../../content/course';
import { guessLine, nearestShape } from './Predict';

const units = course.units.filter(u => ['train', 'serve', 'monitor'].includes(u.id));
const input = (l: (typeof units)[number]['levels'][number]) => l.idea.attempt.play?.kind ?? 'options';

describe('predict', () => {
  it('reads the guess as a straight line from the last seen point', () => {
    expect(guessLine(1, 3, 2)).toEqual([2, 3]);
  });
  it('picks the shape nearest the guess', () => {
    const shapes = [{ option: 'up', points: [2, 3] }, { option: 'flat', points: [1, 1] }];
    expect(nearestShape(guessLine(1, 3, 2), shapes)).toBe('up');
    expect(nearestShape(guessLine(1, 1.2, 2), shapes)).toBe('flat');
  });
});

describe('train, serve and monitor: Try it formats and rhythm', () => {
  for (const u of units) {
    it(`${u.id}: every play lands on real options, and the right one is reachable`, () => {
      for (const l of u.levels) {
        const a = l.idea.attempt, p = a.play;
        if (!p) continue;
        const ids = a.options.map(o => o.id);
        const hit = p.kind === 'slider' ? p.stops.flatMap(s => (s.option ? [s.option] : [])) : p.kind === 'predict' ? p.shapes.map(s => s.option) : p.kind === 'spot' ? p.items.map(i => i.option) : ids;
        for (const id of hit) expect(ids, `${l.id}: ${id}`).toContain(id);
        if (p.kind === 'predict') for (const s of p.shapes) expect(s.points.length, l.id).toBeGreaterThan(0);
      }
      expect(u.levels.filter(l => l.idea.attempt.play).length).toBeGreaterThanOrEqual(3);
    });
    it(`${u.id}: no 2 levels in a row share an input, and no 2 skips in a row`, () => {
      u.levels.slice(1).forEach((l, i) => {
        expect(input(l), `${u.levels[i].id} then ${l.id}`).not.toBe(input(u.levels[i]));
        expect(!!(l.skip?.length && u.levels[i].skip?.length), `${u.levels[i].id} then ${l.id}`).toBe(false);
      });
    });
  }
});
