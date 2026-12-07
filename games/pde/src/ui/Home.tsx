import { useEffect, useRef } from 'react';
import type { Course } from '../engine/types';
import { levelsOf } from '../engine/course';
import { conditions, rec, storyEnded } from '../engine/game';
import type { GameState } from '../engine/game';
import { Diagram } from './Diagram';
import type { PacePlan } from '../engine/exam';
import { minutesLeft, paceMinutes } from '../engine/oncall';
import { fmtDay, verdict } from './Exam';
import { story } from '../content/story';

export function Home({ s, course, plan, now, oncall, onStart, onPath }: { s: GameState; course: Course; plan: PacePlan; now: Date; oncall: number; onStart: () => void; onPath: () => void }) {
  const v = verdict(plan, minutesLeft(s, course), paceMinutes(s, now));
  const allDone = s.levelsDone.length >= levelsOf(course).length && course.units.every(u => rec(s, u.id).tries > 0);
  const ended = storyEnded(s, course);
  const cond = conditions(s, course);
  const unit = course.units[0];
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); }, []);
  const before = unit.levels[0].idea.attempt.before;
  const teaser = { ...before, nodes: before.nodes.map(n => (n.id === 'ship' || n.id === 'rew' ? { ...n, meter: 'count unknown', tone: undefined }
    // A first visitor has not met topics or subscriptions yet, so the teaser names them plainly.
    : n.id === 'topic' ? { ...n, meter: 'order feed' } : n.id === 'sub' ? { ...n, label: 'one copy', meter: undefined } : n)), log: undefined,
    edges: before.edges.map(e => ({ ...e, tone: undefined })) };
  return (
    <div className="wrap">
      <section className="play homeplay">
        <div className="stack" style={{ gap: 22, maxWidth: 560 }}>
          <span className="kicker">A data intelligence game · unofficial, for the Google Cloud Professional Data Engineer exam</span>
          <h1 className="h1" ref={h1} tabIndex={-1} style={{ fontSize: 'clamp(34px, 4.2vw, 56px)' }}>Learn data engineering by running a company's data.</h1>
          <p className="lead" style={{ fontSize: 20, lineHeight: '30px' }}>{story.premise}</p>
          <p className="lead">You fix what breaks, then build what is missing. Every build is ranked against every design that could have worked.</p>
          {!s.onboarded ? (
            <div className="stack" style={{ gap: 10, alignItems: 'flex-start' }}>
              <button type="button" className="btn btn-primary" style={{ minHeight: 56, fontSize: 20, padding: '0 28px' }} onClick={onStart}>Start playing</button>
              <span className="small">About 6 minutes. No sign up. No data knowledge needed: a short tour of how data moves comes first.</span>
            </div>
          ) : (
            <div className="card stack" style={{ gap: 10 }}>
              <span className="small" style={{ fontWeight: 650 }}>{course.title} · all five exam sections</span>
              {ended ? (
                <>
                  <span className="h2">The bank moved in. All five systems are running.</span>
                  <span className="small">{course.units.filter(u => rec(s, u.id).par).length} of {course.units.length} launches at par. You are on call now. Things still break, usually at night.</span>
                </>
              ) : allDone ? (
                <>
                  <span className="h2">Every level and every launch is done. The bank has not signed yet.</span>
                  <span className="small">{cond.open.length ? `Still open: ${cond.open.map(u => `${u.title}, ${(u.condition ?? "").toLowerCase()}`).join(' ')}` : 'Pass all four checks on the Tycho Bank launch and it moves in.'}</span>
                </>
              ) : (
                <span className="h2">{s.levelsDone.length} of {levelsOf(course).length} levels, {course.units.filter(u => rec(s, u.id).tries).length} of {course.units.length} launches</span>
              )}
              {oncall > 0 && <span className="small" style={{ fontWeight: 650, color: 'var(--red-text)' }}>On call: {oncall} incident{oncall === 1 ? '' : 's'} waiting</span>}
              {s.examDay && plan.status !== 'after' && <span style={{ fontSize: 13, fontWeight: 650, color: v.tone === 'good' ? 'var(--green-text)' : v.tone === 'warn' ? '#6B4A00' : 'var(--muted)' }}>Exam {fmtDay(s.examDay)}. {v.text}</span>}
              <button type="button" className="btn btn-primary" onClick={onPath}>Continue</button>
            </div>
          )}
        </div>
        <div className="stage" aria-hidden={false}>
          <Diagram sim={teaser} label="Tycho Market. Checkout publishes orders. Shipping and Rewards read them. Their counts are unknown." />
          <p className="small" style={{ margin: '10px 6px 0' }}>801 orders went in. Two apps say they each got about half. Nothing is down.</p>
        </div>
      </section>
    </div>
  );
}
