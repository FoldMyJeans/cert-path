import { useEffect, useRef } from 'react';
import type { Course } from '../engine/types';
import { levelsOf } from '../engine/course';
import { rec } from '../engine/game';
import type { GameState } from '../engine/game';
import type { PacePlan } from '../engine/exam';
import { minutesLeft, paceMinutes } from '../engine/oncall';
import { fmtDay, verdict } from './Exam';
import { Artefacts } from './Artefacts';
import { tile } from '../content/kit';

// The first screen. The story in two lines, one button, and the problem itself on the right: three counts that disagree.
const counts = [
  tile('Gus, from the van logs', '41,200', { sub: 'rides in November' }),
  tile('Bea, from payments', '38,950', { sub: 'rides in November' }),
  tile('The app', '44,010', { sub: 'rides in November' }),
];

export function Home({ s, course, plan, now, oncall, onStart, onPath }: { s: GameState; course: Course; plan: PacePlan; now: Date; oncall: number; onStart: () => void; onPath: () => void }) {
  const v = verdict(plan, minutesLeft(s, course), paceMinutes(s, now));
  const allDone = s.levelsDone.length >= levelsOf(course).length && course.units.every(u => rec(s, u.id).tries > 0);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); }, []);
  return (
    <div className="wrap">
      <section className="play homeplay">
        <div className="stack" style={{ gap: 22, maxWidth: 560 }}>
          <span className="kicker">Unofficial study game for the Google Cloud Associate Data Practitioner exam</span>
          <h1 className="h1" ref={h1} tabIndex={-1} style={{ fontSize: 'clamp(34px, 4.2vw, 56px)' }}>Make one city's numbers add up.</h1>
          <p className="lead" style={{ fontSize: 20, lineHeight: '30px' }}>Tycho Bikes has 12 weeks to prove to Port Alder that its bikes are where riders need them. You are its first data hire. You start with three counts of the same month, and they do not agree.</p>
          {!s.onboarded ? (
            <div className="stack" style={{ gap: 10, alignItems: 'flex-start' }}>
              <button type="button" className="btn btn-primary" style={{ minHeight: 56, fontSize: 20, padding: '0 28px' }} onClick={onStart}>Start playing</button>
              <span className="small">About 4 minutes to your first answer. No sign up. You do not need to know anything about data.</span>
            </div>
          ) : (
            <div className="card stack" style={{ gap: 10 }}>
              <span className="small" style={{ fontWeight: 650 }}>{course.title} · four stops, then City Hall</span>
              {allDone ? (
                <>
                  <span className="h2">Every level and every launch is done.</span>
                  <span className="small">{course.units.filter(u => rec(s, u.id).par).length} of {course.units.length} launches at par. On call keeps every idea fresh until exam day.</span>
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
        <div className="stage">
          <Artefacts art={counts} />
          <p className="small" style={{ margin: '10px 6px 0' }}>Same city, same month, three answers. The city will only trust one it can check for itself.</p>
        </div>
      </section>
      {!s.onboarded && (
        <section className="how" aria-labelledby="how-title">
          <h2 id="how-title" className="kicker">How it teaches</h2>
          <ol className="how-steps">
            <li><b>Try it first.</b> Every idea starts as a problem you act on. You see what your pick does before anyone explains it.</li>
            <li><b>Build the whole thing.</b> Each stop ends in a launch. You pick the parts, the people who will use it check them, each for what they need, and a chart sets your design against every design that could be built.</li>
            <li><b>Keep it.</b> Old problems come back as incidents, spaced out by how sure you were, until exam day.</li>
          </ol>
          <p className="small">{levelsOf(course).length} levels across the four sections of the exam guide, weighted like the exam. About {Math.round(minutesLeft(s, course) / 60)} hours to the end. Free, with no sign up: a course shows you the answer, and here you run the system and see what breaks. Your record shows each exam section as you go.</p>
        </section>
      )}
    </div>
  );
}
