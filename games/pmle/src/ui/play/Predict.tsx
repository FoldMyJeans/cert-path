import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Gloss } from '../Gloss';
import type { PlayProps } from './types';

const W = 320, H = 180, L = 40, R = 12, T = 12, B = 30;
const fmt = (v: number) => (Math.abs(v) >= 10 ? String(Math.round(v)) : String(Math.round(v * 100) / 100));

/** The guessed line: straight from the last seen point to where the player put its end, read at each future step. */
export function guessLine(last: number, end: number, steps: number): number[] {
  return Array.from({ length: steps }, (_, k) => last + ((end - last) * (k + 1)) / steps);
}

/** The shape whose future points sit closest to the guess (least squares). Exported for the tests. */
export function nearestShape(guess: number[], shapes: { option: string; points: number[] }[]): string {
  let best = shapes[0].option, bestD = Infinity;
  for (const s of shapes) {
    const d = s.points.reduce((sum, v, i) => sum + (v - (guess[i] ?? guess[guess.length - 1])) ** 2, 0);
    if (d < bestD) { bestD = d; best = s.option; }
  }
  return best;
}

/**
 * Predict, then reveal. The chart shows what has happened so far (`seen`); the player drags or taps where the line
 * ends up, and the nearest of `shapes` (each one the points after `seen`) sets the pick. The real line is not drawn
 * here: the reveal after Run it shows it. Arrow keys move the guess too.
 */
export function Predict({ play, options, pick, setPick }: PlayProps<'predict'>) {
  const steps = Math.max(...play.shapes.map(s => s.points.length));
  const n = play.seen.length + steps;
  const all = play.seen.concat(play.shapes.flatMap(s => s.points));
  const pad = (Math.max(...all) - Math.min(...all)) * 0.25 || 1;
  const lo = Math.max(0, Math.min(...all) - pad), hi = Math.max(...all) + pad;
  const x = (i: number) => L + (i / Math.max(1, n - 1)) * (W - L - R);
  const y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const last = play.seen[play.seen.length - 1];
  const fromPick = play.shapes.find(s => s.option === pick);
  const [end, setEnd] = useState<number | null>(fromPick ? fromPick.points[fromPick.points.length - 1] : null);
  const svg = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const put = (v: number) => {
    const c = Math.min(hi, Math.max(lo, v));
    setEnd(c);
    setPick(nearestShape(guessLine(last, c, steps), play.shapes));
  };
  const fromPointer = (e: PointerEvent<SVGSVGElement>) => {
    const r = svg.current!.getBoundingClientRect();
    const py = ((e.clientY - r.top) / r.height) * H;
    put(lo + (1 - (py - T) / (H - T - B)) * (hi - lo));
  };
  const step = (hi - lo) / 20;
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const at = end ?? last;
    const to = ({ ArrowUp: at + step, ArrowRight: at + step, ArrowDown: at - step, ArrowLeft: at - step, PageUp: at + step * 4, PageDown: at - step * 4, Home: hi, End: lo } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    put(to);
  };

  const guess = end === null ? [] : guessLine(last, end, steps);
  const name = options.find(o => o.id === pick)?.label;
  const onShape = !!pick && play.shapes.some(s => s.option === pick);
  const m = play.x.match(/^(.*?),?\s*(\S+) to (\S+)$/);
  const span = m ? { name: m[1], from: m[2], to: m[3] } : null;
  const say = end === null ? 'No guess yet' : `Your line ends at ${fmt(end)}`;
  return (
    <div className="stack" style={{ gap: 10 }}>
      <p className="lead"><Gloss text={play.prompt} /></p>
      <figure className="art art-curve" style={{ margin: 0 }}>
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} tabIndex={0} role="slider" aria-label={`Your guess for where ${play.y} goes next`}
          aria-valuemin={Number(fmt(lo))} aria-valuemax={Number(fmt(hi))} aria-valuenow={end === null ? undefined : Number(fmt(end))}
          aria-valuetext={say} onKeyDown={onKey}
          onPointerDown={e => { dragging.current = true; svg.current?.setPointerCapture(e.pointerId); fromPointer(e); }}
          onPointerMove={e => { if (dragging.current) fromPointer(e); }}
          onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }}
          style={{ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', cursor: 'ns-resize', width: '100%', outlineOffset: 4 }}>
          {/* The part to guess: shaded, so it reads as the place to put the line. */}
          <rect x={x(play.seen.length - 1)} y={T} width={x(n - 1) - x(play.seen.length - 1)} height={H - T - B} fill="#E8F0FD" rx={6} />
          <text x={(x(play.seen.length - 1) + x(n - 1)) / 2} y={T + 14} textAnchor="middle" fontSize={12} fontWeight={700} fill="#5A6270">{end === null ? 'tap or drag here' : 'your guess'}</text>
          <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="#C9CFD8" />
          <line x1={L} x2={L} y1={T} y2={H - B} stroke="#C9CFD8" />
          <text x={L - 4} y={T + 4} textAnchor="end" fontSize={12} fill="#5A6270">{fmt(hi)}</text>
          <text x={L - 4} y={H - B} textAnchor="end" fontSize={12} fill="#5A6270">{fmt(lo)}</text>
          {span && <text x={L} y={H - B + 15} textAnchor="start" fontSize={12} fill="#5A6270">{span.from}</text>}
          {span && <text x={W - R} y={H - B + 15} textAnchor="end" fontSize={12} fill="#5A6270">{span.to}</text>}
          <text x={(L + W - R) / 2} y={H - B + 15} textAnchor="middle" fontSize={12} fontWeight={700} fill="#5A6270">{span ? span.name : play.x} →</text>
          <polyline points={play.seen.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke="#16181D" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          {play.seen.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={3.5} fill="#16181D" />)}
          {end !== null && <>
            <polyline points={[last, ...guess].map((v, i) => `${x(play.seen.length - 1 + i)},${y(v)}`).join(' ')} fill="none" stroke="#2F6FEB" strokeWidth={2.5} strokeDasharray="6 4" strokeLinecap="round" />
            <circle cx={x(n - 1)} cy={y(end)} r={8} fill="#2F6FEB" stroke="#fff" strokeWidth={2} />
          </>}
        </svg>
        <p className="art-axes">Up: {play.y}. Across: {play.x}.</p>
        <ul className="legend">
          <li><span className="swatch" style={{ borderColor: '#16181D', borderStyle: 'solid' }} />so far</li>
          <li><span className="swatch" style={{ borderColor: '#2F6FEB', borderStyle: 'dashed' }} />your guess</li>
        </ul>
      </figure>
      <span className="small" aria-live="polite">{pick && !onShape ? 'You picked a different move below.' : end === null ? 'Drag or tap in the shaded part, or use the arrow keys, to draw your line.' : name ? <>If the line goes like yours, the move is: <b>{name}</b></> : say}</span>
    </div>
  );
}
