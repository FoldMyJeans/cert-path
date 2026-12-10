import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { teaching } from '../content/teaching';
import { learn, review, pickVariant } from './recall';

const all = course.units.flatMap(u => u.levels.map(l => l.idea));

describe('teaching variants', () => {
  it('every listed id is a real incident variant', () => {
    const ids = new Set(all.flatMap(i => i.incidents.map(v => v.id)));
    for (const id of teaching) expect(ids.has(id), id).toBe(true);
  });

  it('the first showing tests the idea as taught; the teaching variants come next, before the rest', () => {
    const teaches = (id: string) => teaching.has(id);
    for (const idea of all) {
      const vs = idea.incidents;
      const fresh = vs.filter(v => teaches(v.id));
      if (!fresh.length) continue;
      const seen: string[] = [];
      const first = pickVariant(vs, seen, teaches);
      if (fresh.length < vs.length) expect(teaches(first.id), idea.id).toBe(false);
      seen.push(first.id);
      // Every teaching variant is reached within the next showings, one each.
      for (let k = 0; k < fresh.length; k++) {
        const v = pickVariant(vs, seen, teaches);
        expect(teaches(v.id), `${idea.id} showing ${k + 2}`).toBe(true);
        seen.push(v.id);
      }
    }
  });

  it('a miss on a first meeting does not count against the idea; a miss once seen does', () => {
    const t0 = new Date('2026-12-01T10:00:00');
    const m = learn('lookups', t0, true);
    const later = new Date('2026-12-09T10:00:00');
    const meet = review(m, later, false, 'sure', 'look-firestore', true);
    expect(meet.lapses).toBe(0);
    // Nothing learned about the idea itself, but it was due: it waits for tomorrow, not a second showing today.
    expect({ ...meet.card, due: m.card.due }).toEqual(m.card);
    expect(new Date(meet.card.due)).toEqual(new Date('2026-12-10T00:00:00'));
    expect(meet.seen).toContain('look-firestore');
    const again = review(meet, new Date('2026-12-10T10:00:00'), false, 'sure', 'look-firestore', false);
    expect(again.lapses).toBe(1);
  });
});

describe('new things are right twice', () => {
  it('a new thing right once comes back once more on the gap clock, then is done', async () => {
    const { pendingNew } = await import('./game');
    const m0 = learn('lookups', new Date('2026-12-01T10:00:00'), true);
    const first = pendingNew(course, { ...m0, seen: ['x'] })[0];
    expect(teaching.has(first.id)).toBe(true);
    const m1 = review({ ...m0, seen: ['x'] }, new Date('2026-12-04T10:00:00'), true, 'sure', first.id, true, true);
    expect(m1.once).toEqual([first.id]);
    const queue = pendingNew(course, m1).map(v => v.id);
    expect(queue[queue.length - 1]).toBe(first.id); // after the ones never met
    const m2 = review(m1, new Date('2026-12-07T10:00:00'), true, 'sure', first.id, false, true);
    expect(m2.once).toBeUndefined();
    expect(pendingNew(course, m2).map(v => v.id)).not.toContain(first.id);
  });
});
