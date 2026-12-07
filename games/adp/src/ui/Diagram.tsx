import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Sim, Tone } from '../engine/types';
import { useMotion } from './motion';
import { Artefacts } from './Artefacts';

const NW = 152; // node width in viewBox units
const NH = 72;
const GX = 46; // gap between layers
const GY = 22;
const GV = 46; // gap between layers when vertical
/** Smallest scale at which 12.5px diagram text stays readable (12.5 / 15 for labels). */
const MIN_SCALE = 0.86;
const PAD = 12;

const toneFill: Record<Tone, string> = { good: '#E3F4EA', bad: '#FFF4F2', warn: '#FFF6E0', idle: '#F6F8FB' };
const toneStroke: Record<Tone, string> = { good: '#22915A', bad: '#E0483B', warn: '#B7860B', idle: '#C9CFD8' };
const toneText: Record<Tone, string> = { good: '#17733A', bad: '#B3261E', warn: '#6B4A00', idle: '#5A6270' };

interface Placed { id: string; x: number; y: number }

/** Layered layout from the union of every state a question can show, so nodes never jump between states. */
function layout(frames: Sim[], vertical: boolean, box?: { w: number; h: number }, perRow = Infinity): { pos: Map<string, Placed>; w: number; h: number } {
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
  // A source sits just before its nearest target, so its link never runs through the column in between.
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
  const cols: string[][] = [];
  for (const id of ids) {
    const l = layer.get(id)!;
    (cols[l] ??= []).push(id);
  }
  const tallest = Math.max(0, ...cols.map(c => c?.length ?? 0));
  const pos = new Map<string, Placed>();
  if (vertical) {
    // Layers run top to bottom; nodes in a layer sit side by side, wrapping into rows that fit a phone.
    const across = Math.min(tallest, perRow);
    const w = Math.max(box?.w ?? 0, PAD * 2 + across * NW + (across - 1) * GY);
    let y = PAD;
    cols.forEach(col => {
      if (!col) return;
      for (let r = 0; r < col.length; r += across) {
        const row = col.slice(r, r + across);
        const rowW = row.length * NW + (row.length - 1) * GY;
        const left = (w - rowW) / 2;
        row.forEach((id, i) => pos.set(id, { id, x: left + i * (NW + GY), y }));
        y += NH + (r + across < col.length ? GY : GV);
      }
    });
    const h = Math.max(box?.h ?? 0, y - GV + PAD);
    return { pos, w, h };
  }
  const h = Math.max(box?.h ?? 0, PAD * 2 + tallest * NH + (tallest - 1) * GY);
  cols.forEach((col, l) => {
    if (!col) return;
    const colH = col.length * NH + (col.length - 1) * GY;
    const top = (h - colH) / 2;
    col.forEach((id, i) => pos.set(id, { id, x: PAD + l * (NW + GX), y: top + i * (NH + GY) }));
  });
  const w = Math.max(box?.w ?? 0, PAD * 2 + cols.length * NW + (cols.length - 1) * GX);
  return { pos, w, h };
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
  /** Rush hour: packets run faster and more of them. */
  rush?: boolean;
}

export function Diagram({ sim, frames, label, version, compact, rush }: DiagramProps) {
  const { reduced } = useMotion();
  const all = useMemo(() => [sim, ...(frames ?? [])], [sim, frames]);
  const [boxW, setBoxW] = useState(0);
  const horiz = useMemo(() => layout(all, false), [all]);
  const vertical = boxW > 0 && boxW - 28 < horiz.w * MIN_SCALE;
  // How many nodes fit across at a readable scale; never fewer than two, so a phone diagram stays a diagram.
  const perRow = Math.max(2, Math.floor(((boxW - 28) / MIN_SCALE - 2 * PAD + GY) / (NW + GY)));
  // The frame (viewBox) comes from every state, so the diagram never rescales. Positions come from the
  // current state, so present nodes stay centred; a node that moves glides there (see .node in styles.css).
  const { pos, w, h } = useMemo(() => {
    const frame = vertical ? layout(all, true, undefined, perRow) : horiz;
    return layout([sim], vertical, { w: frame.w, h: frame.h }, perRow);
  }, [all, sim, vertical, horiz, perRow]);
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

  // The build moment (docs/motion.md): a part that was dashed and is now built draws its solid outline over
  // the dashed one, then the link into it draws, then packets start. Only on the change, never on first paint.
  const wasDashed = useRef<Map<string, boolean> | null>(null);
  const [drawing, setDrawing] = useState<Set<string>>(new Set());
  useEffect(() => {
    const now = new Map(sim.nodes.map(n => [n.id, !!n.dashed]));
    const prev = wasDashed.current;
    wasDashed.current = now;
    if (!prev || reduced) return;
    const built = new Set(sim.nodes.filter(n => !n.dashed && prev.get(n.id) === true).map(n => n.id));
    if (!built.size) return;
    setDrawing(built);
    const t = setTimeout(() => setDrawing(new Set()), 1300);
    return () => clearTimeout(t);
  }, [sim, reduced]);

  const present = new Set(sim.nodes.map(n => n.id));
  // Edge labels sit under the gap between nodes, so they never cover a node. Reserve room for them.
  const labelRoom = !vertical && all.some(f => f.edges.some(e => e.label)) ? 36 : 0;
  let packetBudget = rush ? 20 : 12;

  return (
    <figure className="diagram" ref={boxRef} style={{ margin: 0 }}>
      {/* Stacked, the pipeline runs long: the record, grid or chart it made comes first, so it is seen without scrolling. */}
      {vertical && <Artefacts art={sim.art} />}
      {/* Small diagrams would otherwise scale up to fill the card: cap the zoom so nodes keep one size everywhere. */}
      {sim.nodes.length > 0 && <svg ref={svgRef} viewBox={`0 0 ${w} ${h + labelRoom}`} role="img" aria-label={label} className={compact ? 'compact' : undefined} data-still={still || undefined} data-vertical={vertical || undefined}
        style={{ maxWidth: Math.round(w * 1.15), marginInline: 'auto', display: 'block' }}>
        {sim.edges.map((e, i) => {
          const a = pos.get(e.from); const b = pos.get(e.to);
          if (!a || !b || !present.has(e.from) || !present.has(e.to)) return null;
          const x1 = vertical ? a.x + NW / 2 : a.x + NW, y1 = vertical ? a.y + NH : a.y + NH / 2;
          const x2 = vertical ? b.x + NW / 2 : b.x, y2 = vertical ? b.y : b.y + NH / 2;
          const back = vertical ? y2 <= y1 : x2 <= x1;
          const d = back
            ? `M${a.x + NW / 2} ${a.y + NH} C${a.x + NW / 2} ${a.y + NH + 40} ${b.x + NW / 2} ${b.y + NH + 40} ${b.x + NW / 2} ${b.y + NH}`
            : vertical
              ? `M${x1} ${y1} C${x1} ${y1 + GV / 2} ${x2} ${y2 - GV / 2} ${x2} ${y2}`
              : `M${x1} ${y1} C${x1 + GX / 2} ${y1} ${x2 - GX / 2} ${y2} ${x2} ${y2}`;
          const tone = e.tone ?? 'idle';
          const flow = Math.min((e.flow ?? 0) * (rush ? 2 : 1), packetBudget);
          packetBudget -= flow;
          const stroke = e.tone ? toneStroke[tone] : '#2F6FEB';
          const idle = (e.flow ?? 0) === 0;
          const id = `e-${uid}-${i}`;
          const len = Math.hypot(x2 - x1, y2 - y1) + 20;
          const dur = Math.min(4, Math.max(1.2, len / 120)) / (rush ? 2 : 1);
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
          return (
            <g key={`${e.from}-${e.to}-${version}`} className="edge">
              {drawing.has(e.to) && !idle
                ? <path id={id} className="line draw" d={d} fill="none" stroke={stroke} strokeWidth={3} strokeLinecap="round" pathLength={1} style={{ '--len': 1, animationDelay: '600ms', animationDuration: '250ms' } as React.CSSProperties} />
                : <path id={id} className="line" d={d} fill="none" stroke={stroke} strokeWidth={3} strokeDasharray={idle ? '6 6' : undefined} strokeLinecap="round" />}
              {!reduced && Array.from({ length: flow }).map((_, k) => drawing.has(e.to) ? (
                <g key={k} style={{ animation: 'fade 150ms 850ms both' }}>
                  <circle r={6} fill={tone === 'bad' ? '#E0483B' : '#16181D'}>
                    <animateMotion dur={`${dur}s`} begin={`${(-dur * k) / Math.max(flow, 1)}s`} repeatCount="indefinite" rotate="auto">
                      <mpath href={`#${id}`} />
                    </animateMotion>
                  </circle>
                </g>
              ) : (
                <circle key={k} r={6} fill={tone === 'bad' ? '#E0483B' : '#16181D'}>
                  <animateMotion dur={`${dur}s`} begin={`${(-dur * k) / Math.max(flow, 1)}s`} repeatCount="indefinite" rotate="auto">
                    <mpath href={`#${id}`} />
                  </animateMotion>
                </circle>
              ))}
              {reduced && flow > 0 && !back && (
                <path d={vertical ? `M${mx - 7} ${my - 5} L${mx} ${my + 4} L${mx + 7} ${my - 5}` : `M${mx - 5} ${my - 7} L${mx + 4} ${my} L${mx - 5} ${my + 7}`} fill="none" stroke="#16181D" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
              )}
              {e.label && (
                <g transform={`translate(${back ? (a.x + b.x + NW) / 2 : vertical ? mx + e.label.length * 3.9 + 18 : mx} ${back ? Math.max(a.y, b.y) + NH + 30 : vertical ? my : Math.max(a.y, b.y) + NH + 22})`}>
                  {!back && !vertical && <line x1={0} x2={0} y1={-11} y2={my - (Math.max(a.y, b.y) + NH + 22)} stroke={stroke} strokeWidth={1.5} strokeDasharray="2 3" />}
                  <rect x={-e.label.length * 3.9 - 8} y={-11} width={e.label.length * 7.8 + 16} height={22} rx={11} fill="#fff" stroke={stroke} strokeWidth={1.5} />
                  <text textAnchor="middle" y={4.5} fontSize={12.5} fontWeight={650} fill={e.tone ? toneText[tone] : '#3C4350'}>{e.label}</text>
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
          const meter = n.meter ? wrap(n.meter, 21).slice(0, label.length > 1 ? 1 : 2) : [];
          const ty = NH / 2 - ((label.length - 1) * 18 + meter.length * 16) / 2 + 5;
          return (
            <g key={n.id} className="node enter" style={{ transform: `translate(${p.x}px, ${p.y}px)` }}>
              {drawing.has(n.id) ? <>
                <rect width={NW} height={NH} rx={14} fill={tone ? toneFill[tone] : '#fff'} stroke="#767C85" strokeWidth={2} strokeDasharray="7 5" style={{ transition: 'fill 250ms' }} />
                <rect className="draw" width={NW} height={NH} rx={14} fill="none" pathLength={1} style={{ '--len': 1 } as React.CSSProperties}
                  stroke={tone ? toneStroke[tone] : '#16181D'} strokeWidth={tone && tone !== 'idle' ? 2.5 : 2} />
              </> : (
                <rect width={NW} height={NH} rx={14} fill={n.dashed ? '#fff' : tone ? toneFill[tone] : '#fff'}
                  stroke={n.dashed ? '#767C85' : tone ? toneStroke[tone] : '#16181D'} strokeWidth={n.dashed ? 2 : tone && tone !== 'idle' ? 2.5 : 2}
                  strokeDasharray={n.dashed ? '7 5' : undefined} />
              )}
              {label.map((l, i) => (
                <text key={i} x={NW / 2} y={ty + i * 18} textAnchor="middle" fontSize={15} fontWeight={800} fill={n.dashed ? '#5A6270' : '#16181D'}>{l}</text>
              ))}
              {meter.map((m, i) => (
                <text key={`m${i}`} x={NW / 2} y={ty + (label.length - 1) * 18 + 19 + i * 16} textAnchor="middle" fontSize={12.5} fontWeight={650} fill={tone ? toneText[tone] : '#5A6270'}>{m}</text>
              ))}
            </g>
          );
        })}
      </svg>}
      {!vertical && <Artefacts art={sim.art} />}
      {(sim.log || (hasFlow && !reduced)) && <div className="dfoot">
      {sim.log ? <figcaption className="log mono">{sim.log}</figcaption> : <span style={{ flex: 1 }} />}
      {hasFlow && !reduced && (
        <button type="button" className="iconbtn" aria-pressed={paused} onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play flow' : 'Pause flow'} title={paused ? 'Play flow' : 'Pause flow'}>
          {paused
            ? <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z" fill="currentColor" /></svg>
            : <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" /></svg>}
        </button>
      )}
      </div>}
    </figure>
  );
}
