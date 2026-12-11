import { NewTerms } from './Look';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Course } from '../engine/types';
import { answerKey } from '../engine/types';
import type { GameState } from '../engine/game';
import { DRILL_SIZE, drillCases, drillPaper, MOCK_FULL, MOCK_PACE_MIN, mockPaper, mockResult, reviewItem, UNIT_CHECK, type MockQuestion, type MockResult } from '../engine/mock';
import { SECTIONS } from '../engine/record';
import { orderFor } from '../engine/launch';
import { Options, Speech, useKeys } from './Beats';
import { Artefacts } from './Artefacts';
import { Gloss } from './Gloss';
import { useMotion } from './motion';
import { AskCoach } from './AskCoach';

const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
/** The review shows no tables or curves, so a sentence that points at them ("its curves are shown here") is left out. */
// The review shows no artefacts, so a sentence that points at them ("the log is shown here", "the rule below") goes;
// "drops below 0.82" stays.
const pointsBelow = /\b(?:are|is|sit|sits|shown|listed|quoted|follow|follows|rule|note|table|log|chart|curves?|results|statement|query|output|columns|config|card|trace|sample|numbers|plan|message|data|run|runs|files?)\s+below\b|\bbelow\s+(?:are|is)\b|\bbelow[.:]?$|\b(?:shown|quoted) here\b/i;
// When the case's tables are folded under the text, "shown here" points at the fold instead.
const toNotes = (text: string) => text.replace(/\b(?:is|are) (?:shown|quoted) here\b/g, m => `${m.split(' ')[0]} in the case notes`).replace(/\b(?:shown|quoted) here\b/g, 'in the case notes');
const withoutBelow = (text: string) => text.split(/(?<=[.!?])\s+/).filter(x => !pointsBelow.test(x.trim())).join(' ');
const mins = (n: number) => `${n} ${n === 1 ? 'minute' : 'minutes'}`;

/**
 * The practice check, exam shaped: mixed sections in the guide's proportions, no system diagram, no answers until
 * the end, free to go back and change. The clock shows pace and never stops anyone. It never moves the recall schedule.
 */
export function MockScreen({ s, course, unit, drill, onFinish, onLeave, onDirty, onSection }: {
  s: GameState;
  course: Course;
  /** A section check: 5 questions from this unit only. Missing for the full practice check. */
  unit?: string;
  onFinish: (r: MockResult) => void;
  onLeave: () => void;
  /** Says whether leaving now would lose answers. */
  onDirty?: (d: 'mock' | null) => void;
  /** "Practise this decision": this done level's exam cases, two at a time, not saved as a check. */
  drill?: string;
  /** Open this unit's section check, offered when a drill has too few cases. */
  onSection?: () => void;
}) {
  const { announce } = useMotion();
  // A check in progress survives a reload of the tab: its cases, picks and clock sit in session storage.
  const [kept] = useState(() => (drill ? null : restore(course, unit)));
  const cases = useMemo(() => (drill ? drillCases(course, drill) : []), [course, drill]);
  const [round, setRound] = useState(0);
  const draw = (seed: number) => (drill ? drillPaper(cases, seed) : unit ? mockPaper(s, course, seed, UNIT_CHECK, unit) : mockPaper(s, course, seed));
  const [nudge, setNudge] = useState(false);
  const [paper, setPaper] = useState<MockQuestion[]>(() => kept?.paper ?? draw(drill ? 0 : Date.now()));
  // The full length paper: as many as the learned ideas can fill, up to the exam's size. None on a section check.
  const [full] = useState<MockQuestion[]>(() => (unit || drill ? [] : mockPaper(s, course, Date.now() + 1, MOCK_FULL)));
  const [phase, setPhase] = useState<'intro' | 'asking' | 'done'>(kept ? 'asking' : 'intro');
  const finishRef = useRef<HTMLButtonElement>(null);
  // With blanks left, the first Finish asks first and offers the first blank; a second press finishes.
  const [askBlank, setAskBlank] = useState(false);
  const toBlankRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (askBlank) toBlankRef.current?.focus(); }, [askBlank]);
  const [i, setI] = useState(kept?.i ?? 0);
  useEffect(() => setAskBlank(false), [i]);
  const [picks, setPicks] = useState<(string | null)[]>(kept?.picks ?? []);
  useEffect(() => { onDirty?.(phase === 'asking' && picks.some(p => p !== null) ? 'mock' : null); }, [phase, picks, onDirty]);
  useEffect(() => () => onDirty?.(null), [onDirty]);
  const [t0, setT0] = useState(kept?.t0 ?? 0);
  const [now, setNow] = useState(() => (kept ? Date.now() : 0));
  const [result, setResult] = useState<MockResult | null>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const last = drill ? undefined : [...(s.mocks ?? [])].reverse().find(m => m.unit === unit);
  const sectionName = unit ? SECTIONS[unit]?.name : undefined;
  // Every question, in order, with the pick, the answer and the trap: kept as it was answered.
  const [reviewed, setReviewed] = useState<{ m: MockQuestion; pick: string | null }[]>([]);
  const q = phase === 'asking' ? paper[i] : undefined;
  const setPick = (id: string) => setPicks(ps => ps.map((p, k) => (k === i ? id || null : p)));
  // A pick two case: a letter toggles that option, and at most two stay picked.
  // A letter key picks silently, so say it in the polite live region.
  const keyPick = (id: string) => {
    const letter = String.fromCharCode(65 + orderFor(q!.variant.id, q!.variant.options).findIndex(o => o.id === id));
    if (!q?.variant.also) { setPick(id); announce(`${letter} picked`); return; }
    const cur = picks[i]?.split('+') ?? [];
    const had = cur.includes(id);
    if (!had && cur.length >= 2) { announce('2 are picked already. Press a picked letter to unpick it first.'); return; }
    const next = had ? cur.filter(x => x !== id) : [...cur, id];
    setPick(answerKey(next));
    announce(`${letter} ${had ? 'dropped' : 'picked'}. ${next.length} of 2 picked.`);
  };

  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, [phase, i]);
  useEffect(() => {
    if (phase !== 'asking') return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [phase]);
  // The saved run goes only when the check is really left (the screen unmounts), never while the leave dialog is open.
  useEffect(() => () => { try { sessionStorage.removeItem(RUN_KEY); } catch { /* nothing kept */ } }, []);
  useEffect(() => {
    if (drill) return;
    try {
      if (phase === 'asking') sessionStorage.setItem(RUN_KEY, JSON.stringify({ ids: paper.map(m => m.variant.id), picks, i, t0, unit: unit ?? null }));
      else sessionStorage.removeItem(RUN_KEY);
    } catch { /* storage blocked: the check still runs */ }
  }, [phase, paper, picks, i, t0]);
  useEffect(() => setNudge(false), [i, picks]);
  // Keyboard play: the letters pick the option with that letter, as in an incident.
  // Enter on a picked answer, or the right arrow, moves on; the left arrow goes back. No tabbing past the question list.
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
    const r = mockResult(paper, picks, Math.max(1, Math.round((Date.now() - t0) / 60000)), new Date(), unit);
    setResult(r);
    setReviewed(paper.map((m, k) => ({ m, pick: picks[k] ?? null })));
    setPhase('done');
    announce(`${r.right} of ${r.total} right. Practice in a game, not an exam score.`);
    // A drill is a replay of one idea the player chose: it is not a check, so it never feeds the record or readiness.
    if (!drill) onFinish(r);
  };

  const pace = paper.length * MOCK_PACE_MIN;
const drillLevel = drill ? cases[0]?.level ?? course.units.flatMap(u => u.levels).find(l => l.id === drill) : undefined;
  const drillUnit = drill ? course.units.find(u => u.levels.some(l => l.id === drill)) : undefined;
  const kicker = <div className="small" style={{ fontWeight: 650 }}>{drill ? `Practise this decision · ${drillLevel?.title ?? ''}` : unit ? `Section check · ${sectionName}` : `Practice check · ${course.title}`}</div>;
  const closeBtn = (
    <button type="button" className="iconbtn" aria-label={unit ? 'Leave the section check' : 'Leave the practice check'} onClick={onLeave}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>
  );

  if (drill && !paper.length) {
    return (
      <div className="wrap stack" style={{ gap: 20 }}>
        <div className="row" style={{ gap: 8, flexWrap: 'nowrap', alignItems: 'flex-start' }}>{closeBtn}<div>{kicker}<h1 className="h2" ref={h1} tabIndex={-1}>Too few cases to replay</h1></div></div>
        <div className="card stack" style={{ maxWidth: 680 }}>
          <p className="lead" style={{ margin: 0 }}>This idea has {cases.length === 0 ? 'no exam style case' : '1 exam style case'} yet. A replay needs {DRILL_SIZE}, so it would only repeat itself.</p>
          {drillUnit && SECTIONS[drillUnit.id] && <p style={{ margin: 0 }}>The section check on {SECTIONS[drillUnit.id].name} asks {UNIT_CHECK} exam style cases from this unit, this idea among them.</p>}
          <div className="row">
            {onSection && <button type="button" className="btn btn-primary" onClick={onSection}>Take the section check</button>}
            <button type="button" className={onSection ? 'btn btn-quiet' : 'btn btn-primary'} onClick={onLeave}>Back to the level</button>
          </div>
        </div>
      </div>
    );
  }

  if (!paper.length || (phase === 'asking' && !q)) {
    return (
      <div className="wrap stack" style={{ gap: 20 }}>
        <div className="row" style={{ gap: 8 }}>{closeBtn}<h1 className="h2" ref={h1} tabIndex={-1}>Nothing to check yet</h1></div>
        <p className="lead">Learn a few ideas on the path first. The check draws only on what you have met.</p>
      </div>
    );
  }

  if (phase === 'intro') {
    return (
      <div className="wrap stack" style={{ gap: 20 }}>
        <div className="row" style={{ gap: 8, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          {closeBtn}
          <div>{kicker}<h1 className="h2" ref={h1} tabIndex={-1}>{drill ? `${paper.length} exam style cases, no story` : unit ? `${paper.length} questions on ${sectionName}` : 'A check shaped like the exam'}</h1></div>
        </div>
        <div className="card stack" style={{ maxWidth: 680 }}>
          <p className="lead">{drill
            ? `The decision from ${drillLevel?.title ?? 'this level'}, asked as the exam asks it: ${paper.length} of its ${cases.length} exam style cases, with new numbers and no story. Nothing here is saved to your record.`
            : unit
            ? `${paper.length} exam style questions on this unit's exam section only. It is optional: the next unit is open either way.`
            : `${paper.length} questions from the ideas you have learned. They mix the sections you have reached, weighted as the exam weights them.`}</p>
          <ul className="stack small" style={{ margin: 0, paddingLeft: 20, gap: 6 }}>
            <li>No answers until the end, as on the exam. You can go back and change any answer before you finish. Then every question is reviewed, with its trap explained.</li>
            <li>No system diagram. You read each case from its words, and from a table or chart where the case has one.</li>
            {!drill && <li>Only what you have reached. A case that leans on an idea from a level you have not played yet is left out until you play it.</li>}
            <li>The exam allows about {MOCK_PACE_MIN} minutes a question, so this one paces at {pace} minutes. The clock only shows your pace. It never stops you.</li>
            <li>Some cases ask for 2 answers, as some exam questions do. Both must be right to count.</li>
            <li>This is practice in a game. It is not an exam score.</li>
          </ul>
          {last && <p className="small" style={{ margin: 0 }}>Last time: {last.right} of {last.total} right, in {mins(last.minutes)}.</p>}
          <div className="row">
            <button type="button" className="btn btn-primary" style={{ flex: '1 1 240px' }} onClick={() => start()}>Start the check, {paper.length} questions</button>
            {unit && <button type="button" className="btn btn-quiet" style={{ flex: '1 1 240px' }} onClick={onLeave}>Skip it for now</button>}
            {full.length > paper.length && <button type="button" className="btn btn-quiet" style={{ flex: '1 1 240px' }} onClick={() => start(full)}>Exam pace: {full.length} questions, {full.length * MOCK_PACE_MIN} minutes</button>}
          </div>
          {full.length > paper.length && full.length < MOCK_FULL && <p className="small" style={{ margin: 0 }}>The full length check grows to {MOCK_FULL} questions, the size of the exam, as you learn more ideas.</p>}
        </div>
      </div>
    );
  }

  if (phase === 'done' && result) {
    const items = reviewed.map(x => ({ ...x, r: reviewItem(x.m, x.pick) }));
    const missed = items.filter(x => !x.r.right).length;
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
            {course.units.filter(u => SECTIONS[u.id] && (!unit || u.id === unit) && (!drillUnit || u.id === drillUnit.id)).map(u => {
              const r = result.bySection[u.id];
              return (
                <li key={u.id} className="mock-section">
                  <span><strong>{SECTIONS[u.id].name}</strong> <span className="small">· about {SECTIONS[u.id].weight}% of the exam</span></span>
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
          <p className="small" style={{ margin: 0 }}>Practice in a game, not an exam score. {result.total} questions is a small sample, and they come from what you learned here. The real exam is 50 to 60 questions in 2 hours, in its own words. Play next in a section where you got under half.</p>
        </div>
        {items.length > 0 && (
          <section className="stack" style={{ gap: 12 }} aria-labelledby="mock-review">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div>
                <h2 className="h2" id="mock-review" style={{ fontSize: 18 }}>Every question, reviewed</h2>
                <p className="small" style={{ margin: 0 }}>{missed ? `${missed} to look at again, marked Missed.` : 'All right. The traps are still worth a read: the exam uses them.'}</p>
              </div>
              <AskCoach context={{ screen: true }} />
            </div>
            <ol className="mock-misses">
              {items.map(({ m, r }, k) => {
                return (
                  <li key={m.variant.id} className="card stack" style={{ gap: 6 }} data-right={r.right || undefined}>
                    <span className="small"><strong style={{ color: r.right ? 'var(--green-text)' : 'var(--red-text)' }}>{r.right ? 'Right' : 'Missed'}</strong> · Question {k + 1} · {r.section}{m.variant.exam ? "" : ` · ${m.level.title}`}</span>
                    <span><Gloss text={m.variant.before.art?.length ? toNotes(m.variant.report) : withoutBelow(m.variant.report)} /> <strong><Gloss text={m.variant.ask} /></strong></span>
                    {/* The fix often turns on a number in the case's tables, so they stay one tap away. */}
                    {m.variant.before.art?.length ? (
                      <details className="mock-case">
                        <summary className="small" style={{ fontWeight: 700 }}>Show the case's tables and notes</summary>
                        <Artefacts art={m.variant.before.art} version={`review-${m.variant.id}`} />
                      </details>
                    ) : null}
                    <span><strong>You picked:</strong> {r.picked.length ? r.picked.join(' and ') : 'nothing'}.</span>
                    <span><strong>Right answer:</strong> {r.answer.join(' and ')}. <Gloss text={r.why} /></span>
                    <span><strong>The trap:</strong> <Gloss text={r.trap} /></span>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={onLeave}>{unit || drill ? 'Back to the path' : 'Back to your record'}</button>
          {drill
            ? <button type="button" className="btn btn-quiet" onClick={() => { const r = round + 1; setRound(r); start(draw(r)); }}>{cases.length > DRILL_SIZE ? `Next ${DRILL_SIZE} cases` : 'Ask them again'}</button>
            : <button type="button" className="btn btn-quiet" onClick={() => start(draw(Date.now()))}>Take another check</button>}
        </div>
      </div>
    );
  }

  const v = q!.variant;
  const lastQ = i === paper.length - 1;
  // A pick two case with only one pick is as unfinished as a blank: it scores wrong.
  const unfinished = (k: number) => picks[k] === null || picks[k] === undefined || (!!paper[k]?.variant.also && (picks[k] ?? '').split('+').length < 2);
  const firstOpen = paper.findIndex((_, k) => unfinished(k));
  const blank = paper.filter((_, k) => unfinished(k)).length;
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
        {v.teach?.length ? <NewTerms looks={v.teach} /> : null}
        <Speech who={v.from} text={v.report} incident />
        {/* The exam's own wording stays first here, since this is exam practice; the plain telling waits behind a click instead of repeating it. */}
        {v.plain && <details className="whynot"><summary>Explain this case</summary><p><Gloss text={v.plain} /></p></details>}
        {(v.before.art?.length || v.before.log) ? (
          <figure className="stack" style={{ margin: 0, gap: 8 }}>
            {v.before.art?.length ? <Artefacts art={v.before.art} version={v.id} /> : null}
            {v.before.log && <figcaption className="mono small">{v.before.log}</figcaption>}
          </figure>
        ) : null}
      </div>
      <div className="card stack mock-ans">
        <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)' }}><Gloss text={v.ask} /></p>
        {v.also && <span className="chip" role="status" style={{ alignSelf: 'flex-start' }}>Pick 2. {picks[i]?.split('+').length ?? 0} of 2 picked{picks[i]?.split('+').length === 2 ? '. Unpick one to change' : ''}</span>}
        <Options qkey={v.id} options={v.options} pick={picks[i]} committed={false} correct="" shownWrongAnswer={false} setPick={setPick} two={!!v.also} />
        <div className="row">
          <button type="button" className="btn btn-quiet" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
          {lastQ
            ? <button type="button" className={askBlank ? 'btn btn-quiet' : 'btn btn-primary'} ref={finishRef} onClick={() => (blank > 0 && !askBlank ? setAskBlank(true) : finish())}>{askBlank && blank > 0 ? `Finish with ${blank} not finished` : 'Finish and see answers'}</button>
            : <button type="button" className={picks[i] === null ? 'btn btn-quiet' : 'btn btn-primary'} onClick={() => setI(i + 1)}>{picks[i] === null ? 'Skip for now' : 'Next'}</button>}
        </div>
        {nudge && <p className="small" style={{ margin: 0, fontWeight: 650 }}>{lastQ ? 'Pick an answer first, or press Finish.' : 'Pick an answer first, or press Skip for now.'}</p>}
        <p className="small" style={{ margin: 0 }}>Keys A to {String.fromCharCode(64 + v.options.length)} pick an answer. Enter on a picked answer goes on, and on the last question it moves to Finish; the arrow keys move between questions.</p>
        {lastQ && blank > 0 && (askBlank
          ? <div className="panel panel-warn" role="status"><b>{blank} {blank === 1 ? 'question is' : 'questions are'} not finished</b>A blank, or a pick 2 case with 1 pick, counts as wrong, as on the exam.
              <div className="row" style={{ marginTop: 8 }}><button type="button" className="btn btn-primary" ref={toBlankRef} onClick={() => { setAskBlank(false); setI(firstOpen); }}>Go to question {firstOpen + 1}</button></div></div>
          : <p className="small" style={{ margin: 0 }}>{blank} not finished. A blank, or a pick 2 case with 1 pick, counts as wrong, as on the exam. Pick one from the numbers above first if you can.</p>)}
      </div>
      </div>
    </div>
  );
}

const RUN_KEY = 'tycho.pmle.mock-run';

/** The check in progress before a reload, if its cases all still exist. */
function restore(course: Course, unit?: string): { paper: MockQuestion[]; picks: (string | null)[]; i: number; t0: number } | null {
  try {
    const r = JSON.parse(sessionStorage.getItem(RUN_KEY) ?? 'null') as { ids: string[]; picks: (string | null)[]; i: number; t0: number; unit?: string | null } | null;
    if (!r || !Array.isArray(r.ids) || !r.ids.length) return null;
    // A section check resumes only as that section's check, and a full check only as a full one.
    if ((r.unit ?? undefined) !== unit) return null;
    const all = new Map(course.units.flatMap(u => u.levels.flatMap(l => l.idea.incidents.map(v => [v.id, { unitId: u.id, level: l, variant: v }] as const))));
    const paper = r.ids.map(id => all.get(id));
    if (paper.some(m => !m) || r.picks.length !== paper.length) return null;
    return { paper: paper as MockQuestion[], picks: r.picks, i: Math.min(Math.max(0, r.i), paper.length - 1), t0: r.t0 };
  } catch {
    return null;
  }
}
