import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { targetText } from '../ui/Artefacts';

type Tile = { label: string; value: string; tone?: string; target?: string };

/** Every tiles artefact anywhere in the course data: levels, incidents, options, peaks, launch specs. */
function tilesIn(node: unknown, path: string, out: { path: string; tile: Tile }[], seen = new Set<unknown>()): void {
  if (!node || typeof node !== 'object' || seen.has(node)) return;
  seen.add(node);
  if (Array.isArray(node)) { node.forEach((x, i) => tilesIn(x, `${path}[${i}]`, out, seen)); return; }
  const o = node as Record<string, unknown>;
  if (o.kind === 'tiles' && Array.isArray(o.tiles)) (o.tiles as Tile[]).forEach((t, i) => out.push({ path: `${path}.tiles[${i}]`, tile: t }));
  for (const [k, v] of Object.entries(o)) tilesIn(v, `${path}.${k}`, out, seen);
}

/** "71 in 100" and "71 of 100" read as 71; any other "x of y" is a count, not comparable to a plain target. */
const plain = (s: string) => s.replace(/,/g, '').replace(/\s+(in|of)\s+100$/, '');
const num = (s: string) => { const m = plain(s).match(/(\d+(?:\.\d+)?)/); return m ? +m[1] : null; };
const unitOf = (s: string) => { const m = plain(s).match(/\d+(?:\.\d+)?\s*([a-zA-Z%]*)/); return m ? m[1] : ''; };

/** What a tile's tone says, against what its number and target say. null: not checkable from the two strings. */
export function labelAgrees(t: Tile): { ok: boolean; why: string } | null {
  if (!t.target || (t.tone !== 'good' && t.tone !== 'bad')) return null;
  const say = targetText(t as never);
  if (!say) return null;
  // A value with a rider ('3.5 h, or a restart') says more than the number: leave it to the author.
  if (!/^\$?[\d.]+\s*[a-zA-Z%]*$/.test(plain(t.value))) return null;
  const v = num(t.value), n = num(t.target);
  if (v === null || n === null || / of | in /.test(plain(t.value)) || / of | in /.test(plain(t.target)) || unitOf(t.value) !== unitOf(t.target)) return null;
  let met: boolean;
  if (/^at least /.test(say)) met = v >= n;
  else if (/^at most /.test(say)) met = v <= n;
  else if (say === 'target: none') met = v === 0;
  else return null;
  return { ok: met === (t.tone === 'good'), why: `${t.label}: ${t.value} is marked ${t.tone === 'good' ? 'on target' : 'off target'}, but the label reads "${say}"` };
}

describe('on target labels agree with the number and the target they label', () => {
  const all: { path: string; tile: Tile }[] = [];
  for (const u of course.units) tilesIn(u, u.id, all);

  it('finds the tiles to check', () => {
    expect(all.length).toBeGreaterThan(500);
    expect(all.filter(x => labelAgrees(x.tile)).length).toBeGreaterThan(100);
  });

  it('every good or bad tile with a number target is on the right side of it', () => {
    const bad = all.flatMap(x => { const r = labelAgrees(x.tile); return r && !r.ok ? [`${x.path}: ${r.why}`] : []; });
    expect(bad).toEqual([]);
  });

  it('the checker flags a 71 marked on target against at least 72', () => {
    expect(labelAgrees({ label: 'Caught, live', value: '71 in 100', tone: 'good', target: '72' })?.ok).toBe(false);
    expect(labelAgrees({ label: 'Recall', value: '73', tone: 'good', target: '72' })?.ok).toBe(true);
    expect(labelAgrees({ label: 'Bill', value: '$231', tone: 'bad', target: '$400' })?.ok).toBe(false);
  });
});

/** Every string anywhere in the course data. */
function strings(node: unknown, out: string[], seen = new Set<unknown>()): void {
  if (typeof node === 'string') { out.push(node); return; }
  if (!node || typeof node !== 'object' || seen.has(node)) return;
  seen.add(node);
  for (const v of Object.values(node as object)) strings(v, out, seen);
}

describe('copy slips', () => {
  const all: string[] = [];
  for (const u of course.units) strings(u, all);
  it('no line defines a term as itself ("the threshold, also called the threshold")', () => {
    const bad = all.filter(t => { const m = /\b([a-z][a-z ]{2,30}?),? (?:also called|also known as|or) (?:the )?([a-z ]{3,30}?)[ ,.]/i.exec(t); return !!m && m[1].toLowerCase().replace(/^the /, '').trim() === m[2].toLowerCase().trim(); });
    expect(bad.map(t => t.slice(0, 80))).toEqual([]);
  });
});
