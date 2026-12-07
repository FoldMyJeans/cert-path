import { useEffect, useRef } from 'react';
import type { Course } from '../engine/types';
import { levelsOf } from '../engine/course';
import { conditions, rec, storyEnded } from '../engine/game';
import type { GameState } from '../engine/game';
import { Artefacts } from './Artefacts';
import type { PacePlan } from '../engine/exam';
import { minutesLeft, paceMinutes } from '../engine/oncall';
import { fmtDay, verdict } from './Exam';
import { story } from '../content/story';

export function Home({ s, course, plan, now, oncall, onStart, onPath }: { s: GameState; course: Course; plan: PacePlan; now: Date; oncall: number; onStart: () => void; onPath: () => void }) {
  const v = verdict(plan, minutesLeft(s, course), paceMinutes(s, now));
  const allDone = s.levelsDone.length >= levelsOf(course).length && course.units.every(u => rec(s, u.id).tries > 0);
  const ended = storyEnded(s, course);
  const cond = conditions(s, course);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); }, []);
  const vouch = course.units.filter(u => rec(s, u.id).cleared).length;
  return (
    <div className="wrap">
      <section className="play homeplay">
        <div className="stack" style={{ gap: 22, maxWidth: 560 }}>
          <span className="kicker">Unofficial study game for the Google Cloud Professional Machine Learning Engineer exam</span>
          <h1 className="h1" ref={h1} tabIndex={-1} style={{ fontSize: 'clamp(34px, 4.2vw, 56px)' }}>Learn machine learning by putting six models live.</h1>
          <p className="lead" style={{ fontSize: 20, lineHeight: '30px' }}>{story.premise}</p>
          <p className="lead">You will watch models be wrong in specific ways, then fix them. Every build is ranked against every design that could have worked.</p>
          {!s.onboarded ? (
            <div className="stack" style={{ gap: 10, alignItems: 'flex-start' }}>
              <button type="button" className="btn btn-primary" style={{ minHeight: 56, fontSize: 20, padding: '0 28px' }} onClick={onStart}>Start playing</button>
              <span className="small">No sign up. No machine learning needed: a three minute tour of how a model learns comes first.</span>
            </div>
          ) : (
            <div className="card stack" style={{ gap: 10 }}>
              <span className="small" style={{ fontWeight: 650 }}>{course.title} · all six exam sections</span>
              {ended ? (
                <>
                  <span className="h2">Six models live. Kepler can vouch for every one.</span>
                  <span className="small">{course.units.filter(u => rec(s, u.id).par).length} of {course.units.length} launches at par. You are on call now. Models still drift, usually on a holiday.</span>
                </>
              ) : allDone ? (
                <>
                  <span className="h2">Every level and every launch is done. The board has not signed yet.</span>
                  <span className="small">{cond.open.length ? `Still open: ${cond.open.map(u => `${u.title}, ${(u.condition ?? "").toLowerCase()}`).join(' ')}` : 'Pass every check on the last launch and the board signs.'}</span>
                </>
              ) : (
                <span className="h2">{s.levelsDone.length} of {levelsOf(course).length} levels, {vouch} of {course.units.length} models live</span>
              )}
              {oncall > 0 && <span className="small" style={{ fontWeight: 650, color: 'var(--red-text)' }}>On call: {oncall} incident{oncall === 1 ? '' : 's'} waiting</span>}
              {s.examDay && plan.status !== 'after' && <span style={{ fontSize: 13, fontWeight: 650, color: v.tone === 'good' ? 'var(--green-text)' : v.tone === 'warn' ? '#6B4A00' : 'var(--muted)' }}>Exam {fmtDay(s.examDay)}. {v.text}</span>}
              <button type="button" className="btn btn-primary" onClick={onPath}>Continue</button>
            </div>
          )}
        </div>
        <div className="stage">
          <Artefacts art={[
            { kind: 'tiles', tiles: [{ label: 'Right, in the notebook', value: '99%', tone: 'good' }, { label: 'Right, on live parcels', value: '61%', tone: 'bad', target: 'should agree' }] },
            { kind: 'curve', title: 'A model learning', x: 'rounds of training', y: '% wrong', series: [{ name: 'on rows it trained on', pts: [40, 24, 15, 9, 5, 3, 2], tone: 'good' }, { name: 'on rows it never saw', pts: [41, 27, 20, 18, 19, 23, 28], tone: 'bad', dashed: true }], says: 'Error on training rows keeps falling. Error on new rows falls, then climbs again after round four.' },
          ]} />
          <p className="small" style={{ margin: '10px 6px 0' }}>Every failure in machine learning is two numbers that should agree, and do not. The game teaches you to ask which two, and why.</p>
        </div>
      </section>
    </div>
  );
}
