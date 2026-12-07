import { useEffect, useMemo, useRef, useState } from 'react';
import type { Course } from '../engine/types';
import type { GameState } from '../engine/game';
import { MOCK_MIN_IDEAS, MOCK_SIZE, mockIdeas, mockOpen } from '../engine/mock';
import { HOLDING, nextFocus, recordText, sectionRecords, type SectionStatus } from '../engine/record';

const chip: Record<SectionStatus, { bg: string; fg: string }> = {
  'not started': { bg: 'var(--page)', fg: 'var(--muted)' },
  learning: { bg: 'var(--blue-surface)', fg: 'var(--blue-text)' },
  holding: { bg: 'var(--green-surface)', fg: '#0F4D27' },
};

/** Your record by exam section: what you did here, from this browser's save. Its limits said plainly. */
export function RecordScreen({ s, course, now, onPath, onMock }: { s: GameState; course: Course; now: Date; onPath: () => void; onMock?: () => void }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); }, []);
  const rs = useMemo(() => sectionRecords(s, course, now), [s, course, now]);
  const focus = nextFocus(rs);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(recordText(rs, now, s.mocks?.[s.mocks.length - 1])); setCopied(true); } catch { setCopied(false); }
  };
  return (
    <div className="stack record-screen" style={{ maxWidth: 880, margin: '0 auto' }}>
      <div className="stack" style={{ gap: 6 }}>
        <span className="kicker">Associate Data Practitioner</span>
        <h1 className="h2" ref={h1} tabIndex={-1}>Your record by exam section</h1>
        <p className="lead">Each stop on the route is one section of the exam guide. This is what you have done in each, counted from your play.</p>
      </div>
      {focus && (
        <div className="panel panel-info"><b>Next hour</b>{focus.section}, {focus.weight}% of the exam, is the biggest share not holding yet: {focus.levelsDone < focus.levelsTotal ? `${focus.levelsTotal - focus.levelsDone} of its levels are left.` : !focus.launchPassed ? 'its launch has not passed yet.' : 'keep meeting its incidents in On call.'}</div>
      )}
      <ul className="stack" style={{ margin: 0, padding: 0, listStyle: 'none', gap: 12 }}>
        {rs.map(r => (
          <li key={r.unitId} className="card stack" style={{ gap: 8 }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h2 className="h2" style={{ fontSize: 18 }}>{r.section} <span className="small">· {r.weight}% of the exam · {r.unit}</span></h2>
              <span className="chip" style={{ background: chip[r.status].bg, color: chip[r.status].fg }}>{r.status === 'holding' ? 'Holding' : r.status === 'learning' ? 'Learning' : 'Not started'}</span>
            </div>
            <dl className="record-facts">
              <dt>Levels</dt><dd>{r.levelsDone} of {r.levelsTotal}</dd>
              <dt>Right on the first run</dt><dd>{r.levelsDone ? `${r.firstRight} of ${r.levelsDone}` : 'none yet'}</dd>
              <dt>Incidents held</dt><dd>{r.incidents ? `${r.incidentsRight} of ${r.incidents}` : 'none yet'}</dd>
              <dt>Recall now</dt><dd>{r.recall === null ? 'none yet' : `${Math.round(r.recall * 100)}%`}</dd>
              <dt>Launch</dt><dd>{r.launchPassed ? 'passed' : r.launchTried ? 'not passed yet' : 'not tried'}</dd>
            </dl>
          </li>
        ))}
      </ul>
      {onMock && (() => {
        const last = s.mocks?.[s.mocks.length - 1];
        return (
          <div className="card stack" style={{ gap: 8 }}>
            <h2 className="h2" style={{ fontSize: 18 }}>Practice check</h2>
            {mockOpen(s, course) ? (
              <>
                <p style={{ margin: 0 }}>{MOCK_SIZE} questions in the exam's shape: the sections you have reached, mixed and weighted as the exam weights them, words only, answers at the end, with the exam's pace on the clock. {last ? `Last time: ${last.right} of ${last.total}, ${new Date(last.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}.` : ''}</p>
                <button type="button" className="btn btn-quiet" style={{ alignSelf: 'flex-start' }} onClick={onMock}>Take a practice check</button>
              </>
            ) : (
              <p style={{ margin: 0 }}>Opens once you have learned {MOCK_MIN_IDEAS} ideas: it draws only on what you have met. You have {mockIdeas(s, course)}.</p>
            )}
          </div>
        );
      })()}
      <div className="panel panel-plain small">
        <b>What this is, and is not</b>
        Holding means every level and the launch are done, at least as many incidents as levels held {Math.round(HOLDING.incidentShare * 100)}% of the time, and the recall model puts your chance of remembering its ideas now at {Math.round(HOLDING.recall * 100)}% or more.
        It counts practice in this game, in this browser. It is not an exam score: the real exam is 50 to 60 questions in two hours, written in its own words.
      </div>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={onPath}>Back to the path</button>
        <button type="button" className="btn btn-quiet" onClick={() => void copy()}>{copied ? 'Copied' : 'Copy as text'}</button>
      </div>
    </div>
  );
}
