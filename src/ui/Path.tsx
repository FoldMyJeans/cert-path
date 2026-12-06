import { useEffect, useRef } from 'react';
import type { Unit } from '../engine/types';
import type { GameState } from '../engine/game';
import { streak } from '../engine/game';
import { Cloud } from './cloud';
import { Speech } from './Beats';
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

export function nextStep(s: GameState, unit: Unit): { kind: 'level'; id: string } | { kind: 'launch' } {
  const lv = unit.levels.find(l => !s.levelsDone.includes(l.id));
  return lv ? { kind: 'level', id: lv.id } : { kind: 'launch' };
}

export function PathScreen({ s, unit, now, onOpen, oncall, nextDue, plan, onPlan, onPassed }: {
  s: GameState; unit: Unit; now: Date; onOpen: (to: string) => void;
  oncall: number; nextDue: Date | null; plan: PacePlan; onPlan: () => void; onPassed: () => void;
}) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const cur = useRef<HTMLButtonElement>(null);
  useEffect(() => { h1.current?.focus(); cur.current?.scrollIntoView({ block: 'center' }); }, []);
  const nx = nextStep(s, unit);
  const st = streak(s, now);
  const doneCount = s.levelsDone.length;
  const launched = s.launch.tries > 0;
  const go = () => onOpen(nx.kind === 'level' ? `level/${nx.id}` : 'launch');
  // A gentle wind: nodes sway left and right of the centre line.
  const sway = [0, 60, 90, 40, -30];
  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="small" style={{ fontWeight: 650 }}>{unit.course} · Preview unit · More units coming</div>
          <h1 className="h1" ref={h1} tabIndex={-1}>{unit.title}: getting data in</h1>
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
      <div className="pathwrap">
        <div className="card stack" style={{ alignItems: 'stretch' }}>
          {s.memories.length > 0 && (oncall > 0 ? (
            <div className="oncall">
              <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
                <span className="pager" aria-hidden="true" />
                <div>
                  <div className="t">{plan.status === 'final' ? 'Final review' : 'On call'}: {oncall} incident{oncall === 1 ? '' : 's'} waiting</div>
                  <div className="s">{plan.status === 'final' ? 'Every idea once before the exam, weakest last.' : 'Ideas you built, back just before you would forget them.'}</div>
                </div>
              </div>
              <button type="button" className="btn btn-ink" onClick={() => onOpen('oncall')}>Take the shift</button>
            </div>
          ) : (
            <div className="oncall" data-quiet="true">
              <div>
                <div className="t" style={{ fontSize: 15 }}>On call is quiet</div>
                <div className="s">{nextDue ? `Next incident ${when(nextDue, now)}.` : 'Nothing due.'}</div>
              </div>
            </div>
          ))}
          <div className="path" role="list" aria-label="Levels in this unit">
            {unit.levels.map((l, i) => {
              const done = s.levelsDone.includes(l.id);
              const now = nx.kind === 'level' && nx.id === l.id;
              const state = done ? 'done' : now ? 'now' : 'locked';
              return (
                <div key={l.id} role="listitem" className="sway" style={{ '--sway': `${sway[i] ?? 0}px` } as React.CSSProperties}>
                  {i > 0 && <div className="connector" data-done={done || now} />}
                  <button type="button" ref={now ? cur : undefined} className="pnode" data-state={state} disabled={state === 'locked'}
                    aria-label={`Level ${i + 1}, ${l.title}. ${done ? 'Done. Play again.' : now ? 'Next up.' : 'Opens after the level before.'}`}
                    onClick={() => onOpen(`level/${l.id}`)}>
                    <span className="disc" aria-hidden="true">
                      {done ? <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6" /></svg>
                        : <span style={{ fontWeight: 800, fontSize: 26 }}>{i + 1}</span>}
                    </span>
                    <span className="lbl">{l.title}</span>
                    <span className="sub">{done ? (i === 0 ? `Solved in your first incident` : l.idea.part) : l.symptom}</span>
                  </button>
                </div>
              );
            })}
            <div className="sway" style={{ '--sway': `${sway[4]}px` } as React.CSSProperties}>
              <div className="connector" data-done={nx.kind === 'launch'} />
              <button type="button" ref={nx.kind === 'launch' ? cur : undefined} className="pnode" data-state={launched ? 'done' : nx.kind === 'launch' ? 'now' : 'locked'} disabled={nx.kind !== 'launch' && !launched}
                aria-label={`Launch: build the whole pipeline. ${launched ? `Launched, first score ${s.launch.firstPassed} of 4.` : nx.kind === 'launch' ? 'Next up.' : 'Opens after level 4.'}`}
                onClick={() => onOpen('launch')}>
                <span className="disc" aria-hidden="true" style={{ borderRadius: 22 }}>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h4l3-7 4 14 3-7h2" /></svg>
                </span>
                <span className="lbl">Launch</span>
                <span className="sub">{launched ? `First launch: ${s.launch.firstPassed} of 4` : 'Build it all from blank'}</span>
              </button>
            </div>
          </div>
          <button type="button" className="btn btn-primary btn-wide" onClick={go}>
            {nx.kind === 'launch' ? (launched ? 'Improve your launch' : 'Start the launch') : doneCount ? 'Continue' : 'Start'}
          </button>
        </div>
        <div className="stack">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h2 className="h2">Ottero's cloud</h2>
            <span className="small">Dashed until you build it</span>
          </div>
          <Cloud done={s.levelsDone} launched={launched} />
          <div className="card">
            <Speech who={nx.kind === 'launch' ? 'priya' : 'dana'} text={nx.kind === 'launch'
              ? (launched ? 'It runs. If you think it can be cheaper without being slower, show me.' : 'Ottero Freight wants the whole thing, start to finish. I will be reading the bill.')
              : doneCount === 0 ? 'Welcome to Ottero. We sell, ship, bank and play. All of it runs on data, and most of it is held together with tape.'
                : 'Good. Every part you build stays running in Ottero\'s cloud.'} />
          </div>
        </div>
      </div>
    </div>
  );
}
