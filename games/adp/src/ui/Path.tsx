import { useEffect, useRef, useState } from 'react';
import type { Course, Unit } from '../engine/types';
import type { GameState } from '../engine/game';
import { hearingOpen, launchKey, rec, streak, unitOpen } from '../engine/game';
import { Cloud } from './cloud';
import { Route } from './Route';
import { stops } from '../content/course';
import { ownersOf } from '../engine/launch';
import { Speech } from './Beats';
import { Avatar, cast } from './Cast';
import { fmtDay } from './Exam';
import { useMotion } from './motion';
import type { PacePlan } from '../engine/exam';

function when(d: Date, now: Date): string {
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(d) - day(now)) / 86400000);
  if (diff <= 0) return 'later today';
  if (diff === 1) return 'tomorrow';
  if (diff < 7) return d.toLocaleDateString(undefined, { weekday: 'long' });
  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

function ExamStrip({ s, plan, onPlan, onPassed }: { s: GameState; plan: PacePlan; onPlan: () => void; onPassed: () => void }) {
  const { announce } = useMotion();
  const passed = () => { onPassed(); announce('Passed. Well done. The exam date is cleared.'); };
  if (!s.examDay) {
    return s.examOutcome === 'passed'
      ? <div className="strip"><span className="pill" style={{ background: 'var(--green-surface)', color: '#0F4D27' }}>Exam passed</span><button type="button" className="linkbtn" onClick={onPlan}>Set an exam date</button></div>
      : <div className="strip"><button type="button" className="linkbtn" onClick={onPlan}>Set an exam date</button></div>;
  }
  if (plan.status === 'after') {
    if ((plan.daysLeft ?? 0) < -7) return <div className="strip"><button type="button" className="linkbtn" onClick={onPlan}>Set an exam date</button></div>;
    return (
      <div className="strip">
        <span>Exam was {fmtDay(s.examDay)}. How did it go?</span>
        <button type="button" className="btn btn-quiet" onClick={passed}>Passed</button>
        <button type="button" className="btn btn-quiet" onClick={onPlan}>Set a new date</button>
      </div>
    );
  }
  return (
    <div className="strip">
      <span>Exam {fmtDay(s.examDay)} · {plan.daysLeft === 0 ? 'today' : `${plan.daysLeft} day${plan.daysLeft === 1 ? '' : 's'} left`}</span>
      {plan.status === 'final' && <span className="pill">Final review</span>}
      <button type="button" className="linkbtn" onClick={onPlan}>Exam plan</button>
    </div>
  );
}

export type Step = { kind: 'level'; id: string; unit: Unit } | { kind: 'launch'; unit: Unit };

/** The next thing to play: the first unfinished level or launch in the first open unit that has one. */
export function nextStep(s: GameState, course: Course): Step {
  for (const u of course.units) {
    if (!unitOpen(s, course, u.id)) break;
    const lv = u.levels.find(l => !s.levelsDone.includes(l.id));
    if (lv) return { kind: 'level', id: lv.id, unit: u };
    if (!rec(s, u.id).tries) return { kind: 'launch', unit: u };
  }
  const open = course.units.filter(u => unitOpen(s, course, u.id));
  return { kind: 'launch', unit: open[open.length - 1] };
}

export function PathScreen({ s, course, now, onOpen, oncall, nextDue, plan, onPlan, onPassed }: {
  s: GameState; course: Course; now: Date; onOpen: (to: string) => void;
  oncall: number; nextDue: Date | null; plan: PacePlan; onPlan: () => void; onPassed: () => void;
}) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const cur = useRef<HTMLButtonElement>(null);
  const nx = nextStep(s, course);
  const [unitId, setUnitId] = useState(nx.unit.id);
  const unit = course.units.find(u => u.id === unitId) ?? nx.unit;
  useEffect(() => { h1.current?.focus(); cur.current?.scrollIntoView({ block: 'center' }); }, []);
  const st = streak(s, now);
  const doneCount = unit.levels.filter(l => s.levelsDone.includes(l.id)).length;
  const r = rec(s, unit.id);
  const launched = r.tries > 0;
  const here = nx.unit.id === unit.id;
  const nextLevel = here && nx.kind === 'level' ? nx.id : null;
  const launchNext = here && nx.kind === 'launch';
  // Once every launch is tried, City Hall is next, until the hearing has been played.
  const hall = hearingOpen(s, course) && !s.hearing;
  const go = () => onOpen(hall ? 'hearing' : nx.kind === 'level' ? `level/${nx.id}` : `launch-${nx.unit.id}`);
  const total = ownersOf(unit.launch).length;
  const built = course.units.filter(u => rec(s, u.id).tries > 0).length;
  // A gentle wind: nodes sway left and right of the centre line.
  const sway = [0, 60, 90, 40, -30, -60, 0];
  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="small" style={{ fontWeight: 650 }}>{course.title} · week {Math.min(12, 1 + built * 3 + Math.floor(doneCount / 2))} of 12</div>
          <h1 className="h1" ref={h1} tabIndex={-1}>{unit.title}: {unit.subtitle}</h1>
          <ExamStrip s={s} plan={plan} onPlan={onPlan} onPassed={onPassed} />
        </div>
        <div className="row">
          <span className="chip" title="Days in a row you played. Misses are never counted against you.">
            <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path d="M7 1c1 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3-1-3 0-6 1-8z" fill={st.today ? '#E0483B' : '#B9BFC8'} /></svg>
            {st.count} day{st.count === 1 ? '' : 's'} in a row{st.bridged ? `, ${st.bridged} bridged` : ''}
          </span>
          <span className="chip">{doneCount} of {unit.levels.length} levels{launched ? ' · launched' : ''}</span>
        </div>
      </div>
      {s.levelsDone.length > 0 && <button type="button" className="linkbtn" style={{ alignSelf: 'flex-start' }} onClick={() => onOpen('record')}>Your record by exam section</button>}
      <Route stops={stops} built={built} here={course.units.indexOf(nx.unit)} label="The route: four stops, then City Hall"
        onPick={i => setUnitId(course.units[i].id)} locked={course.units.map(u => !unitOpen(s, course, u.id))} />
      <div className="pathwrap">
        <div className="card stack" style={{ alignItems: 'stretch' }}>
          {s.memories.length > 0 && (oncall > 0 ? (
            <div className="oncall">
              <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
                <span className="pager" aria-hidden="true" />
                <div>
                  <h2 className="t" style={{ margin: 0 }}>{plan.status === 'final' ? 'Final review' : 'On call'}: {oncall} incident{oncall === 1 ? '' : 's'} waiting</h2>
                  <div className="s">{plan.status === 'final' ? 'Every idea once before the exam, weakest last.' : 'Ideas you built, back just before you would forget them.'}</div>
                </div>
              </div>
              <button type="button" className="btn btn-ink" onClick={() => onOpen('oncall')}>Take the shift</button>
            </div>
          ) : (
            <div className="oncall" data-quiet="true">
              <div>
                <h2 className="t" style={{ fontSize: 15, margin: 0 }}>On call is quiet</h2>
                <div className="s">{nextDue ? `Next incident ${when(nextDue, now)}.` : 'Nothing due.'}</div>
              </div>
            </div>
          ))}
          <h2 className="sr">Levels in {unit.title}</h2>
          <div className="path" role="list" aria-label={`Levels in ${unit.title}`}>
            {unit.levels.map((l, i) => {
              const done = s.levelsDone.includes(l.id);
              const isNow = nextLevel === l.id;
              const state = done ? 'done' : isNow ? 'now' : 'locked';
              return (
                <div key={l.id} role="listitem" className="sway" style={{ '--sway': `${sway[i] ?? 0}px` } as React.CSSProperties}>
                  {i > 0 && <div className="connector" data-done={done || isNow} />}
                  <button type="button" ref={isNow ? cur : undefined} className="pnode" data-state={state} disabled={state === 'locked'}
                    aria-label={`Level ${i + 1}, ${l.title}. ${done ? 'Done. Play again.' : isNow ? 'Next up.' : 'Opens after the level before.'}`}
                    onClick={() => onOpen(`level/${l.id}`)}>
                    <span className="disc" aria-hidden="true">
                      {done ? <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6" /></svg>
                        : <span style={{ fontWeight: 800, fontSize: 26 }}>{i + 1}</span>}
                    </span>
                    <span className="lbl">{l.title}</span>
                    <span className="sub">{done ? l.idea.part : l.symptom}</span>
                  </button>
                </div>
              );
            })}
            <div className="sway" style={{ '--sway': `${sway[unit.levels.length] ?? 0}px` } as React.CSSProperties}>
              <div className="connector" data-done={launchNext || launched} />
              <button type="button" ref={launchNext ? cur : undefined} className="pnode" data-state={launched ? 'done' : launchNext ? 'now' : 'locked'} disabled={!launchNext && !launched}
                aria-label={`Launch: build it all. ${launched ? `Launched, first score ${r.firstPassed} of ${total}.` : launchNext ? 'Next up.' : `Opens after level ${unit.levels.length}.`}`}
                onClick={() => onOpen(`launch-${unit.id}`)}>
                <span className="disc" aria-hidden="true" style={{ borderRadius: 22 }}>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h4l3-7 4 14 3-7h2" /></svg>
                </span>
                <span className="lbl">Launch: {unit.title}</span>
                <span className="sub">{launched ? `First launch: ${r.firstPassed} of ${total}` : 'Build the whole place'}</span>
              </button>
            </div>
          </div>
          {hall ? (
            <button type="button" className="btn btn-primary btn-wide pathgo" onClick={go}>Go to City Hall</button>
          ) : here ? (
            <button type="button" className="btn btn-primary btn-wide pathgo" onClick={go}>
              {nx.kind === 'launch' ? (launched ? (r.par ? 'Replay the launch' : r.bestPassed === total ? 'Go for par' : 'Improve your launch') : 'Start the launch') : doneCount ? 'Continue' : 'Start'}
            </button>
          ) : (
            <button type="button" className="btn btn-quiet btn-wide" onClick={() => setUnitId(nx.unit.id)}>Back to {nx.unit.title}, where you are now</button>
          )}
        </div>
        <div className="stack">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h2 className="h2">{unit.title}</h2>
            <span className="small">Dashed until you build it</span>
          </div>
          <Cloud unit={unit} done={s.levelsDone} launched={launched} design={r.best ?? r.last} />
          {hearingOpen(s, course) && (
            <div className="card stack" style={{ gap: 10 }}>
              <Speech who="ines" text={s.hearing ? 'For the record, the contract is renewed. You can play hearing day again any time.' : 'For the record, the hearing is at 10:00 on Friday. Be there by 5:00 for the shift before it.'} />
              <button type="button" className={s.hearing ? 'btn btn-quiet' : 'btn btn-ink'} onClick={() => onOpen('hearing')}>{s.hearing ? 'Play hearing day again' : 'Hearing day'}</button>
            </div>
          )}
          <div className="card">
            <Speech who={launchNext ? 'bea' : 'nell'} text={launchNext
              ? (launched
                ? r.par ? 'Par. Nothing that passes every check costs less. Signed.'
                  : r.bestPassed === total ? 'It passes every check. One design costs less and still passes. That is bikes we could buy. Find it.' : 'Some checks still fail. Fix those first, then we talk about money.'
                : unit.launchLine)
              : doneCount === 0 ? unit.levels[0].hook
                : 'Good. Every part you build stays running. Count them: that is what we have to look after.'} />
          </div>
          {r.bestPassed === total && unit.changes?.length ? (
            <div className="card stack" style={{ gap: 10 }}>
              <div>
                <h2 className="h2" style={{ fontSize: 20 }}>Change orders</h2>
                <p className="small" style={{ margin: 0 }}>Your launch is live. Now the business changes one fact. Your design comes back to fix, and par moves with it.</p>
              </div>
              {unit.changes.map(c => {
                const cr = rec(s, launchKey(unit.id, c));
                const status = cr.par ? 'Par' : cr.last ? `${cr.bestPassed} of ${total}` : 'Not tried';
                return (
                  <button key={c.id} type="button" className="check changeorder" onClick={() => onOpen(`change-${unit.id}-${c.id}`)}
                    aria-label={`Change order from ${cast[c.by].name}: ${c.text} Status: ${status}.`}>
                    <Avatar who={c.by} size={40} mood={cr.bestPassed === total ? 'pleased' : cr.last ? 'worried' : 'calm'} />
                    <span style={{ flex: 1, textAlign: 'left' }}>{c.text}</span>
                    <span className="chip" data-good={cr.par || undefined}>{status}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
