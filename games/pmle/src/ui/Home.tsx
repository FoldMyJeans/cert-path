import { useEffect, useRef, useState } from 'react';
import type { Course } from '../engine/types';
import { levelsOf } from '../engine/course';
import { conditions, rec, storyEnded } from '../engine/game';
import type { GameState } from '../engine/game';
import type { PacePlan } from '../engine/exam';
import { minutesLeft, paceMinutes } from '../engine/oncall';
import { fmtDay, verdict } from './Exam';
import { ReadinessMeter } from './Readiness';

export function Home({ s, course, plan, now, oncall, onStart, onPath, onMock }: { s: GameState; course: Course; plan: PacePlan; now: Date; oncall: number; onStart: () => void; onPath: () => void; onMock?: () => void }) {
  const v = verdict(plan, minutesLeft(s, course), paceMinutes(s, now));
  const allDone = s.levelsDone.length >= levelsOf(course).length && course.units.every(u => rec(s, u.id).tries > 0);
  const ended = storyEnded(s, course);
  const cond = conditions(s, course);
  const h1 = useRef<HTMLHeadingElement>(null);
  // A new player meets a few short screens, one idea each, before the tour.
  const [intro, setIntro] = useState(false);
  useEffect(() => { if (!intro) h1.current?.focus(); }, [intro]);
  const vouch = course.units.filter(u => rec(s, u.id).cleared).length;
  if (intro) return <Intro onDone={onStart} />;
  return (
    <div className="wrap">
      <section className="stack" style={{ gap: 22, maxWidth: 560, padding: '8vh 0' }}>
        <h1 className="h1" ref={h1} tabIndex={-1} style={{ fontSize: 'clamp(34px, 4.2vw, 56px)' }}>Learn machine learning by building it.</h1>
        <p className="lead" style={{ fontSize: 20, lineHeight: '30px' }}>It prepares you for the Google Cloud Professional Machine Learning Engineer exam.</p>
        {!s.onboarded ? (
          <div className="stack" style={{ gap: 10, alignItems: 'flex-start' }}>
            <button type="button" className="btn btn-primary" style={{ minHeight: 56, fontSize: 20, padding: '0 28px' }} onClick={() => setIntro(true)}>Start playing</button>
          </div>
        ) : (
          <div className="card stack" style={{ gap: 10 }}>
            <span className="small" style={{ fontWeight: 650 }}>{course.title} · all 6 exam sections</span>
            {ended ? (
              <>
                <span className="h2">6 models live. Kepler can vouch for every one.</span>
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
        {s.onboarded && <ReadinessMeter s={s} course={course} now={now} onMock={onMock} />}
      </section>
    </div>
  );
}

/** The story so far, one idea a screen. Kept short: the game teaches the rest as it goes. */
export const INTRO: { title: string; text: string; note?: string }[] = [
  { title: 'This is you.', text: 'You have just joined Tycho as its new engineer. Tycho runs an online shop, a delivery service, a bank, clinics and a games studio.' },
  { title: 'Tycho has a problem.', text: 'It has 20 years of data on every order, parcel, loan and visit, and it uses almost none of it well. Most calls are still made by gut feeling.' },
  { title: 'The way out is to learn from that data.', text: 'A computer can study thousands of past cases and find a rule that predicts the next one. That rule is called a model. Your job is to build models Tycho can trust.' },
  { title: 'What you will do.', text: 'In each level a team asks for something. You find the clue in their request, build the part that answers it, check your work on cases the model never saw, and report back to the team.' },
  { title: 'You learn as you go.', text: 'There is nothing to know before you start. A short tour comes first.', note: 'For anyone who has heard of machine learning and wants to know what it really is, starting from zero.' },
];

function Intro({ onDone }: { onDone: () => void }) {
  const [at, setAt] = useState(0);
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h.current?.focus(); }, [at]);
  const last = at === INTRO.length - 1;
  const step = INTRO[at];
  return (
    <div className="wrap">
      <section className="intro stack" style={{ gap: 18 }} aria-roledescription="intro" aria-label={`Screen ${at + 1} of ${INTRO.length}`}>
        <ul className="dots" aria-hidden="true">{INTRO.map((_, k) => <li key={k} data-on={k === at || undefined} />)}</ul>
        <h1 className="h1" ref={h} tabIndex={-1} style={{ fontSize: 'clamp(30px, 3.6vw, 44px)' }}>{step.title}</h1>
        <p className="lead" style={{ fontSize: 20, lineHeight: '30px' }}>{step.text}</p>
        {step.note && <p className="small" style={{ margin: 0 }}>{step.note}</p>}
        <div className="row" style={{ gap: 12 }}>
          <button type="button" className="btn btn-primary" onClick={() => (last ? onDone() : setAt(at + 1))}>{last ? 'Start the tour' : 'Next'}</button>
          {at > 0 && <button type="button" className="btn btn-quiet" onClick={() => setAt(at - 1)}>Back</button>}
          {!last && <button type="button" className="linkbtn" onClick={onDone}>Skip</button>}
        </div>
      </section>
    </div>
  );
}
