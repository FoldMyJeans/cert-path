import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { course } from '../content/course';
import type { TableArt } from '../engine/types';
import { enumerate } from '../engine/launch';
import { Artefacts, numericColumns } from './Artefacts';

// Round 3, note 8: in the random split table the visit numbers sat right aligned under a left aligned header, so
// 3, 4 and 5 drifted to the far edge and the column read as empty. A header and its cells always align the same way.

function tables(): { where: string; t: TableArt }[] {
  const out: { where: string; t: TableArt }[] = [];
  const walk = (x: unknown, where: string, depth = 0) => {
    if (!x || typeof x !== 'object' || depth > 14) return;
    const o = x as Record<string, unknown>;
    if (o.kind === 'table' && Array.isArray(o.cols) && Array.isArray(o.rows)) { out.push({ where, t: o as unknown as TableArt }); return; }
    for (const [k, v] of Object.entries(o)) if (typeof v !== 'function') walk(v, `${where}.${k}`, depth + 1);
  };
  for (const u of course.units) {
    walk(u.levels, u.id);
    for (const d of enumerate(u.launch)) walk(u.launch.sim(d.p, d.v), `${u.id}.launch`);
    for (const d of enumerate(u.launch)) { const t = u.launch.curve?.table(d.p); if (t) out.push({ where: `${u.id}.curve`, t }); }
  }
  return out;
}

/** Each column of a rendered table: is its header right aligned, and which of its cells are. */
function columns(html: string): { head: boolean; cells: boolean[] }[] {
  const head = [...html.matchAll(/<th [^>]*scope="col"[^>]*>/g)].map(m => /class="num"/.test(m[0]));
  const rows = [...html.matchAll(/<tr role="row"[^>]*>(.*?)<\/tr>/g)].slice(1).map(r => [...r[1].matchAll(/<td [^>]*>/g)].map(m => /class="num"/.test(m[0])));
  return head.map((h, i) => ({ head: h, cells: rows.map(r => r[i]) }));
}

describe('table headers align with their cells', () => {
  it('numbers only columns are numeric, header and all; a column with any word is not', () => {
    expect(numericColumns([['C-14', 3, 'training'], ['C-14', 4, 'test']], 3)).toEqual([false, true, false]);
    expect(numericColumns([['training', '3,200'], ['test', '$129'], ['x', '47%'], ['y', '0.81']], 2)).toEqual([false, true]);
    expect(numericColumns([['a', 3], ['b', 'none']], 2)).toEqual([false, false]);
  });

  it('every table in the course renders each header aligned like its cells', () => {
    const all = tables();
    expect(all.length).toBeGreaterThan(100);
    const off: string[] = [];
    const seen = new Set<string>();
    for (const { where, t } of all) {
      const key = JSON.stringify([t.cols, t.rows]);
      if (seen.has(key)) continue;
      seen.add(key);
      const cols = columns(renderToStaticMarkup(createElement(Artefacts, { art: [t] })));
      cols.forEach((c, i) => { if (c.cells.some(x => x !== c.head)) off.push(`${where}: ${t.title}, column ${t.cols[i]}`); });
    }
    expect(off).toEqual([]);
  });

  it('the random split table puts the visit numbers and their header on the same side', () => {
    const t = tables().find(x => x.t.cols.join() === 'patient,visit,set')!.t;
    const [patient, visit, set] = columns(renderToStaticMarkup(createElement(Artefacts, { art: [t] })));
    expect(visit).toEqual({ head: true, cells: [true, true, true] });
    expect(patient.head).toBe(false);
    expect(set.head).toBe(false);
  });
});
