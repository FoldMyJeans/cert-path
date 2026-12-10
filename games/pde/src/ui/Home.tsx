import { useEffect, useMemo, useRef, useState } from 'react';
import type { Course } from '../engine/types';
import { levelsOf } from '../engine/course';
import { conditions, rec, storyEnded } from '../engine/game';
import type { GameState } from '../engine/game';
import { Diagram } from './Diagram';
import type { PacePlan } from '../engine/exam';
import { minutesLeft, paceMinutes } from '../engine/oncall';
import { fmtDay, verdict } from './Exam';
import { story } from '../content/story';
import { guide } from '../content/coverage';
import { normalise, per, score, space, swaps, usd } from '../engine/launch';
import { Avatar, cast } from './Cast';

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
      <HowItWorks course={course} onStart={s.onboarded ? onPath : onStart} started={s.onboarded} />
    </div>
  );
}

/** Below the fold: what one session looks like, what it covers, and how it differs from reading or flashcards. */
function HowItWorks({ course, onStart, started }: { course: Course; onStart: () => void; started: boolean }) {
  const levels = levelsOf(course).length;
  const cases = course.units.reduce((n, u) => n + u.levels.reduce((m, l) => m + l.idea.incidents.length, 0), 0);
  const exam = course.units.reduce((n, u) => n + u.levels.reduce((m, l) => m + l.idea.incidents.filter(v => v.exam).length, 0), 0);
  return (
    <section className="howit stack" aria-labelledby="howit-title" style={{ gap: 28 }}>
      <h2 className="h2" id="howit-title">How it works</h2>
      <ol className="howsteps">
        <li><b>Try it first</b>Each level opens on a broken system and three ways to fix it. You pick before anyone explains, then watch what your pick does to the data.</li>
        <li><b>Find the clue</b>You mark the words in the brief that decided it, and say whose worry each one was.</li>
        <li><b>Launch the whole thing</b>Each unit ends with a pipeline built from blank. Four checks judge it, and it is ranked against every design that could be built.</li>
        <li><b>Meet it again on call</b>Ideas come back as new incidents on later days, spaced by how sure you were, until they hold.</li>
      </ol>
      <LaunchStill course={course} />
      <section className="card stack" aria-labelledby="cast-title" style={{ gap: 12 }}>
        <h3 className="h2" id="cast-title" style={{ fontSize: 18, margin: 0 }}>The people who sign off every build</h3>
        <ul className="caststrip">
          {(['dana', 'priya', 'theo'] as const).map(w => (
            <li key={w}><Avatar who={w} size={52} /><span><strong>{cast[w].name}</strong><span className="small">{cast[w].role}. Wants it {cast[w].wants}.</span></span></li>
          ))}
        </ul>
        <p className="small" style={{ margin: 0 }}>The fourth check is the job itself: does the data arrive, whole and right. Each check you fail comes from one of them, in their words, with the number that shows it.</p>
      </section>
      <div className="howgrid">
        <div className="card stack" style={{ gap: 10 }}>
          <h3 className="h2" style={{ fontSize: 18, margin: 0 }}>What it covers</h3>
          <p style={{ margin: 0 }}>All five sections of the exam guide: {levels} levels, {course.units.length} launches and {cases} on call cases, {exam} of them as long as the exam's.</p>
          <ul className="howlist">{guide.map(g => <li key={g.section}><span>{g.section.replace(/^\d+\.\s*/, '')}</span><span className="small">about {g.weight}%</span></li>)}</ul>
          <p className="small" style={{ margin: 0 }}>Section shares as the exam guide gives them.</p>
        </div>
        <div className="card stack" style={{ gap: 10 }}>
          <h3 className="h2" style={{ fontSize: 18, margin: 0 }}>Why a game, not notes</h3>
          <p style={{ margin: 0 }}>Reading a page of docs feels like learning and fades in a week. Deciding first, being wrong where it is cheap, and meeting the idea again later is what makes it stick.</p>
          <p style={{ margin: 0 }}>Google Skills labs teach the console step by step, and flashcard apps drill the names. Here you make the engineer's call (which service, which window, which access) and watch the pipeline hold or break.</p>
          <p style={{ margin: 0 }}>The names are Google's current ones, and each idea you finish links to the Google pages it was checked against.</p>
        </div>
        <div className="card stack" style={{ gap: 10 }}>
          <h3 className="h2" style={{ fontSize: 18, margin: 0 }}>Who it is for</h3>
          <p style={{ margin: 0 }}>Anyone heading for the Professional Data Engineer exam, from no data background at all. A practice check in the exam's shape and a record by section show where you stand.</p>
          <p className="small" style={{ margin: 0 }}>Not affiliated with Google, and not an exam dump: every case is written for this game.</p>
        </div>
      </div>
      <div className="row" style={{ gap: 12 }}>
        <button type="button" className="btn btn-primary" onClick={onStart}>{started ? 'Back to the path' : 'Start playing'}</button>
        {!started && <span className="small">The tour comes first. Your progress stays in this browser.</span>}
      </div>
    </section>
  );
}

/** One real launch, as a first try leaves it: what a unit builds up to, without handing over its par. */
function LaunchStill({ course }: { course: Course }) {
  const unit = course.units.find(u => u.id === 'store') ?? course.units[0];
  const spec = unit.launch;
  // Three moments of one launch: a first try, a second after reading the verdicts, and par. Par shows its numbers,
  // never its parts, so the home page does not hand over the answer.
  const steps = useMemo(() => {
    const sp = space(spec);
    const first = normalise(spec, Object.fromEntries(spec.columns.map(c => [c.key, c.options[0].id])));
    const r1 = score(spec, sp, first);
    const better = sp.all
      .map(d => ({ p: d.p, r: score(spec, sp, d.p) }))
      .filter(x => x.r.passed > r1.passed && x.r.passed < 4)
      .sort((a, b) => b.r.passed - a.r.passed || swaps(spec, first, a.p) - swaps(spec, first, b.p))[0];
    return { sp, first: { p: first, r: r1 }, better };
  }, [spec]);
  const [at, setAt] = useState(0);
  const labels = ['First try', 'After Improve', 'Par'];
  const { sp, first, better } = steps;
  const shown = at === 0 || !better ? first : better;
  const line = at === 2
    ? `all four checks pass at ${usd(sp.par)} ${per(spec)}. ${sp.best.length} of ${sp.all.length} designs pass; none costs less. You find which.`
    : `${shown.r.passed} of 4 checks pass at ${usd(shown.r.v.bill)} ${per(spec)}.${at === 1 ? ` ${swaps(spec, first.p, shown.p)} parts changed after reading why the checks failed.` : ''}`;
  return (
    <figure className="card stack howstill" style={{ gap: 10, margin: 0 }}>
      <figcaption className="stack" style={{ gap: 6 }}>
        <span className="kicker">One launch, from first try to par</span>
        <div className="row" role="tablist" aria-label="Moments of the launch" style={{ gap: 6 }}>
          {labels.map((l, k) => (k === 1 && !better ? null : (
            <button key={l} type="button" role="tab" aria-selected={at === k} className="chip stilltab" onClick={() => setAt(k)}>{k + 1}. {l}</button>
          )))}
        </div>
        <strong style={{ fontSize: 18 }} aria-live="polite">{unit.title}: {line}</strong>
        <span className="small">Each check says why it failed; you change parts and launch again until you find the cheapest design that holds.</span>
      </figcaption>
      {at === 2
        ? <div className="panel panel-good"><b>Par found</b>The cheapest design that passes all four checks. Which parts it uses is yours to find in the game.</div>
        : <Diagram sim={spec.sim(shown.p, shown.r.v)} compact label={`${unit.title} launch, ${labels[at].toLowerCase()}: ${shown.r.passed} of 4 checks pass.`} />}
    </figure>
  );
}
