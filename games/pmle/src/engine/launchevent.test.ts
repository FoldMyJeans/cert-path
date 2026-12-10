import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { broken, eventMonth, space, total, withChange } from './launch';

// From Unit 2 on, every launch ends with a mid-month event that can break the player's own build.
// The event must bite some designs that passed, spare others, and price a swap the player can see.

const later = course.units.filter(u => u.number >= 2);

describe('mid-month launch events', () => {
  it('every launch from Unit 2 has an event', () => {
    expect(later.length).toBeGreaterThan(0);
    for (const u of later) expect(u.event, u.id).toBeTruthy();
  });

  for (const u of later) {
    const ev = u.event!;
    const spec = u.launch;
    const passing = space(spec).best;

    it(`${u.id}: the event breaks some designs that passed every check, and spares others`, () => {
      const hit = passing.filter(d => broken(spec, ev, d.p).length > 0);
      expect(hit.length, 'designs the event breaks').toBeGreaterThan(0);
      expect(hit.length, 'designs that ride it out').toBeLessThan(passing.length);
    });

    it(`${u.id}: a broken design can be fixed by swapping one part`, () => {
      const hit = passing.filter(d => broken(spec, ev, d.p).length > 0);
      const fixable = hit.some(d => spec.columns.some(c => c.options.some(o => {
        const m = eventMonth(spec, ev, d.p, { key: c.key, id: o.id });
        return m.fee > 0 && m.score.passed === m.score.total;
      })));
      expect(fixable).toBe(true);
    });

    it(`${u.id}: the swap fee is shown, counted once, and only when a part changes`, () => {
      expect(ev.fee).toBeGreaterThan(0);
      expect(ev.feeWhy.length).toBeGreaterThan(5);
      const d = passing[0];
      const keep = eventMonth(spec, ev, d.p);
      expect(keep.fee).toBe(0);
      expect(keep.month).toBe(total(keep.score.v));
      // Swapping a part for the one already there is no swap.
      const c = spec.columns.find(c => d.p[c.key])!;
      expect(eventMonth(spec, ev, d.p, { key: c.key, id: d.p[c.key]! }).fee).toBe(0);
      const other = c.options.find(o => o.id !== d.p[c.key])!;
      const swapped = eventMonth(spec, ev, d.p, { key: c.key, id: other.id });
      expect(swapped.fee).toBe(ev.fee);
      expect(swapped.month).toBe(swapped.score.v.bill + ev.fee + (swapped.score.v.loss ?? 0));
    });

    it(`${u.id}: under the event, par still follows the rule: lowest bill plus priced loss among designs that pass`, () => {
      const sp = space(withChange(spec, ev));
      expect(sp.parDesign, 'some design passes under the event').toBeTruthy();
      for (const d of sp.best) expect(total(d.v)).toBeGreaterThanOrEqual(total(sp.parDesign!.v));
    });
  }

  it('a swap names a real part', () => {
    const u = later[0];
    expect(() => eventMonth(u.launch, u.event!, space(u.launch).best[0].p, { key: 'nope', id: 'x' })).toThrow();
  });
});
