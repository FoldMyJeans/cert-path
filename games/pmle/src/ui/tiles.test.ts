import { expect, it } from 'vitest';
import { course } from '../content/course';
import { enumerate } from '../engine/launch';
const num = (s: string) => { const m = s.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*([a-zA-Z%]*)/); return m ? { n: +m[1], u: m[2] } : null; };
/** A metric tile with a target must not show red for a number that meets it, or green for one that misses. */
it('metric tiles are toned by their own number against their own target', () => {
  const tiles: { where: string; t: any }[] = [];
  const walk = (x: any, where: string) => {
    if (!x || typeof x !== 'object') return;
    if (x.kind === 'tiles') { for (const t of x.tiles) tiles.push({ where, t }); return; }
    for (const [k, v] of Object.entries(x)) if (typeof v !== 'function') walk(v, `${where}.${k}`);
  };
  for (const u of course.units) { walk(u, u.id); for (const d of enumerate(u.launch)) walk(u.launch.sim(d.p, d.v), `${u.id}.launch`); }
  const seen = new Set<string>();
  let checked = 0;
  for (const { where, t } of tiles) {
    if (!t.target || !t.tone) continue;
    const tg: string = t.target; if (/^(under|over|about|none)/.test(t.value)) continue; const v = num(t.value); if (!v) continue;
    let m; let ok: boolean | null = null; let tn;
    if ((m = tg.match(/^(?:at least )?(.*?) or more$/)) || (m = tg.match(/^at least (.*)$/))) { tn = num(m[1]); if (tn) ok = v.n >= tn.n; }
    else if ((m = tg.match(/^under (.*)$/)) || (m = tg.match(/^below (.*)$/))) { tn = num(m[1]); if (tn) ok = v.n < tn.n; }
    else if ((m = tg.match(/^(.*?) or (?:less|fewer)$/)) || (m = tg.match(/^at most (.*)$/))) { tn = num(m[1]); if (tn) ok = v.n <= tn.n; }
    if (ok === null || !tn) continue;
    if (tn.u && v.u && tn.u !== v.u && !(tn.u === 'in' || v.u === 'in')) continue;
    checked++;
    const bad = ok ? t.tone === 'bad' : t.tone === 'good';
    const key = `${where.split('.').slice(0, 3).join('.')} | ${t.label}: ${t.value} vs ${tg} tone ${t.tone}`;
    if (bad) seen.add(key);
  }
  expect(checked).toBeGreaterThan(500);
  expect([...seen]).toEqual([]);
});
