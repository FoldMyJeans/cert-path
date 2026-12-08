import { useEffect, useMemo, useRef, useState } from 'react';
import type { Course } from '../engine/types';
import type { GameState } from '../engine/game';
import { MOCK_MIN_IDEAS, MOCK_SIZE, mockIdeas, mockOpen } from '../engine/mock';
import { useMotion } from './motion';
import { HOLDING, nextFocus, recordText, sectionRecords, type SectionStatus } from '../engine/record';

const label: Record<SectionStatus, string> = { 'not started': 'Not started', learning: 'Learning', holding: 'Holding' };
const tone: Record<SectionStatus, React.CSSProperties> = {
  'not started': { background: 'var(--page)', color: 'var(--muted)' },
  learning: { background: 'var(--blue-surface)', color: 'var(--blue-text)', borderColor: 'transparent' },
  holding: { background: 'var(--green-surface)', color: '#0F4D27', borderColor: 'transparent' },
};

/** Your record by exam section: what you did here, from this browser's save. Its limits said plainly. */
export function RecordScreen({ s, course, now, onPath, onMock }: { s: GameState; course: Course; now: Date; onPath: () => void; onMock?: () => void }) {
  const { announce } = useMotion();
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, []);
  const rs = useMemo(() => sectionRecords(s, course, now), [s, course, now]);
  const focus = nextFocus(rs);
  const last = s.mocks?.[s.mocks.length - 1];
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(recordText(rs, now, last)); setCopied(true); announce('Copied as text.'); } catch { setCopied(false); announce('Could not copy in this browser.'); }
  };
  return (
    <div className="wrap stack" style={{ gap: 20, maxWidth: 928 }}>
      <div className="stack" style={{ gap: 6 }}>
        <span className="kicker">{course.title}</span>
        <h1 className="h2" ref={h1} tabIndex={-1}>Your record by exam section</h1>
        <p className="lead">Each unit follows one section of the exam guide. This is what you have done in each, counted from your play.</p>
      </div>
      {focus && (
        <div className="panel panel-info"><b>Next hour</b>{focus.section}, about {focus.weight}% of the exam, is the biggest share open to you and not holding yet. {focus.levelsDone < focus.levelsTotal ? `${focus.levelsTotal - focus.levelsDone} of its levels are left.` : !focus.launchPassed ? 'Its launch does not pass every check yet.' : 'Keep meeting its incidents in On call.'}</div>
      )}
      <ul className="stack" style={{ margin: 0, padding: 0, listStyle: 'none', gap: 12 }}>
        {rs.map(r => (
          <li key={r.unitId} className="card stack" style={{ gap: 8 }}>
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <h2 className="h2" style={{ fontSize: 18, margin: 0 }}>{r.section} <span className="small">· about {r.weight}% of the exam · {r.unit}</span></h2>
              <span className="chip" style={tone[r.status]}>{label[r.status]}</span>
            </div>
            <dl className="record-facts">
              <dt>Levels</dt><dd>{r.levelsDone} of {r.levelsTotal}</dd>
              <dt>Right on the first run</dt><dd>{r.levelsDone ? `${r.firstRight} of ${r.levelsDone}` : 'none yet'}</dd>
              <dt>Incidents held</dt><dd>{r.incidents ? `${r.incidentsRight} of ${r.incidents}` : 'none yet'}</dd>
              <dt>Practice checks</dt><dd>{r.checkAsked ? `${r.checkRight} of ${r.checkAsked} right` : 'none yet'}</dd>
              <dt>Recall now</dt><dd>{r.recall === null ? 'none yet' : `${Math.round(r.recall * 100)}%`}</dd>
              <dt>Launch</dt><dd>{r.launchPassed ? 'passes every check' : r.launchTried ? 'not passing yet' : 'not tried'}</dd>
            </dl>
          </li>
        ))}
      </ul>
      {onMock && (
        <div className="card stack" style={{ gap: 8 }}>
          <h2 className="h2" style={{ fontSize: 18, margin: 0 }}>Practice check</h2>
          {mockOpen(s, course) ? (
            <>
              <p style={{ margin: 0 }}>{MOCK_SIZE} questions in the exam's shape. They mix the sections you have reached, weighted as the exam weights them, with answers at the end and the exam's pace on the clock. {last ? `Last time: ${last.right} of ${last.total}, ${new Date(last.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}.` : ''}</p>
              <button type="button" className="btn btn-quiet" style={{ alignSelf: 'flex-start' }} onClick={onMock}>Take a practice check</button>
            </>
          ) : (
            <p style={{ margin: 0 }}>Opens once you have learned {MOCK_MIN_IDEAS} ideas, because it draws only on what you have met. You have {mockIdeas(s, course)}.</p>
          )}
        </div>
      )}
      <div className="panel panel-plain small">
        <b>What this is, and is not</b>
        A section is holding when every level is done, its launch passes every check, at least as many incidents as levels held {Math.round(HOLDING.incidentShare * 100)}% of the time, and the recall model puts your chance of remembering its ideas now at {Math.round(HOLDING.recall * 100)}% or more.
        It counts practice in this game, in this browser. It is not an exam score. The real exam is 50 to 60 questions in two hours, written in its own words.
      </div>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={onPath}>Back to the path</button>
        <button type="button" className="btn btn-quiet" onClick={() => void copy()}>{copied ? 'Copied' : 'Copy as text'}</button>
      </div>
    </div>
  );
}
