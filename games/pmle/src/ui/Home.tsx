import { useEffect, useMemo, useRef } from 'react';
import type { Course } from '../engine/types';
import { levelsOf } from '../engine/course';
import { conditions, rec, storyEnded } from '../engine/game';
import type { GameState } from '../engine/game';
import { Artefacts } from './Artefacts';
import type { PacePlan } from '../engine/exam';
import { minutesLeft, paceMinutes } from '../engine/oncall';
import { fmtDay, verdict } from './Exam';
import { story } from '../content/story';
import { SECTIONS } from '../engine/record';
import { normalise, score, space, usd, per } from '../engine/launch';
import { Diagram } from './Diagram';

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
      <HowItWorks course={course} onStart={s.onboarded ? onPath : onStart} started={s.onboarded} />
    </div>
  );
}

/** Below the fold: what one session looks like, what it covers, and how it differs from reading or flashcards. */
function HowItWorks({ course, onStart, started }: { course: Course; onStart: () => void; started: boolean }) {
  const levels = levelsOf(course).length;
  const cases = course.units.reduce((n, u) => n + u.levels.reduce((m, l) => m + l.idea.incidents.length, 0), 0);
  const designs = course.units.length;
  return (
    <section className="howit stack" aria-labelledby="howit-title" style={{ gap: 28 }}>
      <h2 className="h2" id="howit-title">How it works</h2>
      <ol className="howsteps">
        <li><b>Try it first</b>Each level opens on a broken system and three ways to fix it. You pick before anyone explains, then watch what your pick does.</li>
        <li><b>Find the clue</b>You mark the phrase in the brief that decided it, and say whose worry it was: quality, speed, cost or risk.</li>
        <li><b>Launch the whole thing</b>Each unit ends with a build from blank. Your design is scored by the team and ranked against every design that could be built.</li>
        <li><b>Meet it again on call</b>Ideas come back as new incidents, spaced out by how sure you were, until they hold.</li>
      </ol>
      <LaunchStill course={course} />
      <div className="howgrid">
        <div className="card stack" style={{ gap: 10 }}>
          <h3 className="h2" style={{ fontSize: 18, margin: 0 }}>What it covers</h3>
          <p style={{ margin: 0 }}>All six sections of the exam guide, weighted as the exam guide weights them: {levels} levels, {designs} launches and {cases} on call cases.</p>
          <ul className="howlist">{course.units.filter(u => SECTIONS[u.id]).map(u => <li key={u.id}><span>{SECTIONS[u.id].name}</span><span className="small">about {SECTIONS[u.id].weight}%</span></li>)}</ul>
        </div>
        <div className="card stack" style={{ gap: 10 }}>
          <h3 className="h2" style={{ fontSize: 18, margin: 0 }}>Why a game, not notes</h3>
          <p style={{ margin: 0 }}>Reading a page of Google docs feels like learning and fades in a week. Deciding first, being wrong where it is cheap, and meeting the idea again later is what makes it stick.</p>
          <p style={{ margin: 0 }}>Every answer is a system that runs or breaks, with the number that shows it. The names are Google's current ones, and each fact links to the page it came from.</p>
        </div>
        <div className="card stack" style={{ gap: 10 }}>
          <h3 className="h2" style={{ fontSize: 18, margin: 0 }}>Who it is for</h3>
          <p style={{ margin: 0 }}>Anyone heading for the Professional Machine Learning Engineer exam, from no machine learning at all. A practice check in the exam's shape and a record by section show where you stand.</p>
          <p className="small" style={{ margin: 0 }}>Free while it is in playtest. Not affiliated with Google, and not an exam dump: every case is written for this game.</p>
        </div>
      </div>
      <div className="row" style={{ gap: 12 }}>
        <button type="button" className="btn btn-primary" onClick={onStart}>{started ? 'Back to the path' : 'Start playing'}</button>
        {!started && <span className="small">The tour takes three minutes. Your progress stays in this browser.</span>}
      </div>
    </section>
  );
}

/** One real launch, as a first try leaves it: what a unit builds up to, without handing over its par. */
function LaunchStill({ course }: { course: Course }) {
  const unit = course.units.find(u => u.id === 'serve') ?? course.units[0];
  const spec = unit.launch;
  const { sim, res, sp } = useMemo(() => {
    const picks = normalise(spec, Object.fromEntries(spec.columns.map(c => [c.key, c.options[0].id])));
    const sp = space(spec);
    const res = score(spec, sp, picks);
    return { sim: spec.sim(picks, res.v), res, sp };
  }, [spec]);
  return (
    <figure className="card stack howstill" style={{ gap: 10, margin: 0 }}>
      <figcaption className="stack" style={{ gap: 4 }}>
        <span className="kicker">A launch, from a first try</span>
        <strong style={{ fontSize: 18 }}>{unit.title}: {res.passed} of {res.total} checks pass at {usd(res.v.bill)} {per(spec)}.</strong>
        <span className="small">{sp.best.length} of {sp.all.length} possible designs pass every check. The team says which check failed and why; you change parts and launch again until you find the cheapest that holds.</span>
      </figcaption>
      <Diagram sim={sim} compact label={`${unit.title} launch, a first try: ${res.passed} of ${res.total} checks pass.`} />
    </figure>
  );
}
