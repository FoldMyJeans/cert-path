import { useEffect, useRef, useState } from 'react';
import type { Course, Unit } from '../engine/types';
import type { GameState } from '../engine/game';
import { conditions as countConditions, launchKey, nextIncident, rec, streak, unitOpen } from '../engine/game';
import { Cloud } from './cloud';
import { Speech } from './Beats';
import { Avatar, cast, type Speaker } from './Cast';
import { fmtDay } from './Exam';
import { useMotion } from './motion';
import { AskCoach } from './AskCoach';
import { TychoDialog } from './TychoMap';
import type { PacePlan } from '../engine/exam';
import { SHIFT } from '../engine/oncall';
import { lastUnitCheck, mockOpen, UNIT_CHECK, unitCheckOpen } from '../engine/mock';
import { SECTIONS } from '../engine/record';
import { PracticeEntry } from './Readiness';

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

export function PathScreen({ s, course, now, onOpen, oncall, nextDue, plan, onPlan, onPassed, onPitched }: {
  s: GameState; course: Course; now: Date; onOpen: (to: string) => void;
  oncall: number; nextDue: Date | null; plan: PacePlan; onPlan: () => void; onPassed: () => void;
  /** The practice check's first pitch was waved off. */
  onPitched?: () => void;
}) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const cur = useRef<HTMLButtonElement>(null);
  const nx = nextStep(s, course);
  // A level opens with an idea you built when one is ready: say so, so a missed first run's promise is visible here.
  const nxIdea = nx.kind === 'level' ? nx.unit.levels.find(l => l.id === nx.id)?.idea.id : undefined;
  const queued = nxIdea ? nextIncident(s, course, now, [nxIdea]) : null;
  const [unitId, setUnitId] = useState(nx.unit.id);
  const unit = course.units.find(u => u.id === unitId) ?? nx.unit;
  useEffect(() => { h1.current?.focus(); cur.current?.scrollIntoView({ block: 'center' }); }, []);
  // On a phone the tabs scroll sideways: keep the selected one in view, without moving the page.
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = tabs.current, tab = box?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (box && tab) box.scrollLeft = tab.offsetLeft - box.offsetLeft - 8;
  }, [unitId]);
  const st = streak(s, now);
  const doneCount = unit.levels.filter(l => s.levelsDone.includes(l.id)).length;
  const r = rec(s, unit.id);
  const launched = r.tries > 0;
  const here = nx.unit.id === unit.id;
  const nextLevel = here && nx.kind === 'level' ? nx.id : null;
  const launchNext = here && nx.kind === 'launch';
  const isFirst = course.units[0].id === unit.id;
  const { met, total: conditions } = countConditions(s, course);
  // What the Path says: the launch line before a launch, the closing once it passes, otherwise the latest
  // finished level's line, or the unit's opening before its first level.
  const lastDone = [...unit.levels].reverse().find(l => s.levelsDone.includes(l.id));
  const line: { by: Speaker; text: string } = launchNext
    ? (launched
      ? { by: 'cost', text: r.par ? 'Par. Nothing that passes every check costs less. Signed.'
        : r.cleared ? 'It passes every check. One design costs less and still passes. Find it and I sign.' : 'Some checks still fail. Fix those first, then we talk about money.' }
      : { by: unit.launchBy ?? 'cost', text: unit.launchLine })
    : r.cleared && unit.closing ? unit.closing
    : launched && unit.condition ? { by: unit.launchBy ?? 'cost', text: `The board still waits on this one: ${unit.condition.toLowerCase()} Improve the launch when you are ready.` }
    // Onboarding finishes the first level, so the first unit's opening shows until the second is done.
    : (lastDone && !(isFirst && lastDone === unit.levels[0]) ? lastDone.after : undefined) ?? unit.opening ?? { by: 'job', text: 'Every model you ship stays running at Tycho.' };
  const go = () => onOpen(nx.kind === 'level' ? `level/${nx.id}` : `launch-${nx.unit.id}`);
  // A gentle wind: nodes sway left and right of the center line.
  const sway = [0, 60, 90, 40, -30];
  const [map, setMap] = useState(false);
  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="small" style={{ fontWeight: 650 }}>{course.title} · all six exam sections</div>
          <h1 className="h1" ref={h1} tabIndex={-1}>{unit.title}: {unit.subtitle}</h1>
          {unit.clock && <p className="clock">{unit.clock} {course.units.indexOf(unit) >= 3 ? 'Models you can vouch for' : 'Models live'}: <strong>{met} of {conditions}</strong>.</p>}
          <ExamStrip s={s} plan={plan} onPlan={onPlan} onPassed={onPassed} />
          {s.levelsDone.length > 0 && (
            <div className="strip">
              <button type="button" className="linkbtn" onClick={() => onOpen('record')}>Your record by exam section</button>
              {mockOpen(s, course) && <button type="button" className="linkbtn" onClick={() => onOpen('mock')}>Practice check</button>}
            </div>
          )}
          <div className="strip"><AskCoach className="linkbtn" /><button type="button" className="linkbtn" onClick={() => setMap(true)}>Who you build for at Tycho</button></div>
          {map && <TychoDialog onClose={() => setMap(false)} />}
        </div>
        <div className="row">
          <span className="chip" title="Days in a row you played. Misses are never counted against you.">
            <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path d="M7 1c1 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3-1-3 0-6 1-8z" fill={st.today ? '#E0483B' : '#B9BFC8'} /></svg>
            {st.count} day{st.count === 1 ? '' : 's'} in a row{st.bridged ? `, ${st.bridged} bridged` : ''}
          </span>
          <span className="chip">{doneCount} of {unit.levels.length} levels{launched ? ' · launched' : ''}</span>
        </div>
      </div>
      {course.units.length > 1 && (
        <div className="units" role="tablist" aria-label="Units" ref={tabs} onKeyDown={ev => {
          // Arrow keys move between unit tabs and select them, as a tab list should.
          const i = course.units.findIndex(u => u.id === unit.id), n = course.units.length;
          const to = ev.key === 'ArrowRight' ? (i + 1) % n : ev.key === 'ArrowLeft' ? (i - 1 + n) % n : ev.key === 'Home' ? 0 : ev.key === 'End' ? n - 1 : -1;
          if (to < 0) return;
          ev.preventDefault();
          setUnitId(course.units[to].id);
          setTimeout(() => tabs.current?.querySelector<HTMLElement>(`#tab-${course.units[to].id}`)?.focus(), 0);
        }}>
          {course.units.map((u, k) => {
            const open = unitOpen(s, course, u.id);
            const finished = rec(s, u.id).tries > 0;
            // Change orders open once the launch passes all 4; point at the ones not yet at par.
            const waiting = rec(s, u.id).cleared ? (u.changes ?? []).filter(c => !rec(s, launchKey(u.id, c)).par).length : 0;
            return (
              <button key={u.id} id={`tab-${u.id}`} type="button" role="tab" className="unit-tab" aria-selected={u.id === unit.id} aria-controls="unit-panel" tabIndex={u.id === unit.id ? 0 : -1} data-open={open} onClick={() => setUnitId(u.id)}>
                <span className="n">Exam section {u.number}{waiting ? ` · ${waiting} change order${waiting === 1 ? '' : 's'}` : finished ? ' · launched' : ''}</span>
                <span className="t">{u.title}</span>
                {!open && <span className="lock">Opens after launch {k}: {course.units[k - 1].title}</span>}
              </button>
            );
          })}
        </div>
      )}
      <div className="pathwrap" id="unit-panel" role={course.units.length > 1 ? 'tabpanel' : undefined} aria-labelledby={course.units.length > 1 ? `tab-${unit.id}` : undefined}>
        <div className="card stack" style={{ alignItems: 'stretch' }}>
          {s.memories.length > 0 && (oncall > 0 ? (
            <div className="oncall">
              <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
                <span className="pager" aria-hidden="true" />
                <div>
                  <div className="t">{plan.status === 'final' ? 'Final review' : 'On call'}: {oncall > SHIFT ? `${SHIFT} incidents this shift, ${oncall} due in all` : `${oncall} incident${oncall === 1 ? '' : 's'} waiting`}</div>
                  <div className="s">{plan.status === 'final' ? 'Every idea once before the exam, weakest last.' : 'Ideas you built, back just before you would forget them.'}</div>
                </div>
              </div>
              <button type="button" className="btn btn-ink" onClick={() => onOpen('oncall')}>Take the shift</button>
            </div>
          ) : (
            <div className="oncall" data-quiet="true">
              <div>
                <div className="t" style={{ fontSize: 15 }}>On call is quiet</div>
                <div className="s">{queued ? 'Your next level opens with one of your ideas, back as an incident.' : nextDue ? `Next incident ${when(nextDue, now)}.` : 'Nothing due.'}</div>
              </div>
            </div>
          ))}
          {/* The next step sits above the path, in view without scrolling to its end. */}
          {here ? (
            <button type="button" className="btn btn-primary btn-wide" onClick={go}>
              {nx.kind === 'launch' ? (launched ? (r.par ? 'Replay the launch' : r.cleared ? 'Go for par' : 'Improve your launch') : 'Start the launch') : doneCount ? 'Continue' : 'Start'}
            </button>
          ) : (
            <button type="button" className="btn btn-quiet btn-wide" onClick={() => setUnitId(nx.unit.id)}>Back to {nx.unit.title}, where you are now</button>
          )}
          <div className="path" role="list" aria-label={`Levels in ${unit.title}`}>
            {unit.levels.map((l, i) => {
              const done = s.levelsDone.includes(l.id);
              const tested = done && !!s.testedOut?.includes(l.id);
              const isNow = nextLevel === l.id;
              const state = done ? 'done' : isNow ? 'now' : 'locked';
              return (
                <div key={l.id} role="listitem" className="sway" style={{ '--sway': `${sway[i] ?? 0}px`, '--swayabs': `${Math.abs(sway[i] ?? 0)}px` } as React.CSSProperties}>
                  {i > 0 && <div className="connector" data-done={done || isNow} />}
                  <button type="button" ref={isNow ? cur : undefined} className="pnode" data-state={state} disabled={state === 'locked'}
                    aria-label={`Level ${i + 1}, ${l.title}. ${done ? (tested ? 'Done, tested out. Play it if you like.' : 'Done. Play again.') : isNow ? 'Next up.' : 'Opens after the level before.'}`}
                    onClick={() => onOpen(`level/${l.id}`)}>
                    <span className="disc" aria-hidden="true">
                      {done ? <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6" /></svg>
                        : <span style={{ fontWeight: 800, fontSize: 26 }}>{i + 1}</span>}
                    </span>
                    <span className="lbl">{l.title}</span>
                    <span className="sub">{done ? l.idea.part : l.symptom}</span>
                    {tested && <span className="tag">tested out</span>}
                  </button>
                </div>
              );
            })}
            <div className="sway" style={{ '--sway': `${sway[4]}px`, '--swayabs': `${Math.abs(sway[4])}px` } as React.CSSProperties}>
              <div className="connector" data-done={launchNext || launched} />
              <button type="button" ref={launchNext ? cur : undefined} className="pnode" data-state={launched ? 'done' : launchNext ? 'now' : 'locked'} disabled={!launchNext && !launched}
                aria-label={`Launch: build it all. ${launched ? `Launched, best ${r.bestPassed} of ${r.total} checks${r.par ? ', at par' : ''}.` : launchNext ? 'Next up.' : `Opens after level ${unit.levels.length}.`}`}
                onClick={() => onOpen(`launch-${unit.id}`)}>
                <span className="disc" aria-hidden="true" style={{ borderRadius: 22 }}>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h4l3-7 4 14 3-7h2" /></svg>
                </span>
                <span className="lbl">Launch</span>
                <span className="sub">{launched ? `Best: ${r.bestPassed} of ${r.total} checks${r.par ? ', at par' : ''}` : 'Build it all from blank'}</span>
              </button>
            </div>
          </div>
          {/* The end of a unit offers a short check on its exam section. Optional: nothing waits on it. */}
          {unitCheckOpen(s, course, unit.id) && (() => {
            const uc = lastUnitCheck(s, unit.id);
            return (
              <div className="oncall" data-quiet="true">
                <div>
                  <div className="t" style={{ fontSize: 15 }}>Section check: {SECTIONS[unit.id].name}</div>
                  <div className="s">{uc ? `Last time ${uc.right} of ${uc.total}. ` : ''}{UNIT_CHECK} exam style questions on this unit, each answer explained. Optional: the next unit is open either way.</div>
                </div>
                <button type="button" className="btn btn-quiet" onClick={() => onOpen(`mock-${unit.id}`)}>{uc ? 'Check again' : 'Take the check'}</button>
              </div>
            );
          })()}
        </div>
        <div className="stack">
          <PracticeEntry s={s} course={course} onMock={() => onOpen('mock')} onPitched={onPitched} />
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h2 className="h2">Tycho on Google Cloud</h2>
            <span className="small">Dashed until you build it</span>
          </div>
          <Cloud unit={unit} done={s.levelsDone} launched={launched} design={r.best ?? r.last} />
          <div className="card">
            <Speech who={line.by} text={line.text} first={unit.number === 1} />
          </div>
          {r.cleared && unit.changes?.length ? (
            <div className="card stack" style={{ gap: 10 }}>
              <div>
                <h2 className="h2" style={{ fontSize: 20 }}>Change orders</h2>
                <p className="small" style={{ margin: 0 }}>Your launch is live. Now the business changes one fact. Your design comes back to fix, and par moves with it.</p>
              </div>
              {unit.changes.map(c => {
                const cr = rec(s, launchKey(unit.id, c));
                const status = cr.par ? 'Par' : cr.last ? `${cr.bestPassed} of ${cr.total} checks` : 'Not tried';
                // Tries carried over from the earlier version of this order, before it was rewritten.
                const earlier = cr.from ? ' Your tries came from an earlier version of this order.' : '';
                return (
                  <button key={c.id} type="button" className="check changeorder" onClick={() => onOpen(`change-${unit.id}-${c.id}`)}
                    title={earlier.trim() || undefined}
                    aria-label={`Change order from ${cast[c.by].name}: ${c.text}${c.still ? ` ${c.still}` : ''} Status: ${status}.${earlier}`}>
                    <Avatar who={c.by} size={32} />
                    <span style={{ flex: 1, textAlign: 'left' }}>{c.text}{c.still && <span className="small" style={{ display: 'block', marginTop: 4 }}>{c.still}</span>}</span>
                    <span className="chip" data-good={cr.par || undefined}>{status}{cr.from ? ' · earlier version' : ''}</span>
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
