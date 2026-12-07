import { describe, expect, it } from 'vitest';
import { window } from '../content/window';
import { factsWindow } from '../content/facts-window';
import { tourFacts, nameFacts } from '../content/facts';
import { contentGates } from './gates';
import { score, space, swaps, withChange } from './launch';

contentGates(window, [...tourFacts, ...nameFacts, ...factsWindow]);

describe('window launch', () => {
  const spec = window.launch;
  const sp = space(spec);
  const par = { share: 'sharing', hide: 'agg', old: 'nearline', undo: 'snapshot', keys: 'default' };

  it('pins the design space and par', () => {
    expect(sp.all.length).toBe(720);
    expect(sp.best.length).toBeGreaterThanOrEqual(3);
    expect(sp.par).toBe(42);
    expect(sp.best.filter(d => d.v.bill === sp.par).map(d => d.p)).toEqual([par]);
    expect(sp.best.map(d => d.v.bill).sort((a, b) => a - b)).toEqual([42, 44, 49]);
  });

  it('every runner up differs from par in two or more parts', () => {
    for (const d of sp.best.filter(d => d.v.bill !== sp.par)) expect(swaps(spec, d.p, par), JSON.stringify(d.p)).toBeGreaterThanOrEqual(2);
  });

  it('coupling: a snapshot needs a table, a month end copy needs a view', () => {
    expect(spec.judge({ ...par, hide: 'authview' }).marks.ines?.ok).toBe(false);
    expect(spec.judge({ ...par, undo: 'monthcopy' }).marks.ines?.ok).toBe(false);
    expect(spec.judge({ ...par, hide: 'authview', undo: 'monthcopy' }).marks.ines?.ok).toBe(true);
    expect(spec.judge({ ...par, hide: 'authmv', undo: 'monthcopy' }).marks.ines?.ok).toBe(true);
  });

  it('coupling: the live view costs Tycho nothing only when the city runs its own queries', () => {
    const live = { ...par, hide: 'authview', undo: 'monthcopy' };
    // Grants cost $40 more than the listing, and Tycho now pays $20 of scans on top.
    expect(spec.judge({ ...live, share: 'grant' }).bill - spec.judge(live).bill).toBe(40 + 20);
    expect(spec.judge({ ...par, share: 'grant' }).bill - spec.judge(par).bill).toBe(40);
  });

  it('a mark lists every reason its owner fails', () => {
    const v = spec.judge({ share: 'export', hide: 'tag', old: 'standard', undo: 'timetravel', keys: 'csek' });
    expect(v.marks.kofi?.why).toMatch(/nurse[\s\S]*inboxes[\s\S]*2 years/);
    expect(v.marks.ines?.why).toMatch(/file is not a query[\s\S]*7 days/);
    expect(v.marks.nell?.why).toMatch(/script[\s\S]*customer-supplied/);
  });

  it('change order: the city key moves par to CMEK and keeps two or more designs passing', () => {
    const c = withChange(spec, window.changes![0]);
    const cs = space(c);
    expect(cs.best.length).toBeGreaterThanOrEqual(2);
    expect(cs.par).toBe(52);
    expect(score(c, cs, par).passed).toBeLessThan(5);
  });

  it('change order: live checks move par to the authorized view and keep two designs passing', () => {
    const c = withChange(spec, window.changes![1]);
    const cs = space(c);
    expect(cs.best.length).toBeGreaterThanOrEqual(2);
    expect(cs.par).toBe(44);
    expect(cs.best.every(d => d.p.hide === 'authview' || d.p.hide === 'authmv')).toBe(true);
  });
});
