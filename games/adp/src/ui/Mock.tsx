import { useEffect, useRef, useState } from 'react';
import type { Course } from '../engine/types';
import type { GameState } from '../engine/game';
import { MOCK_FULL, MOCK_PACE_MIN, mockPaper, mockResult, type MockQuestion, type MockResult } from '../engine/mock';
import { SECTIONS } from '../engine/record';
import { Options, Speech } from './Beats';
import { Artefacts } from './Artefacts';
import type { IncidentVariant } from '../engine/types';
import { Gloss } from './Gloss';
import { useMotion } from './motion';

/** A case's table, query or tile, without its system diagram: the exam shows exhibits, not our diagrams. */
function Exhibit({ v }: { v: IncidentVariant }) {
  if (!v.before.art?.length && !v.before.log) return null;
  return (
    <figure className="stack" style={{ margin: 0, gap: 8 }}>
      {v.before.art?.length ? <Artefacts art={v.before.art} /> : null}
      {v.before.log && <figcaption className="mono small">{v.before.log}</figcaption>}
    </figure>
  );
}

const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * The practice check, exam shaped: mixed sections in the guide's proportions, text only, no answers until
 * the end, free to go back and change. The clock shows pace and never stops anyone.
 */
export function MockScreen({ s, course, onFinish, onLeave }: {
  s: GameState;
  course: Course;
  onFinish: (r: MockResult) => void;
  onLeave: () => void;
}) {
  const { announce } = useMotion();
  const [paper, setPaper] = useState<MockQuestion[]>(() => mockPaper(s, course, Date.now()));
  // The full length paper: as many as the learned ideas can fill, up to the exam's size.
  const [full] = useState<MockQuestion[]>(() => mockPaper(s, course, Date.now() + 1, MOCK_FULL));
  const [phase, setPhase] = useState<'intro' | 'asking' | 'done'>('intro');
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<(string | null)[]>([]);
  const [t0, setT0] = useState(0);
  const [now, setNow] = useState(0);
  const [result, setResult] = useState<MockResult | null>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const last = s.mocks?.[s.mocks.length - 1];

  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, [phase, i]);
  useEffect(() => {
    if (phase !== 'asking') return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [phase]);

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
    announce(`${r.right} of ${r.total} right.`);
    onFinish(r);
  };

  const pace = paper.length * MOCK_PACE_MIN;
  const closeBtn = (
    <button type="button" className="iconbtn" aria-label="Leave the practice check" onClick={onLeave}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>
  );

  if (!paper.length || (phase === 'asking' && !paper[i])) {
    return (
      <div className="wrap stack" style={{ gap: 20 }}>
        <div className="row" style={{ gap: 8 }}>{closeBtn}<h1 className="h2" ref={h1} tabIndex={-1}>Nothing to check yet</h1></div>
        <p className="lead">Learn a few ideas on the path first: the check draws only on what you have met.</p>
      </div>
    );
  }

  if (phase === 'intro') {
    return (
      <div className="wrap stack" style={{ gap: 20 }}>
        <div className="row" style={{ gap: 8 }}>
          {closeBtn}
          <div>
            <div className="small" style={{ fontWeight: 650 }}>Practice check · Associate Data Practitioner</div>
            <h1 className="h2" ref={h1} tabIndex={-1}>A check shaped like the exam</h1>
          </div>
        </div>
        <div className="card stack" style={{ maxWidth: 680 }}>
          <p className="lead">{paper.length} questions from the ideas you have learned, mixed across the sections you have reached and weighted as the exam weights them.</p>
          <ul className="stack small" style={{ margin: 0, paddingLeft: 20, gap: 6 }}>
            <li>No answers until the end, as on the exam. You can go back and change any answer before you finish.</li>
            <li>No system diagram. You read each case from its words, and from a table or tile where the case has one.</li>
            <li>The exam allows about {MOCK_PACE_MIN} minutes a question, so this one paces at {pace} minutes. The clock only shows your pace; it never stops you.</li>
            <li>It does not change when ideas come back in On call.</li>
          </ul>
          {last && <p className="small" style={{ margin: 0 }}>Last time: {last.right} of {last.total} right, in {last.minutes} {last.minutes === 1 ? 'minute' : 'minutes'}.</p>}
          <div className="row">
            <button type="button" className="btn btn-primary" style={{ flex: '1 1 240px' }} onClick={() => start()}>Start the check, {paper.length} questions</button>
            {full.length > paper.length && <button type="button" className="btn btn-quiet" style={{ flex: '1 1 240px' }} onClick={() => start(full)}>Exam pace: {full.length} questions, {full.length * MOCK_PACE_MIN} minutes</button>}
          </div>
          {full.length > paper.length && full.length < MOCK_FULL && <p className="small" style={{ margin: 0 }}>The long check grows to {MOCK_FULL} questions, the size of the exam, as you learn more ideas.</p>}
        </div>
      </div>
    );
  }

  if (phase === 'done' && result) {
    const misses = paper.map((q, k) => ({ q, pick: picks[k] })).filter(m => m.pick !== m.q.variant.correct);
    return (
      <div className="wrap stack" style={{ gap: 20 }}>
        <div className="row" style={{ gap: 8 }}>
          {closeBtn}
          <div>
            <div className="small" style={{ fontWeight: 650 }}>Practice check · Associate Data Practitioner</div>
            <h1 className="h2" ref={h1} tabIndex={-1}>{result.right} of {result.total} right</h1>
          </div>
        </div>
        <div className="card stack" style={{ maxWidth: 760 }}>
          <p className="lead" style={{ margin: 0 }}>{result.minutes} {result.minutes === 1 ? 'minute' : 'minutes'}, against the exam's pace of {pace} minutes. {result.minutes <= pace ? 'Inside the pace.' : 'Over the pace: on the exam, move on from a question you are stuck on and come back.'}</p>
          <h2 className="h2" style={{ fontSize: 18 }}>By exam section</h2>
          <ul className="stack" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 10 }}>
            {course.units.filter(u => SECTIONS[u.id]).map(u => {
              const r = result.bySection[u.id];
              return (
                <li key={u.id} className="mock-section">
                  <span><strong>{SECTIONS[u.id].name}</strong> <span className="small">· {SECTIONS[u.id].weight}% of the exam</span></span>
                  {r ? (
                    <span className="mock-score">
                      <span className="mock-bar" aria-hidden="true"><i style={{ width: `${(100 * r[0]) / r[1]}%` }} /></span>
                      {r[0]} of {r[1]}
                    </span>
                  ) : <span className="small">Not in this check: no idea learned there yet.</span>}
                </li>
              );
            })}
          </ul>
          <p className="small" style={{ margin: 0 }}>{result.total < 30 ? 'A dozen questions is a small sample, and these' : 'These'} come from what you learned here. The real exam is 50 to 60 questions in its own words. Treat a section under half as the one to play next.</p>
        </div>
        {misses.length > 0 && (
          <div className="card stack" style={{ maxWidth: 760 }}>
            <h2 className="h2" style={{ fontSize: 18 }}>The ones to look at again</h2>
            <ol className="stack" style={{ margin: 0, paddingLeft: 20, gap: 16 }}>
              {misses.map(({ q, pick }) => {
                const chosen = q.variant.options.find(o => o.id === pick);
                const right = q.variant.options.find(o => o.id === q.variant.correct)!;
                return (
                  <li key={q.variant.id} className="stack" style={{ gap: 6 }}>
                    <span className="small">{SECTIONS[q.unitId].name} · {q.level.title}</span>
                    <span><Gloss text={q.variant.report} /> <strong><Gloss text={q.variant.ask} /></strong></span>
                    <Exhibit v={q.variant} />
                    <span><strong>You picked:</strong> {chosen ? <>{chosen.label}. <Gloss text={chosen.consequence} /></> : 'nothing.'}</span>
                    <span><strong>The fix:</strong> {right.label}. <Gloss text={q.variant.why} /></span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={onLeave}>Back to your record</button>
          <button type="button" className="btn btn-quiet" onClick={() => start(mockPaper(s, course, Date.now()))}>Take another check</button>
        </div>
      </div>
    );
  }

  const q = paper[i];
  const lastQ = i === paper.length - 1;
  const blank = picks.filter(p => p === null).length;
  const elapsed = now - t0;
  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row" style={{ gap: 8 }}>
          {closeBtn}
          <div>
            <div className="small" style={{ fontWeight: 650 }}>Practice check · Associate Data Practitioner</div>
            <h1 className="h2" ref={h1} tabIndex={-1}>Question {i + 1} of {paper.length}</h1>
          </div>
        </div>
        <span className="mock-clock small">
          <span className="sr">{Math.floor(elapsed / 60000)} minutes taken, of a {pace} minute pace.</span>
          <span aria-hidden="true"><b>{mmss(elapsed)}</b> of {pace}:00</span>
        </span>
      </div>
      <nav className="mock-nav" aria-label="Questions">
        {paper.map((p, k) => (
          <button key={p.variant.id} type="button" className="mock-dot" aria-current={k === i ? 'step' : undefined} data-done={picks[k] !== null || undefined}
            aria-label={`Question ${k + 1}${picks[k] !== null ? ', answered' : ''}`} onClick={() => setI(k)}>{k + 1}</button>
        ))}
      </nav>
      <div className="card stack" style={{ maxWidth: 760 }}>
        <Speech who={q.variant.from} text={q.variant.report} />
        <Exhibit v={q.variant} />
        <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)' }}><Gloss text={q.variant.ask} /></p>
        <Options qkey={q.variant.id} options={q.variant.options} pick={picks[i]} committed={false} correct="" shownWrongAnswer={false}
          setPick={id => setPicks(ps => ps.map((p, k) => (k === i ? id : p)))} />
        <div className="row">
          <button type="button" className="btn btn-quiet" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
          {lastQ
            ? <button type="button" className="btn btn-primary" onClick={finish}>Finish and see answers</button>
            : <button type="button" className="btn btn-primary" onClick={() => setI(i + 1)}>{picks[i] === null ? 'Skip for now' : 'Next'}</button>}
        </div>
        {lastQ && blank > 0 && <p className="small" style={{ margin: 0 }}>{blank} left blank. A blank counts as wrong, as on the exam: pick one from the numbers above first if you can.</p>}
      </div>
    </div>
  );
}
