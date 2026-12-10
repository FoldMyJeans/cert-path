import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import type { Sim } from '../engine/types';
import { detour, layout } from './Diagram';
import { enumerate } from '../engine/launch';

const isSim = (x: unknown): x is Sim => !!x && typeof x === 'object' && Array.isArray((x as Sim).nodes) && Array.isArray((x as Sim).edges);

/** Every group of states one diagram shows: a question's before plus its options, or a single sim. */
function groups(): { where: string; frames: Sim[] }[] {
  const out: { where: string; frames: Sim[] }[] = [];
  const walk = (x: unknown, where: string) => {
    if (!x || typeof x !== 'object') return;
    const o = x as Record<string, unknown>;
    if (isSim(o.before) && Array.isArray(o.options)) {
      out.push({ where, frames: [o.before, ...(o.options as { sim?: Sim }[]).map(p => p.sim).filter(isSim)].filter(f => f.nodes.length) });
    } else if (isSim(x)) {
      if (x.nodes.length) out.push({ where, frames: [x] });
      return;
    }
    for (const [k, v] of Object.entries(o)) if (typeof v !== 'function') walk(v, `${where}.${k}`);
  };
  for (const u of course.units) {
    walk(u, u.id);
    // A launch draws the player's design: blank, then each design's result. Check them all as one diagram.
    const designs = enumerate(u.launch);
    out.push({ where: `${u.id}.launch`, frames: [u.launch.sim({}, null), ...designs.map(d => u.launch.sim(d.p, d.v))].filter(f => f.nodes.length) });
  }
  return out.filter(g => g.frames.length);
}

describe('diagram layout', () => {
  const all = groups();
  it('lays out a cycle without NaN', () => {
    // a to b to c and back to a lifts nodes past an empty layer: the shape that broke serve-1.
    const n = (id: string) => ({ id, label: id });
    const sim: Sim = { nodes: ['a', 'b', 'c', 'd'].map(n), edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'a' }] } as Sim;
    for (const vertical of [false, true]) {
      const { pos, w, h } = layout([sim], vertical);
      expect(Number.isFinite(w) && Number.isFinite(h)).toBe(true);
      for (const p of pos.values()) expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
    }
  });
  it('finds the diagrams', () => expect(all.length).toBeGreaterThan(60));
  it('never gives NaN and never stacks two nodes on one spot', () => {
    const bad: string[] = [];
    for (const g of all) for (const vertical of [false, true]) {
      const frame = layout(g.frames, vertical);
      for (const sim of g.frames) {
        const { pos, w, h } = layout([sim], vertical, { w: frame.w, h: frame.h });
        if (!Number.isFinite(w) || !Number.isFinite(h)) bad.push(`${g.where} size`);
        const spots = new Set<string>();
        for (const p of pos.values()) {
          if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) bad.push(`${g.where} ${p.id}`);
          const key = `${Math.round(p.x)},${Math.round(p.y)}`;
          if (spots.has(key)) bad.push(`${g.where} overlap ${p.id}`);
          spots.add(key);
        }
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });
});

describe('node boxes', () => {
  it('never overlap, even partly, in any design of any launch, wide or tall', () => {
    const bad: string[] = [];
    for (const g of groups()) for (const vertical of [false, true]) {
      const frame = layout(g.frames, vertical);
      for (const sim of g.frames) {
        const { pos } = layout([sim], vertical, { w: frame.w, h: frame.h });
        const [W, H] = [160, 72]; // a node box is 160 wide and 72 tall either way round
        const p = [...pos.values()];
        for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
          if (p[i].x < p[j].x + W && p[j].x < p[i].x + W && p[i].y < p[j].y + H && p[j].y < p[i].y + H) bad.push(`${g.where} ${p[i].id} over ${p[j].id}${vertical ? ' (tall)' : ''}`);
        }
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });
});

describe('links', () => {
  it('a link that would run under a node takes a lane around it', () => {
    const bad: string[] = [];
    for (const g of groups()) for (const vertical of [false, true]) {
      const frame = layout(g.frames, vertical);
      for (const sim of g.frames) {
        const { pos } = layout([sim], vertical, { w: frame.w, h: frame.h });
        const placed = [...pos.values()];
        for (const e of sim.edges) {
          const a = pos.get(e.from), b = pos.get(e.to);
          if (!a || !b) continue;
          const [m, c, MS, CS] = vertical ? ['y', 'x', 72, 160] as const : ['x', 'y', 160, 72] as const;
          const m1 = a[m] + MS, m2 = b[m];
          if (m2 <= m1) continue;
          const c1 = a[c] + CS / 2, c2 = b[c] + CS / 2;
          const under = placed.some(p => p.id !== a.id && p.id !== b.id && p[m] >= m1 && p[m] + MS <= m2
            && (c1 + (c2 - c1) * ((p[m] + MS / 2 - m1) / (m2 - m1))) > p[c] - 4 && (c1 + (c2 - c1) * ((p[m] + MS / 2 - m1) / (m2 - m1))) < p[c] + CS + 4);
          if (!under) continue;
          const lane = detour(a, b, placed, vertical);
          if (lane === null) bad.push(`${g.where} ${e.from} to ${e.to}${vertical ? ' (tall)' : ''}`);
          else { for (const p of placed) if (p[m] >= m1 && p[m] + MS <= m2 && lane > p[c] && lane < p[c] + CS) bad.push(`${g.where} ${e.from} lane hits ${p.id}`); }
        }
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });
  it('routes a link that skips a layer around the node in between', () => {
    const n = (id: string) => ({ id, label: id });
    const sim = { nodes: ['a', 'm', 'b'].map(n), edges: [{ from: 'a', to: 'm' }, { from: 'm', to: 'b' }, { from: 'a', to: 'b' }] } as Sim;
    for (const vertical of [false, true]) {
      const { pos } = layout([sim], vertical);
      const lane = detour(pos.get('a')!, pos.get('b')!, [...pos.values()], vertical);
      expect(lane).not.toBeNull();
      const m = pos.get('m')!;
      const [lo, hi] = vertical ? [m.x, m.x + 160] : [m.y, m.y + 72];
      expect(lane! < lo || lane! > hi).toBe(true);
    }
  });
});
