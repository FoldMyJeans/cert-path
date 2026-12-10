import { useEffect, useRef, useState } from 'react';
import type { Course } from '../engine/types';
import type { GameState } from '../engine/game';
import { MOCK_FULL, MOCK_PACE_MIN, mockPaper, mockResult, sectionName, sectionOfIdea as sectionOf, sectionWeight, type MockQuestion, type MockResult } from '../engine/mock';
import { guide } from '../content/coverage';
import { orderFor } from '../engine/launch';
import { Options, Speech, useKeys } from './Beats';
import { Diagram } from './Diagram';
import { Gloss } from './Gloss';
import { useMotion } from './motion';

const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const mins = (n: number) => `${n} ${n === 1 ? 'minute' : 'minutes'}`;
const RUN_KEY = 'tycho.v1.mock-run';

/**
 * The practice check, exam shaped: mixed sections in the guide's proportions, no answers until the end, free to go
 * back and change. Exam length cases are read from their words alone; a short case keeps its small diagram, which
 * holds its numbers. The clock shows pace and never stops anyone. It never moves the recall schedule.
 */
export function MockScreen({ s, course, onFinish, onLeave }: {
  s: GameState;
  course: Course;
  onFinish: (r: MockResult) => void;
  onLeave: () => void;
}) {
  const { announce } = useMotion();
  // A check in progress survives a reload of the tab: its cases, picks and clock sit in session storage.
  const [kept] = useState(() => restore(course));
  const [nudge, setNudge] = useState(false);
  const [paper, setPaper] = useState<MockQuestion[]>(() => kept?.paper ?? mockPaper(s, course, Date.now()));
  const [full] = useState<MockQuestion[]>(() => mockPaper(s, course, Date.now() + 1, MOCK_FULL));
  const [phase, setPhase] = useState<'intro' | 'asking' | 'done'>(kept ? 'asking' : 'intro');
  const finishRef = useRef<HTMLButtonElement>(null);
  const [askBlank, setAskBlank] = useState(false);
  const toBlankRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (askBlank) toBlankRef.current?.focus(); }, [askBlank]);
  const [i, setI] = useState(kept?.i ?? 0);
  useEffect(() => setAskBlank(false), [i]);
  const [picks, setPicks] = useState<(string | null)[]>(kept?.picks ?? []);
  const [t0, setT0] = useState(kept?.t0 ?? 0);
  const [now, setNow] = useState(() => (kept ? Date.now() : 0));
  const [result, setResult] = useState<MockResult | null>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const last = s.mocks?.[s.mocks.length - 1];
  const q = phase === 'asking' ? paper[i] : undefined;
  const setPick = (id: string) => setPicks(ps => ps.map((p, k) => (k === i ? id || null : p)));
  const keyPick = (id: string) => {
    setPick(id);
    announce(`${String.fromCharCode(65 + orderFor(q!.variant.id, q!.variant.options).findIndex(o => o.id === id))} picked`);
  };

  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, [phase, i]);
  useEffect(() => {
    if (phase !== 'asking') return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [phase]);
  useEffect(() => () => { try { sessionStorage.removeItem(RUN_KEY); } catch { /* nothing kept */ } }, []);
  useEffect(() => {
    try {
      if (phase === 'asking') sessionStorage.setItem(RUN_KEY, JSON.stringify({ ids: paper.map(m => m.variant.id), picks, i, t0 }));
      else sessionStorage.removeItem(RUN_KEY);
    } catch { /* storage blocked: the check still runs */ }
  }, [phase, paper, picks, i, t0]);
  useEffect(() => setNudge(false), [i, picks]);
  // Keyboard play: letters pick, Enter on a picked answer goes on (on the last question, to Finish), arrows move.
  useKeys(q ? {
    ...Object.fromEntries(orderFor(q.variant.id, q.variant.options).map((o, k) => [String.fromCharCode(97 + k), () => keyPick(o.id)])),
    enter: () => { if (picks[i] === null) { setNudge(true); announce('Pick an answer first. The arrow keys move between questions.'); return; } if (i < paper.length - 1) setI(i + 1); else finishRef.current?.focus(); },
    arrowright: () => { if (i < paper.length - 1) setI(i + 1); },
    arrowleft: () => { if (i > 0) setI(i - 1); },
  } : {}, !!q);

  const start = (p = paper) => {
    setPaper(p);
    setPicks(p.map(() => null));
    setI(0);
    setResult(null);
    setT0(Date.now());
    setNow(Date.now());
    setPhase('asking');
  };
  const finish = () => {
    const r = mockResult(paper, picks, Math.max(1, Math.round((Date.now() - t0) / 60000)), new Date());
    setResult(r);
    setPhase('done');
    announce(`${r.right} of ${r.total} right. Practice in a game, not an exam score.`);
    onFinish(r);
  };

  const pace = paper.length * MOCK_PACE_MIN;
  const kicker = <div className="small" style={{ fontWeight: 650 }}>Practice check</div>;
  const closeBtn = (
    <button type="button" className="iconbtn" aria-label="Leave the practice check" onClick={onLeave}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>
  );

  if (!paper.length || (phase === 'asking' && !q)) {
    return (
      <div className="wrap stack" style={{ gap: 20 }}>
        <div className="row" style={{ gap: 8 }}>{closeBtn}<h1 className="h2" ref={h1} tabIndex={-1}>Nothing to check yet</h1></div>
        <p className="lead">Play a few levels on the path first. The check draws only on what you have met.</p>
      </div>
    );
  }

  if (phase === 'intro') {
    return (
      <div className="wrap stack" style={{ gap: 20 }}>
        <div className="row" style={{ gap: 8, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          {closeBtn}
          <div>{kicker}<h1 className="h2" ref={h1} tabIndex={-1}>A check shaped like the exam</h1></div>
        </div>
        <div className="card stack" style={{ maxWidth: 680 }}>
          <p className="lead">{paper.length} questions from the ideas you have learned. They mix the exam sections you have reached, weighted as the exam weights them. Longer cases, the length of the exam's, come first.</p>
          <ul className="stack small" style={{ margin: 0, paddingLeft: 20, gap: 6 }}>
            <li>No answers until the end, as on the exam. You can go back and change any answer before you finish.</li>
            <li>The longer cases have no diagram. You read them from their words, as on the exam.</li>
            <li>The exam allows about {MOCK_PACE_MIN} minutes a question, so this one paces at {pace} minutes. The clock only shows your pace. It never stops you.</li>
            <li>It does not change when ideas come back in On call.</li>
            <li>This is practice in a game. It is not an exam score.</li>
          </ul>
          {last && <p className="small" style={{ margin: 0 }}>Last time: {last.right} of {last.total} right, in {mins(last.minutes)}.</p>}
          <div className="row">
            <button type="button" className="btn btn-primary" style={{ flex: '1 1 240px' }} onClick={() => start()}>Start the check, {paper.length} questions</button>
            {full.length > paper.length && <button type="button" className="btn btn-quiet" style={{ flex: '1 1 240px' }} onClick={() => start(full)}>Exam pace: {full.length} questions, {full.length * MOCK_PACE_MIN} minutes</button>}
          </div>
          {full.length > paper.length && full.length < MOCK_FULL && <p className="small" style={{ margin: 0 }}>The full length check grows to {MOCK_FULL} questions, the size of the exam, as you learn more ideas.</p>}
        </div>
      </div>
    );
  }

  if (phase === 'done' && result) {
    const misses = paper.map((m, k) => ({ m, pick: picks[k] })).filter(x => x.pick !== x.m.variant.correct);
    return (
      <div className="wrap stack" style={{ gap: 20 }}>
        <div className="row" style={{ gap: 8, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          {closeBtn}
          <div>{kicker}<h1 className="h2" ref={h1} tabIndex={-1}>{result.right} of {result.total} right</h1></div>
        </div>
        <div className="card stack" style={{ maxWidth: 760 }}>
          <p className="lead" style={{ margin: 0 }}>{mins(result.minutes)}, against the exam's pace of {pace} minutes. {result.minutes <= pace ? 'Inside the pace.' : 'Over the pace. On the exam, move on from a question you are stuck on and come back to it.'}</p>
          <h2 className="h2" style={{ fontSize: 18 }}>By exam section</h2>
          <ul className="stack" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 10 }}>
            {guide.map((g, k) => {
              const r = result.bySection[k + 1];
              return (
                <li key={g.section} className="mock-section">
                  <span><strong>{sectionName(k + 1)}</strong> <span className="small">· about {sectionWeight(k + 1)}% of the exam</span></span>
                  {r ? (
                    <span className="mock-score">
                      <span className="mock-bar" aria-hidden="true"><i style={{ width: `${(100 * r[0]) / r[1]}%` }} /></span>
                      {r[0]} of {r[1]}
                    </span>
                  ) : <span className="small">Not in this check. No idea learned there yet.</span>}
                </li>
              );
            })}
          </ul>
          <p className="small" style={{ margin: 0 }}>Practice in a game, not an exam score. {result.total} questions is a small sample, and they come from what you learned here. The real exam is 50 to 60 questions in two hours, in its own words. Play next in a section where you got under half.</p>
        </div>
        {misses.length > 0 && (
          <section className="stack" style={{ gap: 12 }} aria-labelledby="mock-misses">
            <h2 className="h2" id="mock-misses" style={{ fontSize: 18 }}>The ones to look at again</h2>
            <ol className="mock-misses">
              {misses.map(({ m, pick }) => {
                const chosen = m.variant.options.find(o => o.id === pick);
                const right = m.variant.options.find(o => o.id === m.variant.correct)!;
                return (
                  <li key={m.variant.id} className="card stack" style={{ gap: 6 }}>
                    <span className="small">{sectionName(m.section)} · from {m.level.title}</span>
                    <span><Gloss text={m.variant.report} /> <strong><Gloss text={m.variant.ask} /></strong></span>
                    <span><strong>You picked:</strong> {chosen ? <>{chosen.label}. <Gloss text={chosen.consequence} /></> : 'nothing.'}</span>
                    <span><strong>The fix:</strong> {right.label}. <Gloss text={m.variant.why} /></span>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={onLeave}>Back to your record</button>
          <button type="button" className="btn btn-quiet" onClick={() => start(mockPaper(s, course, Date.now()))}>Take another check</button>
        </div>
      </div>
    );
  }

  const v = q!.variant;
  const lastQ = i === paper.length - 1;
  const firstOpen = picks.findIndex(p => p === null);
  const blank = picks.filter(p => p === null).length;
  const elapsed = now - t0;
  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row" style={{ gap: 8, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          {closeBtn}
          <div>{kicker}<h1 className="h2" ref={h1} tabIndex={-1}>Question {i + 1} of {paper.length}</h1></div>
        </div>
        <span className="mock-clock small">
          <span className="sr">{mins(Math.floor(elapsed / 60000))} taken, of a {pace} minute pace.</span>
          <span aria-hidden="true"><b>{mmss(elapsed)}</b> of {pace}:00</span>
        </span>
      </div>
      <nav className="mock-nav" aria-label="Questions">
        {paper.map((p, k) => (
          <button key={p.variant.id} type="button" className="mock-dot" aria-current={k === i ? 'step' : undefined} data-done={picks[k] !== null || undefined}
            aria-label={`Question ${k + 1}${picks[k] !== null ? ', answered' : ''}`} onClick={() => setI(k)}>{k + 1}</button>
        ))}
      </nav>
      {/* As on the exam screen: the case on the left, the question and answers beside it on a wide screen. */}
      <div className="mock-q">
        <div className="card stack mock-case">
          <Speech who={v.from} text={v.report} />
          {!v.exam && <Diagram sim={v.before} label={`Tycho on Google Cloud. ${v.before.log ?? ''}`} version={`mock-${v.id}`} />}
        </div>
        <div className="card stack mock-ans">
          <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)' }}><Gloss text={v.ask} /></p>
          <Options qkey={v.id} options={v.options} pick={picks[i]} committed={false} correct="" shownWrongAnswer={false} setPick={setPick} />
          <div className="row">
            <button type="button" className="btn btn-quiet" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
            {lastQ
              ? <button type="button" className={askBlank ? 'btn btn-quiet' : 'btn btn-primary'} ref={finishRef} onClick={() => (blank > 0 && !askBlank ? setAskBlank(true) : finish())}>{askBlank && blank > 0 ? `Finish with ${blank} blank` : 'Finish and see answers'}</button>
              : <button type="button" className={picks[i] === null ? 'btn btn-quiet' : 'btn btn-primary'} onClick={() => setI(i + 1)}>{picks[i] === null ? 'Skip for now' : 'Next'}</button>}
          </div>
          {nudge && <p className="small" role="status" style={{ margin: 0, fontWeight: 650 }}>{lastQ ? 'Pick an answer first, or press Finish.' : 'Pick an answer first, or press Skip for now.'}</p>}
          <p className="small" style={{ margin: 0 }}>The arrow keys move between questions. On the last question, Enter moves to Finish.</p>
          {lastQ && blank > 0 && (askBlank
            ? <div className="panel panel-warn" role="status"><b>{blank} {blank === 1 ? 'question is' : 'questions are'} blank</b>A blank counts as wrong, as on the exam.
                <div className="row" style={{ marginTop: 8 }}><button type="button" className="btn btn-primary" ref={toBlankRef} onClick={() => { setAskBlank(false); setI(firstOpen); }}>Go to question {firstOpen + 1}</button></div></div>
            : <p className="small" style={{ margin: 0 }}>{blank} blank. A blank counts as wrong, as on the exam.</p>)}
        </div>
      </div>
    </div>
  );
}

/** The check in progress before a reload, if its cases all still exist. */
function restore(course: Course): { paper: MockQuestion[]; picks: (string | null)[]; i: number; t0: number } | null {
  try {
    const r = JSON.parse(sessionStorage.getItem(RUN_KEY) ?? 'null') as { ids: string[]; picks: (string | null)[]; i: number; t0: number } | null;
    if (!r || !Array.isArray(r.ids) || !r.ids.length) return null;
    const all = new Map(course.units.flatMap(u => u.levels.flatMap(l => l.idea.incidents.map(v => [v.id, { level: l, variant: v }] as const))));
    const found = r.ids.map(id => all.get(id));
    if (found.some(m => !m) || r.picks.length !== found.length) return null;
    const paper = found.map(m => ({ ...m!, section: sectionOf(m!.level.idea.id) }));
    return { paper, picks: r.picks, i: Math.min(Math.max(0, r.i), paper.length - 1), t0: r.t0 };
  } catch {
    return null;
  }
}
