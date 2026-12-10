import { useEffect, useRef, useState } from 'react';
import type { GridRow } from '../engine/share';
import { GridShareDialog } from './Share';
import type { Course, Owner } from '../engine/types';
import type { GameState } from '../engine/game';
import { rec } from '../engine/game';
import { normalize, ownersOf, works } from '../engine/launch';
import { story, costEnding } from '../content/story';
import { Diagram } from './Diagram';
import { Avatar, cast, Check } from './Cast';
import { useMotion } from './motion';
import { MOCK_FULL } from '../engine/mock';
import { readiness, readyForFull } from '../engine/readiness';

/** The end of the story: six models are live, and the four people who wanted different things sign the same page. */
export function Ending({ s, course, due, onShift, onPath, onMock, grid }: { s: GameState; course: Course; due: number; grid?: GridRow[]; onShift: () => void; onPath: () => void; onMock?: () => void }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const [sharing, setSharing] = useState(false);
  const ready = readyForFull(readiness(s, course, new Date()));
  const { announce } = useMotion();
  const atPar = course.units.filter(u => rec(s, u.id).par).length;
  const lines = story.ending.lines.map(l => (l.text === '{par}' ? { ...l, text: costEnding(atPar, course.units.length) } : l));
  useEffect(() => {
    h1.current?.focus();
    window.scrollTo({ top: 0 });
    announce(`${story.ending.title} Signed by ${lines.map(l => cast[l.by].name).join(', ')}.`);
  }, []);
  const built = course.units.map(u => {
    const r = rec(s, u.id);
    const p = r.best ?? r.last;
    return p ? { u, r, sim: u.launch.sim(normalize(u.launch, p), u.launch.judge(normalize(u.launch, p))) } : null;
  }).filter(x => x !== null);
  const last = built[built.length - 1];

  return (
    <div className="wrap stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 6, maxWidth: 760 }}>
        <span className="kicker">{story.ending.stamp}</span>
        <h1 className="h1" ref={h1} tabIndex={-1} style={{ fontSize: 'clamp(30px, 3.4vw, 44px)' }}>{story.ending.title}</h1>
      </div>
      <div className="play">
        <div className="stage">
          {last && <Diagram sim={last.sim} rush label={`Tycho Care, live on the design you launched. ${last.u.launch.outcome(last.u.launch.judge(normalize(last.u.launch, last.r.best ?? last.r.last!)))}`} />}
        </div>
        <div className="card stack signoff" aria-label="Sign off">
          <span className="kicker">Sign off</span>
          {lines.map((l, i) => (
            <div key={l.by} className="sign" style={{ '--i': i } as React.CSSProperties}>
              <Avatar who={l.by} size={56} mood="pleased" />
              <div style={{ flex: 1 }}>
                <div className="small" style={{ fontWeight: 650 }}>{cast[l.by].name}, {cast[l.by].role}</div>
                <p className="bubble" style={{ fontSize: 18, lineHeight: '27px' }}>{l.text}</p>
              </div>
              <span className="signed" aria-label="Signed">Signed</span>
            </div>
          ))}
          <p className="lead closing" style={{ color: 'var(--ink)', fontWeight: 650 }}>{story.ending.close}</p>
          <div className="row">
            {/* With nothing due, the shift would open empty, so the path is the way on and the line says when on call starts. */}
            {due > 0 && <button type="button" className="btn btn-primary" onClick={onShift}>Take the first shift, {due} {due === 1 ? 'incident' : 'incidents'}</button>}
            <button type="button" className={due > 0 ? 'btn btn-quiet' : 'btn btn-primary'} onClick={onPath}>Back to the path</button>
            {grid && <button type="button" className="btn btn-quiet" onClick={() => setSharing(true)}>Share your launches</button>}
          </div>
          {due === 0 && <p className="small" style={{ margin: 0 }}>No shift yet. The path shows the day of your first one.</p>}
        </div>
      </div>
      {onMock && (
        <section className="card stack" style={{ gap: 8, maxWidth: 760 }} aria-labelledby="next-title">
          <span className="kicker">Your next step</span>
          <h2 className="h2" id="next-title" style={{ margin: 0 }}>{ready ? 'You are ready for a full practice check.' : 'Take the full practice check.'}</h2>
          <p style={{ margin: 0 }}>The story is done. The exam is not. The full check asks up to {MOCK_FULL} questions at the exam's pace, across all six sections, and explains every answer and its trap at the end. Your practice readiness on Home moves with it.</p>
          <button type="button" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={onMock}>Start the full practice check</button>
        </section>
      )}
      <QuarterGrid s={s} course={course} />
      {built.length > 0 && <section className="stack" style={{ gap: 12 }} aria-labelledby="built-title">
        <h2 className="h2" id="built-title">What you built, all running</h2>
        <div className="builtgrid">
          {built.map(b => (
            <figure key={b.u.id} className="card stack" style={{ gap: 8, margin: 0 }}>
              <figcaption className="row" style={{ justifyContent: 'space-between' }}>
                <strong>{b.u.title}</strong>
                <span className="chip" data-good={b.r.par || undefined}>{b.r.par ? 'Par' : `${b.r.bestPassed} of ${b.r.total} checks`}</span>
              </figcaption>
              <Diagram sim={b.sim} compact label={`${b.u.title} launch, as you built it.`} />
            </figure>
          ))}
        </div>
      </section>}
      {sharing && grid && <GridShareDialog rows={grid} onClose={() => setSharing(false)} />}
    </div>
  );
}

const COLS: Owner[] = ['job', 'quality', 'speed', 'cost', 'risk'];

/** The quarter in one grid: each model's first launch against each check, and where it stands now. Misses stay visible. */
function QuarterGrid({ s, course }: { s: GameState; course: Course }) {
  const rows = course.units.map(u => {
    const r = rec(s, u.id);
    const judge = (p: typeof r.first) => (p ? u.launch.judge(normalize(u.launch, p)) : null);
    return { u, r, owners: ownersOf(u.launch), first: judge(r.first), now: judge(r.best ?? r.last) };
  });
  if (!rows.some(r => r.first)) return null;
  // Cost on a design that did not work was never scored, as the launch screen said.
  const cell = (ok: boolean | undefined, okNow: boolean | undefined, unscored = false) =>
    ok === undefined ? '' : ok ? 'passed' : unscored ? (okNow ? 'not scored, then passed' : 'not scored') : okNow ? 'missed, then fixed' : 'missed';
  return (
    <section className="stack" style={{ gap: 12 }} aria-labelledby="grid-title">
      <h2 className="h2" id="grid-title">The quarter in one grid</h2>
      <p className="small" style={{ margin: 0 }}>Each model's first launch against each check. A miss stays on the record, with what happened next.</p>
      <div className="card" style={{ overflowX: 'auto' }} tabIndex={0} role="region" aria-label="The quarter in one grid. Scroll sideways on a small screen.">
        <table className="qgrid">
          <thead><tr><th scope="col">Model</th>{COLS.map(o => <th key={o} scope="col">{o === 'job' ? 'The ticket' : cast[o].name}</th>)}</tr></thead>
          <tbody>
            {rows.map(({ u, r, owners, first, now }) => (
              <tr key={u.id}>
                <th scope="row">{u.title}</th>
                {COLS.map(o => {
                  if (!owners.includes(o) || !first) return <td key={o} className="qnone">{first ? 'not checked' : 'not launched'}</td>;
                  // Cost counts only once the design works, as on the launch screen.
                  // The first launch and a cleared launch read from the record, as judged when played, so a rebalance cannot rewrite them.
                  const stored = r.firstMarks.find(m => m.owner === o);
                  const ok = stored ? stored.ok : o === 'cost' ? works(first) && first.bill <= u.launch.budget : first.marks[o]?.ok;
                  const okNow = r.cleared ? true : now ? (o === 'cost' ? works(now) && now.bill <= u.launch.budget : now.marks[o]?.ok) : undefined;
                  return (
                    <td key={o} data-ok={ok ? 'yes' : okNow ? 'fixed' : 'no'}>
                      <span className="row" style={{ gap: 6, flexWrap: 'nowrap' }}><Check ok={!!ok || !!okNow} />{cell(ok, okNow, o === 'cost' && !works(first))}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
