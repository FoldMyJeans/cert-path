import { useEffect, useRef } from 'react';
import type { Course } from '../engine/types';
import type { GameState } from '../engine/game';
import { rec } from '../engine/game';
import { normalise } from '../engine/launch';
import { story, costEnding } from '../content/story';
import { Diagram } from './Diagram';
import { Avatar, cast } from './Cast';
import { useMotion } from './motion';

/** The end of the story: six models are live, and the four people who wanted different things sign the same page. */
export function Ending({ s, course, onShift, onPath }: { s: GameState; course: Course; onShift: () => void; onPath: () => void }) {
  const h1 = useRef<HTMLHeadingElement>(null);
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
    return p ? { u, r, sim: u.launch.sim(normalise(u.launch, p), u.launch.judge(normalise(u.launch, p))) } : null;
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
          {last && <Diagram sim={last.sim} rush label={`Tycho Care, live on the design you launched. ${last.u.launch.outcome(last.u.launch.judge(normalise(last.u.launch, last.r.best ?? last.r.last!)))}`} />}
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
            <button type="button" className="btn btn-primary" onClick={onShift}>Take the first shift</button>
            <button type="button" className="btn btn-quiet" onClick={onPath}>Back to the path</button>
          </div>
        </div>
      </div>
      {built.length > 0 && <section className="stack" style={{ gap: 12 }} aria-labelledby="built-title">
        <h2 className="h2" id="built-title">What you built, all running</h2>
        <div className="builtgrid">
          {built.map(b => (
            <figure key={b.u.id} className="card stack" style={{ gap: 8, margin: 0 }}>
              <figcaption className="row" style={{ justifyContent: 'space-between' }}>
                <strong>{b.u.title}</strong>
                <span className="chip" data-good={b.r.par || undefined}>{b.r.par ? 'Par' : `${b.r.bestPassed} of ${b.r.total}`}</span>
              </figcaption>
              <Diagram sim={b.sim} compact label={`${b.u.title} launch, as you built it.`} />
            </figure>
          ))}
        </div>
      </section>}
    </div>
  );
}
