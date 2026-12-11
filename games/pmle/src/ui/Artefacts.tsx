import type { Artefact, CurveArt, GridArt, HistArt, TableArt, TextArt, TilesArt, Tone } from '../engine/types';
import { Gloss } from './Gloss';
import { useLayoutEffect, useRef, useState } from 'react';

// What an ML engineer reads besides the system diagram: a few rows, a training curve, the numbers that matter,
// two distributions, a confusion grid. Each one is real markup or a labeled chart, so a screen reader gets it all.

const stroke: Record<Tone, string> = { good: '#22915A', bad: '#E0483B', warn: '#B7860B', idle: '#767C85' };
const text: Record<Tone, string> = { good: '#17733A', bad: '#B3261E', warn: '#6B4A00', idle: '#5A6270' };
const fill: Record<Tone, string> = { good: '#E3F4EA', bad: '#FFF4F2', warn: '#FFF6E0', idle: '#F6F8FB' };

export function Artefacts({ art, version }: { art?: Artefact[]; version?: string | number }) {
  if (!art?.length) return null;
  return (
    <div className="arts" data-n={art.length}>
      {art.map((a, i) => <ArtCard key={`${version ?? ''}-${i}-${a.kind}`} a={a} />)}
    </div>
  );
}

function ArtCard({ a }: { a: Artefact }) {
  switch (a.kind) {
    case 'table': return <Table a={a} />;
    case 'curve': return <Curve a={a} />;
    case 'tiles': return <Tiles a={a} />;
    case 'hist': return <Hist a={a} />;
    case 'grid': return <Grid a={a} />;
    case 'text': return <Text a={a} />;
  }
}

/** A long joined name (MultiWorkerMirroredStrategy) may break only where its words join, never mid word. */
const soft = (v: string) => (/[a-z][A-Z]/.test(v) ? v.split(/(?<=[a-z])(?=[A-Z])/).flatMap((p, i) => (i ? [<wbr key={i} />, p] : [p])) : v);

/** A number written as text: 3,200 or $129 or 47% or 0.81. */
const NUMERIC = /^[+-]?\$?\d[\d,]*(\.\d+)?%?$/;

/**
 * Which columns hold only numbers. Those columns, header included, are right aligned; every other column, header
 * included, is left aligned, so a header always sits over its own cells (round 3, note 8: the visit column looked empty).
 */
export function numericColumns(rows: (string | number)[][], width: number): boolean[] {
  return Array.from({ length: width }, (_, ci) => rows.length > 0 && rows.every(r => typeof r[ci] === 'number' || NUMERIC.test(String(r[ci] ?? '').trim())));
}

function Table({ a }: { a: TableArt }) {
  // A table wider than its box (a phone) shows each row as label and value pairs, so nothing scrolls or breaks mid word.
  // Its natural width is measured while it is a table and kept, so stacking never flips it back and forth.
  const box = useRef<HTMLDivElement>(null);
  const need = useRef(0);
  const [stacked, setStacked] = useState(false);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const check = () => {
      if (el.clientWidth === 0) return; // hidden: keep the mode it has
      const t = el.querySelector('table');
      if (t && !t.classList.contains('stacked')) need.current = t.scrollWidth;
      setStacked(need.current > el.clientWidth + 1);
    };
    // New content: measure it as a table, even if the last content left it stacked.
    const t = el.querySelector('table');
    if (t) { const was = t.classList.contains('stacked'); t.classList.remove('stacked'); need.current = t.scrollWidth; if (was) t.classList.add('stacked'); }
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [a]);
  const num = numericColumns(a.rows, a.cols.length);
  const head = (c: string, i: number) => c + (i === a.label && !/label/i.test(c) ? ' (label)' : '') + (i === a.pred ? ' (prediction)' : '');
  return (
    <figure className="art art-table">
      <figcaption className="art-title">{a.title}</figcaption>
      <div className="tscroll" ref={box} role="region" aria-label={a.title}>
        <table className={stacked ? 'stacked' : undefined} role="table">
          <thead role="rowgroup">
            <tr role="row">{a.cols.map((c, i) => <th key={i} scope="col" role="columnheader" data-label={i === a.label || undefined} className={num[i] ? 'num' : undefined}>{c}{i === a.label && !/label/i.test(c) && <span className="lbl"> label</span>}{i === a.pred && <span className="lbl lbl-pred"> prediction</span>}</th>)}</tr>
          </thead>
          <tbody role="rowgroup">
            {a.rows.map((r, ri) => (
              <tr key={ri} role="row" data-tone={a.rowTones?.[ri] ?? undefined}>
                {r.map((v, ci) => {
                  const t = a.cellTones?.[`${ri},${ci}`];
                  return <td key={ci} role="cell" data-th={head(a.cols[ci], ci)} data-label={ci === a.label || undefined} data-pred={ci === a.pred || undefined} data-tone={t} className={num[ci] ? 'num' : undefined}>{typeof v === 'number' ? v.toLocaleString('en-US') : soft(v)}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {a.note && <p className="art-note"><Gloss text={a.note} /></p>}
      {a.plain && <p className="art-note"><Gloss text={a.plain} /></p>}
    </figure>
  );
}

function Curve({ a }: { a: CurveArt }) {
  const W = 320, H = 166, L = 40, R = 10, T = 12, B = 28;
  const all = a.series.flatMap(s => s.pts).concat(a.target ? [a.target.y] : []);
  const lo = Math.min(0, ...all), hi = Math.max(...all) * 1.08 || 1;
  const n = Math.max(...a.series.map(s => s.pts.length));
  const x = (i: number) => L + (i / Math.max(1, n - 1)) * (W - L - R);
  const y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const top = Math.max(...all);
  // "step, 100 to 700" puts its range at the ends of the across axis; a bare name sits alone in the middle.
  const m = a.x.match(/^(.*?),?\s*(\S+) to (\S+)$/);
  const span = m ? { name: m[1], from: m[2], to: m[3] } : null;
  // Two lines in one tone would read as one: a later line that matches an earlier one is drawn dashed.
  const series = a.series.map((s, i) => (!s.dashed && a.series.slice(0, i).some(p => (p.tone ?? 'idle') === (s.tone ?? 'idle') && !p.dashed) ? { ...s, dashed: true } : s));
  return (
    <figure className="art art-curve">
      <figcaption className="art-title">{a.title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${a.title}. ${a.says}`}>
        <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="#C9CFD8" />
        <line x1={L} x2={L} y1={T} y2={H - B} stroke="#C9CFD8" />
        {/* Axis names sit under the chart; here, the numbers at the ends of the up axis. */}
        <text x={L - 4} y={y(top) + 4} textAnchor="end" fontSize={12} fill="#5A6270">{fmt(top)}</text>
        <text x={L - 4} y={H - B} textAnchor="end" fontSize={12} fill="#5A6270">{fmt(lo)}</text>
        {/* The across axis: where it starts and ends, and its name between. */}
        {span && <text x={L} y={H - B + 15} textAnchor="start" fontSize={12} fill="#5A6270">{span.from}</text>}
        {span && <text x={W - R} y={H - B + 15} textAnchor="end" fontSize={12} fill="#5A6270">{span.to}</text>}
        <text x={(L + W - R) / 2} y={H - B + 15} textAnchor="middle" fontSize={12} fontWeight={700} fill="#5A6270">{span ? span.name : a.x} →</text>
        {a.target && <>
          <line x1={L} x2={W - R} y1={y(a.target.y)} y2={y(a.target.y)} stroke="#9D2E6B" strokeDasharray="4 4" />
          {/* The target label sits at the right end, or at the left under its line when a mark line runs through the right end. */}
          <text x={a.mark && x(a.mark.at) > W - R - 90 ? L + 4 : W - R} y={a.mark && x(a.mark.at) > W - R - 90 ? y(a.target.y) + 14 : y(a.target.y) - 4} textAnchor={a.mark && x(a.mark.at) > W - R - 90 ? 'start' : 'end'} fontSize={12} fontWeight={700} fill="#9D2E6B">{a.target.label}</text>
        </>}
        {a.mark && <>
          <line x1={x(a.mark.at)} x2={x(a.mark.at)} y1={T} y2={H - B} stroke="#16181D" strokeDasharray="2 3" />
          <text x={x(a.mark.at) > (L + W - R) / 2 ? x(a.mark.at) - 4 : x(a.mark.at) + 4} textAnchor={x(a.mark.at) > (L + W - R) / 2 ? 'end' : 'start'} y={a.target ? H - B - 6 : T + 10} fontSize={12} fontWeight={700} fill="#16181D">{a.mark.label}</text>
        </>}
        {series.map((s, si) => (
          <polyline key={si} className="trace" pathLength={100} points={s.pts.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none"
            stroke={stroke[s.tone ?? 'idle']} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.dashed ? '5 4' : undefined} style={{ animationDelay: `${si * 120}ms` }} />
        ))}
      </svg>
      <p className="art-axes">Up: {a.y}. Across: {a.x}.</p>
      <ul className="legend">
        {series.map((s, i) => <li key={i}><span className="swatch" style={{ borderColor: stroke[s.tone ?? 'idle'], borderStyle: s.dashed ? 'dashed' : 'solid' }} />{s.name}</li>)}
      </ul>
    </figure>
  );
}

/** A short axis number: 0.31, 12, 1,400, 2.5k. */
function fmt(v: number): string {
  if (Math.abs(v) >= 10000) return `${Math.round(v / 1000)}k`;
  if (Math.abs(v) >= 100) return Math.round(v).toLocaleString('en-US');
  return String(Number(v.toPrecision(2)));
}

const unitOf = (s: string) => { const m = s.replace(/,/g, '').match(/\d+(?:\.\d+)?\s*([a-zA-Z%]*)/); return m ? m[1] : ''; };
const num = (s: string) => { const m = s.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/); return m ? +m[1] : null; };
const directed = /(or more|or less|or fewer|or under|or over|at least|at most|under|over|below|above|within|no more|up to|by |before|after|from|was|to |as |limit|budget|par)/i;
/**
 * A target that is only a number does not say which way is good. The label says it for the common metrics; otherwise
 * the tile's own tone and value do: a good tile above its target, or a bad one under it, means more is better.
 * A clock time reads "by"; a zero reads "none"; a full count such as 2 of 2 reads "all".
 */
export function targetText(t: TilesArt['tiles'][number]): string | undefined {
  const tg = t.target;
  // One phrasing everywhere: "80 or more" reads "at least 80", "$400 or less" reads "at most $400".
  const or = tg?.match(/^([\d$][^ ]*(?: [a-zA-Z%]+)?) or (more|less|fewer)$/);
  if (or) return `${or[2] === 'more' ? 'at least' : 'at most'} ${or[1]}`;
  if (!tg || !/^[\d$]/.test(tg) || directed.test(tg)) return tg;
  if (/^0(\s|$)/.test(tg)) return 'target: none';
  if (/^\d{1,2}(:\d\d)?\s*(am|pm)?$/i.test(tg) && /:|am|pm/i.test(tg)) return `by ${tg}`;
  const all = tg.match(/^(\d+) of (\d+)$/);
  if (all && all[1] === all[2]) return `all ${all[2]}`;
  const unit = unitOf(tg);
  if (/^(h|min|minutes?|s|ms|days?|GB)$/.test(unit) || /bill|cost|input|drift|skew|latency|p95|false|leak|through|error|wait|off style|memory|copies|conversions|replicas|places/i.test(t.label)) return `at most ${tg}`;
  if (/recall|caught|precision|accuracy|auc|held back|holdout|passed|runs|busy|lowest|fields|apps|useful/i.test(t.label)) return `at least ${tg}`;
  const v = num(t.value), n = num(tg);
  if (v !== null && n !== null && v !== n && unitOf(t.value) === unit && (t.tone === 'good' || t.tone === 'bad')) return `${(t.tone === 'good') === (v > n) ? 'at least' : 'at most'} ${tg}`;
  return `target ${tg}`;
}

function Tiles({ a }: { a: TilesArt }) {
  return (
    <div className="art art-tiles" role="list">
      {a.tiles.map((t, i) => (
        <div key={i} className="tile" role="listitem" data-tone={t.tone}>
          <span className="tile-label">{t.label}</span>
          <span className="tile-value">{t.value}</span>
          {t.target && <span className="tile-target">{targetText(t)}</span>}
          {/* A colored tile with no target says in words what its color means, for everyone, not only screen readers. */}
          {!t.target && (t.tone === 'bad' || t.tone === 'warn') && <span className="tile-target">{t.tone === 'bad' ? 'a problem' : 'near the limit'}</span>}
          {t.tone && t.tone !== 'idle' && (t.target || t.tone === 'good') && <span className="sr">{t.tone === 'good' ? 'on target' : t.tone === 'bad' ? 'off target' : 'near the limit'}</span>}
        </div>
      ))}
    </div>
  );
}

function Hist({ a }: { a: HistArt }) {
  const W = 320, H = 140, L = 8, B = 30, T = 10;
  const max = Math.max(...a.a.v, ...(a.b?.v ?? [])) || 1;
  const bw = (W - L * 2) / a.bins.length;
  const h = (v: number) => (v / max) * (H - T - B);
  const bt = a.b?.tone ?? 'warn';
  return (
    <figure className="art art-hist">
      <figcaption className="art-title">{a.title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${a.title}. ${a.says}`}>
        {a.bins.map((label, i) => {
          const x0 = L + i * bw;
          const w = a.b ? bw / 2 - 3 : bw - 6;
          return (
            <g key={i}>
              <rect className="bar" x={x0 + 3} y={H - B - h(a.a.v[i])} width={w} height={h(a.a.v[i])} rx={3} fill="#9AA1AC" />
              {a.b && <rect className="bar" x={x0 + bw / 2} y={H - B - h(a.b.v[i])} width={w} height={h(a.b.v[i])} rx={3} fill={stroke[bt]} />}
              <text x={x0 + bw / 2} y={H - 12} textAnchor="middle" fontSize={12} fill="#5A6270">{label}</text>
            </g>
          );
        })}
      </svg>
      <ul className="legend">
        <li><span className="swatch fillsw" style={{ background: '#9AA1AC' }} />{a.a.name}</li>
        {a.b && <li><span className="swatch fillsw" style={{ background: stroke[bt] }} />{a.b.name}</li>}
      </ul>
    </figure>
  );
}

function Grid({ a }: { a: GridArt }) {
  const [tp, fn, fp, tn] = a.cells;
  const tone = (i: number) => a.tones?.[i];
  const cell = (v: number, i: number, what: string) => (
    <td data-tone={tone(i)}><span className="gv">{v.toLocaleString('en-US')}</span><span className="gk">{what}</span></td>
  );
  return (
    <figure className="art art-grid">
      <figcaption className="art-title">{a.title}</figcaption>
      <table>
        <thead>
          <tr><td /><th scope="col">Model said {a.pos}</th><th scope="col">Model said {a.neg}</th></tr>
        </thead>
        <tbody>
          <tr><th scope="row">Really {a.pos}</th>{cell(tp, 0, 'caught')}{cell(fn, 1, 'missed')}</tr>
          <tr><th scope="row">Really {a.neg}</th>{cell(fp, 2, 'false positive')}{cell(tn, 3, 'rightly left')}</tr>
        </tbody>
      </table>
    </figure>
  );
}

function Text({ a }: { a: TextArt }) {
  return (
    <figure className="art art-text">
      <figcaption className="art-title">{a.title}</figcaption>
      <dl className="mono">
        {a.lines.map((l, i) => (
          <div key={i} data-tone={l.tone}>{l.k && <dt>{l.k}</dt>}<dd>{l.v}</dd></div>
        ))}
      </dl>
      {a.plain && <p className="art-note"><Gloss text={a.plain} /></p>}
    </figure>
  );
}

export const toneFill = fill;
export const toneText = text;
