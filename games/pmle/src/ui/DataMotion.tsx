import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { DataStory, Motion } from '../engine/types';
import { useMotion } from './motion';

/**
 * Data in motion: a few real rows, and what the pick did to them. Phase 0 shows the rows as they were, phase 1 marks
 * what the move touches, phase 2 shows the result with its exam term. About 1.5 seconds; reduced motion jumps to
 * the result. Replay runs it again.
 */
export function DataMotion({ story, motion }: { story: DataStory; motion: Motion }) {
  const { reduced } = useMotion();
  const [phase, setPhase] = useState(reduced ? 2 : 0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (reduced) { setPhase(2); return; }
    setPhase(0);
    const a = setTimeout(() => setPhase(1), 350);
    const b = setTimeout(() => setPhase(2), 1250);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [reduced, run, motion]);

  const col = (name: string) => story.columns.indexOf(name);
  const later = new Set(story.known?.after ?? []);
  const dropped = new Set(motion.kind === 'drop' ? motion.columns : []);
  const still = new Set(motion.kind === 'split' || motion.kind === 'weight' || motion.kind === 'transform' ? motion.still ?? [] : []);

  // Row order: as given, then for a split, sorted by the column (or a fixed shuffle when there is none).
  const order = useMemo(() => {
    const idx = story.rows.map((_, i) => i);
    if (motion.kind !== 'split') return idx;
    if (!motion.column) return [...idx].sort((x, y) => ((x * 7 + 3) % idx.length) - ((y * 7 + 3) % idx.length));
    const c = col(motion.column);
    const key = (r: (string | number)[]) => { const t = Date.parse(`${r[c]} 2026`); return Number.isNaN(t) ? String(r[c]) : t; };
    return [...idx].sort((x, y) => (key(story.rows[x]) < key(story.rows[y]) ? -1 : 1));
  }, [story, motion]); // eslint-disable-line react-hooks/exhaustive-deps
  const sorted = motion.kind === 'split' && phase >= 1;
  const shown = sorted ? order : story.rows.map((_, i) => i);
  const testFrom = motion.kind === 'split' ? story.rows.length - motion.test : Infinity;

  // Rows slide to their new place: measure before and after the reorder, then animate the difference.
  const body = useRef<HTMLTableSectionElement>(null);
  const tops = useRef(new Map<number, number>());
  useLayoutEffect(() => {
    const rows = [...(body.current?.querySelectorAll<HTMLTableRowElement>('tr[data-row]') ?? [])];
    if (!reduced) for (const tr of rows) {
      const k = Number(tr.dataset.row); const was = tops.current.get(k); const now = tr.offsetTop;
      if (was !== undefined && was !== now) {
        tr.style.transition = 'none'; tr.style.transform = `translateY(${was - now}px)`;
        void tr.getBoundingClientRect(); // a forced layout, so the jump back applies before the slide starts
        tr.style.transition = 'transform 450ms ease'; tr.style.transform = '';
      }
    }
    tops.current = new Map(rows.map(tr => [Number(tr.dataset.row), tr.offsetTop]));
  }, [sorted, reduced]);

  const gone = (c: string) => dropped.has(c) && phase >= 2;
  const hot = (c: string) => (dropped.has(c) && phase === 1) || (still.has(c) && phase >= 2);
  const cell = (c: string): CSSProperties => ({
    padding: gone(c) ? '6px 0' : '6px 8px',
    maxWidth: gone(c) ? 0 : 160,
    opacity: gone(c) ? 0 : 1,
    overflow: 'hidden', whiteSpace: 'nowrap',
    background: hot(c) ? 'var(--red-surface)' : moved(c) ? 'var(--blue-surface)' : undefined,
    transition: 'max-width 450ms ease, opacity 350ms ease, padding 450ms ease, background 250ms ease',
  });
  // A transform swaps the named columns' values once the move lands; the cell keeps a highlight so the change is seen.
  const shownValue = (i: number, k: number, v: string | number) => {
    if (motion.kind !== 'transform' || phase < 2) return v;
    const j = motion.columns.indexOf(story.columns[k]);
    return j < 0 ? v : motion.to[i]?.[j] ?? v;
  };
  const moved = (c: string) => motion.kind === 'transform' && motion.columns.includes(c) && phase >= 1;
  const heavy = (i: number) => motion.kind === 'weight' && phase >= 2 && motion.rows.includes(i);

  return (
    <figure className="card stack" style={{ gap: 8, margin: 0, padding: 12 }} aria-label={`${story.title}. ${motion.term}: ${motion.note}`}>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <span className="kicker">What your pick did to the data</span>
        <button type="button" className="linkbtn small" onClick={() => setRun(n => n + 1)}>Replay</button>
      </div>
      {story.known && (
        <div className="row small" aria-hidden style={{ gap: 6, flexWrap: 'wrap' }}>
          <span className="chip">Known at {story.known.at}</span>
          <span className="chip" data-tone="bad" style={{ opacity: phase >= 1 ? 1 : 0.5 }}>Only known later: {story.known.after.join(', ')}</span>
        </div>
      )}
      <div style={{ overflowX: 'auto' }}>
        <table className="small" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>{story.columns.map(c => (
              <th key={c} scope="col" style={{ ...cell(c), textAlign: 'left', fontWeight: 700 }}>
                {c}{c === story.label && <span className="small" style={{ marginLeft: 4, color: 'var(--blue-text)' }}>label</span>}
                {later.has(c) && phase >= 1 && !gone(c) && <span className="small" style={{ display: 'block', color: 'var(--red-text)' }}>after {story.known!.at}</span>}
              </th>
            ))}</tr>
          </thead>
          <tbody ref={body}>
            {shown.map((i, at) => (
              <Row key={i} first={at === testFrom && phase >= 2} cols={story.columns.length} byDate={motion.kind === 'split' && !!motion.column}>
                <tr data-row={i} style={{
                  borderTop: '1px solid var(--line)',
                  background: motion.kind === 'split' && phase >= 2 ? (at >= testFrom ? 'var(--blue-surface)' : undefined) : heavy(i) ? 'var(--amber-surface)' : undefined,
                  fontWeight: heavy(i) ? 800 : undefined, fontSize: heavy(i) ? '1.12em' : undefined, transition: 'font-size 400ms ease, background 300ms ease',
                }}>
                  {story.rows[i].map((v, k) => <td key={k} style={cell(story.columns[k])}>{shownValue(i, k, v)}</td>)}
                </tr>
              </Row>
            ))}
            {motion.kind === 'skew' && phase >= 1 && (
              <tr style={{ borderTop: '2px dashed var(--ink)' }}>
                {motion.live.map((v, k) => {
                  const bad = motion.diff.includes(story.columns[k]) && phase >= 2;
                  return <td key={k} style={{ ...cell(story.columns[k]), background: bad ? 'var(--red-surface)' : motion.diff.length === 0 && phase >= 2 ? 'var(--green-surface)' : undefined, fontWeight: bad ? 800 : undefined }}>{k === 0 ? `${v} (live)` : v}</td>;
                })}
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="small" aria-live="polite" style={{ margin: 0, opacity: phase >= 2 ? 1 : 0, transition: 'opacity 300ms ease' }}>
        <span className="chip" style={{ marginRight: 6 }}>{motion.term}</span>{motion.note}
      </p>
    </figure>
  );
}

/** A split draws its line right above the first test set row. */
function Row({ first, cols, byDate, children }: { first: boolean; cols: number; byDate: boolean; children: ReactNode }) {
  return (
    <>
      {first && <tr aria-hidden><td colSpan={cols} className="small" style={{ padding: '4px 0', borderTop: '2px dashed var(--ink)', fontWeight: 700 }}>{byDate ? 'Test set, the newest rows ↓' : 'Test set, picked at random ↓'}</td></tr>}
      {children}
    </>
  );
}
