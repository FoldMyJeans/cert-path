import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Sim, Tone } from '../engine/types';
import { useMotion } from './motion';
import { Artefacts } from './Artefacts';
import { useFling } from './fling';

const NW = 160; // node width in viewBox units
const NH = 72;
const GX = 46; // gap between layers
const GY = 22;
const GV = 46; // gap between layers when vertical
const GH = 12; // gap between nodes side by side when vertical: two fit a phone at MIN_SCALE
/** Smallest scale at which the smallest diagram text (14 units) still renders at 12.5px or more. */
const MIN_SCALE = 0.893;
const PAD = 12;
/** The node box as a path, starting top center, for the outline draw. */
const BOX = `M${NW / 2} 0H${NW - 14}A14 14 0 0 1 ${NW} 14V${NH - 14}A14 14 0 0 1 ${NW - 14} ${NH}H14A14 14 0 0 1 0 ${NH - 14}V14A14 14 0 0 1 14 0Z`;

const toneFill: Record<Tone, string> = { good: '#E3F4EA', bad: '#FFF4F2', warn: '#FFF6E0', idle: '#F6F8FB' };
const toneStroke: Record<Tone, string> = { good: '#22915A', bad: '#E0483B', warn: '#B7860B', idle: '#C9CFD8' };
const toneText: Record<Tone, string> = { good: '#17733A', bad: '#B3261E', warn: '#6B4A00', idle: '#5A6270' };

interface Placed { id: string; x: number; y: number }

/** Layered layout from the union of every state a question can show, so nodes never jump between states. */
export function layout(frames: Sim[], vertical: boolean, box?: { w: number; h: number }): { pos: Map<string, Placed>; w: number; h: number } {
  const ids: string[] = [];
  const edges: [string, string][] = [];
  for (const f of frames) {
    for (const n of f.nodes) if (!ids.includes(n.id)) ids.push(n.id);
    for (const e of f.edges) if (!edges.some(([a, b]) => a === e.from && b === e.to)) edges.push([e.from, e.to]);
  }
  const layer = new Map<string, number>(ids.map(id => [id, 0]));
  for (let pass = 0; pass < ids.length; pass++) {
    let moved = false;
    for (const [a, b] of edges) {
      const want = (layer.get(a) ?? 0) + 1;
      if ((layer.get(b) ?? 0) < want && want < ids.length) { layer.set(b, want); moved = true; }
    }
    if (!moved) break;
  }
  // A node that only feeds others sits just before the first node it feeds, not at the far left,
  // so its link does not skip a layer and run under the nodes in between.
  const hasIn = new Set(edges.map(([, b]) => b));
  for (const id of ids) {
    if (hasIn.has(id)) continue;
    const outs = edges.filter(([a]) => a === id).map(([, b]) => layer.get(b) ?? 0);
    if (outs.length) layer.set(id, Math.max(layer.get(id) ?? 0, Math.min(...outs) - 1));
  }
  // Nodes with no links sit in the last layer, under the rest.
  const linked = new Set(edges.flat());
  const maxL = Math.max(0, ...[...layer.entries()].filter(([id]) => linked.has(id)).map(([, l]) => l));
  for (const id of ids) if (!linked.has(id)) layer.set(id, maxL);
  const sparse: string[][] = [];
  for (const id of ids) {
    const l = layer.get(id)!;
    (sparse[l] ??= []).push(id);
  }
  // A layer can be empty (a cycle pushes nodes up); close the gaps so no width or height is NaN.
  const cols = Array.from(sparse, c => c ?? []).filter(c => c.length);
  const tallest = Math.max(1, ...cols.map(c => c.length));
  const pos = new Map<string, Placed>();
  if (vertical) {
    // Layers run top to bottom; nodes in a layer sit side by side, at most two to a row, so a phone never scrolls sideways.
    const rows = cols.flatMap(col => Array.from({ length: Math.ceil(col.length / 2) }, (_, r) => col.slice(r * 2, r * 2 + 2)));
    const widest = Math.min(2, tallest);
    const w = Math.max(box?.w ?? 0, PAD * 2 + widest * NW + (widest - 1) * GH);
    rows.forEach((row, l) => {
      const rowW = row.length * NW + (row.length - 1) * GH;
      const left = (w - rowW) / 2;
      row.forEach((id, i) => pos.set(id, { id, x: left + i * (NW + GH), y: PAD + l * (NH + GV) }));
    });
    const h = Math.max(box?.h ?? 0, PAD * 2 + rows.length * NH + (rows.length - 1) * GV);
    return { pos, w, h };
  }
  const h = Math.max(box?.h ?? 0, PAD * 2 + tallest * NH + (tallest - 1) * GY);
  cols.forEach((col, l) => {
    const colH = col.length * NH + (col.length - 1) * GY;
    const top = (h - colH) / 2;
    col.forEach((id, i) => pos.set(id, { id, x: PAD + l * (NW + GX), y: top + i * (NH + GY) }));
  });
  const w = Math.max(box?.w ?? 0, PAD * 2 + cols.length * NW + (cols.length - 1) * GX);
  return { pos, w, h };
}

/**
 * A link that skips a layer can run straight under a node in between. Then it takes a lane: the gap above,
 * between or below the nodes it passes, nearest its own line. Returns that lane's cross position, or null
 * when the straight link is clear.
 */
export function detour(a: Placed, b: Placed, nodes: Placed[], vertical: boolean): number | null {
  const main = (p: Placed) => (vertical ? p.y : p.x), cross = (p: Placed) => (vertical ? p.x : p.y);
  const MS = vertical ? NH : NW, CS = vertical ? NW : NH, gap = vertical ? GH : GY;
  const m1 = main(a) + MS, m2 = main(b);
  if (m2 <= m1) return null;
  const c1 = cross(a) + CS / 2, c2 = cross(b) + CS / 2;
  const between = nodes.filter(p => p.id !== a.id && p.id !== b.id && main(p) >= m1 && main(p) + MS <= m2);
  const hit = between.some(p => {
    const c = c1 + (c2 - c1) * ((main(p) + MS / 2 - m1) / (m2 - m1));
    return c > cross(p) - 4 && c < cross(p) + CS + 4;
  });
  if (!hit) return null;
  const free = (c: number) => between.every(p => c < cross(p) - 4 || c > cross(p) + CS + 4);
  const lanes = between.flatMap(p => [cross(p) - gap / 2, cross(p) + CS + gap / 2]).filter(free);
  if (!lanes.length) return null;
  const mid = (c1 + c2) / 2;
  return lanes.reduce((best, c) => (Math.abs(c - mid) < Math.abs(best - mid) ? c : best));
}

function wrap(text: string, max: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; }
    else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 2);
}

export interface DiagramProps {
  sim: Sim;
  /** Every state this diagram can show. Used for a stable layout. */
  frames?: Sim[];
  label: string;
  /** Changes when a new state should replay its arrival. */
  version?: string | number;
  compact?: boolean;
  /** One fixed zoom for diagrams shown together, instead of fitting each to its height. */
  scale?: number;
  /** Rush hour: packets run faster and more of them. */
  rush?: boolean;
  /** Nodes drawn faint, with their links: parts this screen does not use. */
  dim?: string[];
  /** Built nodes the player can throw sideways to remove, and what removing one does. */
  fling?: { ids: string[]; onFling: (id: string) => void };
  /** Keep the parts in a row and scroll sideways when the box is narrow, instead of stacking them. For a diagram
   * whose height is capped (pinned above the parts), where a tall stack would shrink until its text is unreadable. */
  across?: boolean;
}

/** Nodes that were dashed or missing before and are solid now: the build moment plays on them. */
function builtSince(prev: Sim | null, next: Sim): Set<string> {
  const out = new Set<string>();
  if (!prev) return out;
  const was = new Map(prev.nodes.map(n => [n.id, n]));
  for (const n of next.nodes) {
    const p = was.get(n.id);
    if (!n.dashed && (!p || p.dashed)) out.add(n.id);
  }
  return out;
}
const shape = (s: Sim) => s.nodes.map(n => `${n.id}:${n.dashed ? 1 : 0}`).join('|');

export function Diagram(props: DiagramProps) {
  // A state can be artefacts only: rows, a curve, the numbers. Then there is no system to draw.
  if (!props.sim.nodes.length) return <figure className="diagram" style={{ margin: 0 }} aria-label={props.label}><Artefacts art={props.sim.art} version={props.version} />{props.sim.log && <div className="dfoot"><figcaption className="log mono">{props.sim.log}</figcaption></div>}</figure>;
  return <SystemDiagram {...props} />;
}

function SystemDiagram({ sim, frames, label, version, compact, rush, scale, dim, fling, across }: DiagramProps) {
  const faint = new Set(dim ?? []);
  const { reduced } = useMotion();
  const throwable = useFling(id => fling?.onFling(id), reduced);
  // The build moment: a part that was dashed draws its solid outline, then its link draws, then packets arrive
  // and it tints (docs/motion.md). Worked out from the last different shape, so a re-render never restarts it.
  const build = useRef<{ shape: string; sim: Sim; built: Set<string> } | null>(null);
  const sh = shape(sim);
  if (!build.current || build.current.shape !== sh) build.current = { shape: sh, sim, built: builtSince(build.current?.sim ?? null, sim) };
  const built = build.current.built;
  const all = useMemo(() => [sim, ...(frames ?? []).filter(f => f.nodes.length)], [sim, frames]);
  const [boxW, setBoxW] = useState(0);
  const horiz = useMemo(() => layout(all, false), [all]);
  const vertical = !across && boxW > 0 && boxW - 28 < horiz.w * MIN_SCALE;
  // The frame (viewBox) comes from every state, so the diagram never rescales. Positions come from the
  // current state, so present nodes stay centerd; a node that moves glides there (see .node in styles.css).
  const { pos, w, h } = useMemo(() => {
    const frame = vertical ? layout(all, true) : horiz;
    return layout([sim], vertical, { w: frame.w, h: frame.h });
  }, [all, sim, vertical, horiz]);
  const svgRef = useRef<SVGSVGElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const uid = useMemo(() => Math.random().toString(36).slice(2, 8), []);
  const hasFlow = sim.edges.some(e => (e.flow ?? 0) > 0);

  // Measure before the first paint, so a phone never sees the wide layout slide into the tall one.
  // Nodes glide only after the first layout has painted.
  const [still, setStill] = useState(true);
  useLayoutEffect(() => { if (boxRef.current) setBoxW(boxRef.current.getBoundingClientRect().width); }, []);
  useEffect(() => { const id = requestAnimationFrame(() => requestAnimationFrame(() => setStill(false))); return () => cancelAnimationFrame(id); }, []);
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([en]) => setOffscreen(!en.isIntersecting));
    io.observe(el);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(([en]) => setBoxW(en.contentRect.width)) : null;
    ro?.observe(el);
    setBoxW(el.getBoundingClientRect().width);
    const vis = () => setOffscreen(document.hidden);
    document.addEventListener('visibilitychange', vis);
    return () => { io.disconnect(); ro?.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, []);

  useEffect(() => {
    const s = svgRef.current;
    if (!s || !s.pauseAnimations) return;
    if (paused || offscreen) s.pauseAnimations(); else s.unpauseAnimations();
  }, [paused, offscreen, version, sim]);

  const present = new Set(sim.nodes.map(n => n.id));
  // Edge labels sit under the gap between nodes, so they never cover a node. Reserve room for them.
  const labelRoom = !vertical && all.some(f => f.edges.some(e => e.label)) ? 36 : 0;
  // Share the packet budget across every flowing link, at least one each, so the newest link never sits dead.
  const want = sim.edges.map(e => (e.flow ?? 0) * (rush ? 2 : 1));
  const wanted = want.reduce((x, y) => x + y, 0);
  const budget = rush ? 20 : 12;
  const share = (f: number) => (f <= 0 ? 0 : wanted <= budget ? f : Math.max(1, Math.floor((f * budget) / wanted)));
  // Zoom up to 1.15 but keep a tall layout under a screenful, never below MIN_SCALE.
  // A list of diagrams (the path) passes one fixed scale, so text is the same size in each.
  const zoom = scale ?? Math.max(MIN_SCALE, Math.min(1.15, (compact ? 300 : 460) / (h + labelRoom)));

  return (
    <figure className={h + labelRoom >= w * 2 ? 'diagram portrait' : 'diagram'} ref={boxRef} style={{ margin: 0 }}>
      {/* Small diagrams would otherwise scale up to fill the card: cap the zoom so nodes keep one size everywhere.
          Never shrink below MIN_SCALE either: a layout too wide for a phone scrolls sideways instead. */}
      <div className="dscroll">
      <svg ref={svgRef} viewBox={`0 0 ${w} ${h + labelRoom}`} role="img" aria-label={label} className={[compact && 'compact', fling?.ids.length && 'hasfling'].filter(Boolean).join(' ') || undefined} data-still={still || undefined}
        style={{ maxWidth: Math.round(w * zoom), minWidth: compact ? 0 : Math.round(w * MIN_SCALE), width: compact ? '100%' : undefined, marginInline: 'auto', display: 'block' }}>
        {sim.edges.map((e, i) => {
          const a = pos.get(e.from); const b = pos.get(e.to);
          if (!a || !b || !present.has(e.from) || !present.has(e.to)) return null;
          const x1 = vertical ? a.x + NW / 2 : a.x + NW, y1 = vertical ? a.y + NH : a.y + NH / 2;
          const x2 = vertical ? b.x + NW / 2 : b.x, y2 = vertical ? b.y : b.y + NH / 2;
          const back = vertical ? y2 <= y1 : x2 <= x1;
          const lane = back ? null : detour(a, b, sim.nodes.filter(n => present.has(n.id)).map(n => pos.get(n.id)!).filter(Boolean), vertical);
          const d = back
            ? `M${a.x + NW / 2} ${a.y + NH} C${a.x + NW / 2} ${a.y + NH + 40} ${b.x + NW / 2} ${b.y + NH + 40} ${b.x + NW / 2} ${b.y + NH}`
            : lane !== null
              ? vertical
                ? `M${x1} ${y1} C${x1} ${y1 + GV / 2} ${lane} ${y1 + GV / 2} ${lane} ${y1 + GV} V${y2 - GV} C${lane} ${y2 - GV / 2} ${x2} ${y2 - GV / 2} ${x2} ${y2}`
                : `M${x1} ${y1} C${x1 + GX / 2} ${y1} ${x1 + GX / 2} ${lane} ${x1 + GX} ${lane} H${x2 - GX} C${x2 - GX / 2} ${lane} ${x2 - GX / 2} ${y2} ${x2} ${y2}`
            : vertical
              ? `M${x1} ${y1} C${x1} ${y1 + GV / 2} ${x2} ${y2 - GV / 2} ${x2} ${y2}`
              : `M${x1} ${y1} C${x1 + GX / 2} ${y1} ${x2 - GX / 2} ${y2} ${x2} ${y2}`;
          const tone = e.tone ?? 'idle';
          const flow = share(want[i]);
          const stroke = e.tone ? toneStroke[tone] : '#2F6FEB';
          const idle = (e.flow ?? 0) === 0;
          const id = `e-${uid}-${i}`;
          const len = Math.hypot(x2 - x1, y2 - y1) + 20;
          const dur = Math.min(4, Math.max(1.2, len / 120)) / (rush ? 2 : 1);
          const mx = lane !== null && vertical ? lane : (x1 + x2) / 2, my = lane !== null && !vertical ? lane : (y1 + y2) / 2;
          // A link's midpoint can fall in the narrow gap between two side by side nodes, so every arrowhead sits just
          // before the node it feeds, where the link always runs straight into it.
          const ax = vertical ? x2 : Math.max(x1 + 6, x2 - 12), ay = vertical ? Math.max(y1 + 6, y2 - 12) : y2;
          return (
            <g key={`${e.from}-${e.to}`} className={`${built.has(e.to) || built.has(e.from) ? 'edge build' : 'edge'}${faint.has(e.from) || faint.has(e.to) ? ' faint' : ''}`}>
              <path id={id} className="line" pathLength={idle ? undefined : 100} d={d} fill="none" stroke={stroke} strokeWidth={3} strokeDasharray={idle ? '6 6' : undefined} strokeLinecap="round" />
              {!reduced && flow > 0 && <g className="packets">{Array.from({ length: flow }).map((_, k) => (
                <circle key={k} r={6} fill={tone === 'bad' ? '#E0483B' : '#16181D'}>
                  <animateMotion dur={`${dur}s`} begin={`${(-dur * k) / Math.max(flow, 1)}s`} repeatCount="indefinite" rotate="auto">
                    <mpath href={`#${id}`} />
                  </animateMotion>
                </circle>
              ))}</g>}
              {reduced && flow > 0 && !back && (
                <path d={vertical ? `M${ax - 7} ${ay - 5} L${ax} ${ay + 4} L${ax + 7} ${ay - 5}` : `M${ax - 5} ${ay - 7} L${ax + 4} ${ay} L${ax - 5} ${ay + 7}`} fill="none" stroke="#16181D" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
              )}
              {e.label && (
                <g transform={`translate(${back ? (a.x + b.x + NW) / 2 : vertical ? mx + e.label.length * 4.4 + 20 : mx} ${back ? Math.max(a.y, b.y) + NH + 30 : vertical ? my : Math.max(a.y, b.y) + NH + 22})`}>
                  {!back && !vertical && <line x1={0} x2={0} y1={-12} y2={my - (Math.max(a.y, b.y) + NH + 22)} stroke={stroke} strokeWidth={1.5} strokeDasharray="2 3" />}
                  <rect x={-e.label.length * 4.4 - 9} y={-12} width={e.label.length * 8.8 + 18} height={24} rx={12} fill="#fff" stroke={stroke} strokeWidth={1.5} />
                  <text textAnchor="middle" y={5} fontSize={14} fontWeight={650} fill={e.tone ? toneText[tone] : '#3C4350'}>{e.label}</text>
                </g>
              )}
            </g>
          );
        })}
        {sim.nodes.map(n => {
          const p = pos.get(n.id)!;
          const tone = n.tone;
          const label = wrap(n.label, 16);
          // A two-line label leaves room for one meter line inside the fixed node height.
          const meter = n.meter ? wrap(n.meter, 20).slice(0, label.length > 1 ? 1 : 2) : [];
          const ty = NH / 2 - ((label.length - 1) * 18 + meter.length * 16) / 2 + 5;
          const canFling = !n.dashed && !!fling?.ids.includes(n.id);
          return (
            <g key={n.id} className={`${built.has(n.id) ? 'node enter build' : 'node enter'}${faint.has(n.id) ? ' faint' : ''}`} style={{ transform: `translate(${p.x}px, ${p.y}px)` }}>
              {/* A placed part can be thrown sideways to take it out. The slots below are the keyboard way to do the same. */}
              <g className={canFling ? 'flingable' : undefined} {...(canFling ? throwable(n.id) : {})}>
              {canFling && <title>Throw sideways to remove</title>}
              {built.has(n.id) && <rect className="was" width={NW} height={NH} rx={14} fill="#fff" stroke="#767C85" strokeWidth={2} strokeDasharray="7 5" />}
              {built.has(n.id)
                // A path, not a rect: pathLength on a rect is not honored everywhere, and the outline would stay dashed.
                ? <path className="solid" pathLength={100} d={BOX} fill={tone ? toneFill[tone] : '#fff'} stroke={tone ? toneStroke[tone] : '#16181D'} strokeWidth={tone && tone !== 'idle' ? 2.5 : 2} />
                : <rect className="solid" width={NW} height={NH} rx={14} fill={n.dashed ? '#fff' : tone ? toneFill[tone] : '#fff'}
                  stroke={n.dashed ? '#767C85' : tone ? toneStroke[tone] : '#16181D'} strokeWidth={n.dashed ? 2 : tone && tone !== 'idle' ? 2.5 : 2}
                  strokeDasharray={n.dashed ? '7 5' : undefined} />}
              {label.map((l, i) => (
                <text key={i} x={NW / 2} y={ty + i * 18} textAnchor="middle" fontSize={15} fontWeight={800} fill={n.dashed ? '#5A6270' : '#16181D'}>{l}</text>
              ))}
              {meter.map((m, i) => (
                <text key={`m${i}`} x={NW / 2} y={ty + (label.length - 1) * 18 + 19 + i * 16} textAnchor="middle" fontSize={14} fontWeight={650} fill={tone ? toneText[tone] : '#5A6270'}>{m}</text>
              ))}
              </g>
            </g>
          );
        })}
      </svg>
      </div>
      {(sim.log || (hasFlow && !reduced)) && <div className="dfoot">
      {sim.log ? <figcaption className="log mono">{sim.log}</figcaption> : <span style={{ flex: 1 }} />}
      {hasFlow && !reduced && (
        <button type="button" className="iconbtn" aria-pressed={paused} onClick={() => setPaused(p => !p)} aria-label={`${paused ? 'Play' : 'Pause'} flow in ${label.split('.')[0]}`} title={paused ? 'Play flow' : 'Pause flow'}>
          {paused
            ? <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z" fill="currentColor" /></svg>
            : <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" /></svg>}
        </button>
      )}
      </div>}
      <Artefacts art={sim.art} version={version} />
    </figure>
  );
}
