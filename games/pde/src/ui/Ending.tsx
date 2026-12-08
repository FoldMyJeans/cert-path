import { useEffect, useRef } from 'react';
import type { Course } from '../engine/types';
import type { GameState } from '../engine/game';
import { rec, slack, SLACK_DAYS } from '../engine/game';
import { normalise, withChange } from '../engine/launch';
import type { Picks, Sim } from '../engine/types';
import { story, danaEnding, priyaEnding } from '../content/story';
import { Diagram } from './Diagram';
import { Avatar, cast } from './Cast';
import { useMotion } from './motion';

/** How close it was: the clock only counted first launches. */
function spareLine(days: number): string {
  if (days >= SLACK_DAYS) return 'Five weeks to spare. Every launch held on the first try.';
  if (days === 0) return 'No days to spare.';
  return `${days} days to spare.`;
}

/** The end of the story: the bank is live, and the three people who wanted different things sign the same page. */
export function Ending({ s, course, onShift, onPath }: { s: GameState; course: Course; onShift: () => void; onPath: () => void }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const { announce } = useMotion();
  const atPar = course.units.filter(u => rec(s, u.id).par).length;
  useEffect(() => {
    h1.current?.focus();
    window.scrollTo({ top: 0 });
    announce(`${story.ending.title} All ${course.units.filter(u => u.condition).length} bank conditions met. The old data centre is powered off. Signed by ${lines.map(l => cast[l.by].name).join(', ')}.`);
  }, []);
  const built = course.units.map(u => {
    const r = rec(s, u.id);
    const p = r.best ?? r.last;
    return p ? { u, r, sim: u.launch.sim(normalise(u.launch, p), u.launch.judge(normalise(u.launch, p))) } : null;
  }).filter(x => x !== null);
  // The bank's data centre is dark, so its payments database has moved out with everything else.
  const movedOut = (sim: Sim): Sim => ({ ...sim, nodes: sim.nodes.map(n => (n.id === 'p' && n.label === 'Payments DB' ? { ...n, meter: 'live, moved out last' } : n)) });
  // The hero map is the design that is live now: the latest launch of the last unit that passed all four, change orders included.
  const lastUnit = course.units[course.units.length - 1];
  const liveEvent = [...s.events].reverse().find(e => e.kind === 'launch' && e.data?.unit === lastUnit.id && e.data?.passed === 4);
  const liveChange = lastUnit.changes?.find(c => c.id === liveEvent?.data?.change);
  const liveSpec = liveChange ? withChange(lastUnit.launch, liveChange) : lastUnit.launch;
  const livePicks = (liveEvent?.data?.picks as Picks | undefined) ?? built[built.length - 1]?.r.best ?? built[built.length - 1]?.r.last ?? null;
  const live = livePicks ? (() => { const p = normalise(liveSpec, livePicks); const v = liveSpec.judge(p); return { sim: movedOut(liveSpec.sim(p, v)), outcome: liveSpec.outcome(v) }; })() : null;
  const conds = course.units.filter(u => u.condition);
  const clock = slack(s, course);
  const lines = story.ending.lines.map(l => (l.text === '{par}' ? { ...l, text: priyaEnding(atPar, course.units.length) }
    : l.text === '{dana}' ? { ...l, text: danaEnding(clock.slips, clock.days, liveChange?.id === 'twomonths' && livePicks?.move === 'appliance') } : l));

  return (
    <div className="wrap stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 6, maxWidth: 760 }}>
        <span className="kicker">{story.ending.stamp} {spareLine(clock.days)}</span>
        <h1 className="h1" ref={h1} tabIndex={-1} style={{ fontSize: 'clamp(30px, 3.4vw, 44px)' }}>{story.ending.title}</h1>
      </div>
      <ol className="conds" aria-label="The bank's four conditions">
        {conds.map((u, i) => (
          <li key={u.id} className="cond" style={{ '--i': i } as React.CSSProperties}>
            <span className="kicker">Condition {i + 1} · {u.title}</span>
            <span className="small" style={{ color: 'var(--ink)' }}>{u.condition}</span>
            <span className="met">Met</span>
          </li>
        ))}
        <li className="cond dark" style={{ '--i': conds.length } as React.CSSProperties}>
          <span className="kicker">The old data centre</span>
          <svg className="rack" width="44" height="52" viewBox="0 0 44 52" aria-hidden="true">
            {[0, 1, 2, 3].map(k => (
              <g key={k}>
                <rect x="2" y={2 + k * 12} width="40" height="10" rx="2" fill="#16181D" />
                <circle className="led" cx="9" cy={7 + k * 12} r="2" fill="#4ADE80" style={{ '--k': k } as React.CSSProperties} />
                <rect x="16" y={6 + k * 12} width="20" height="2" rx="1" fill="#3C4350" />
              </g>
            ))}
          </svg>
          <span className="small" style={{ color: 'var(--ink)' }}>Powered off. The payments database moved out last.</span>
        </li>
      </ol>
      <div className="play">
        <div className="stage">
          {live && <Diagram sim={live.sim} rush label={`Tycho Bank, live on the design you launched. ${live.outcome}`} />}
        </div>
        <div className="card stack signoff" aria-label="Sign off">
          <span className="kicker">Sign off</span>
          {lines.map((l, i) => (
            <div key={l.by} className="sign" style={{ '--i': i } as React.CSSProperties}>
              <Avatar who={l.by} size={44} mood="pleased" />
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
            <a className="btn btn-quiet" href="#record">Your record</a>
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
                <span className="chip" data-good={b.r.par || undefined}>{b.r.par ? 'Par' : `${b.r.bestPassed} of 4`}</span>
              </figcaption>
              <Diagram sim={b.sim} compact fit label={`${b.u.title} launch, as you built it.`} />
            </figure>
          ))}
        </div>
      </section>}
    </div>
  );
}
