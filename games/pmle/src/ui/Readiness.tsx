import type { Course } from '../engine/types';
import type { GameState } from '../engine/game';
import { MOCK_MIN_IDEAS, MOCK_SIZE, mockIdeas, mockOpen } from '../engine/mock';
import { READY, readiness, readyForFull } from '../engine/readiness';

const pct = (x: number) => Math.round(x * 100);

/** One line on what the meter counts, said wherever it shows. */
export const READINESS_NOTE = "The game's own estimate from your newest practice check answers and how well you recall each section's ideas. Not an exam score, and not a prediction of one.";

/** Practice readiness by exam section. Reads the save and changes nothing. */
export function ReadinessMeter({ s, course, now, onMock }: { s: GameState; course: Course; now: Date; onMock?: () => void }) {
  const rs = readiness(s, course, now);
  const ready = readyForFull(rs);
  const open = mockOpen(s, course);
  return (
    <section className="card stack" style={{ gap: 10 }} aria-labelledby="readiness-title">
      <div>
        <h2 className="h2" id="readiness-title" style={{ fontSize: 18, margin: 0 }}>Practice readiness</h2>
        <p className="small" style={{ margin: 0 }}>{READINESS_NOTE}</p>
      </div>
      <ul className="stack" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 8 }}>
        {rs.map(r => (
          <li key={r.unitId} className="mock-section">
            <span><strong>{r.section}</strong> <span className="small">· about {r.weight}% of the exam</span></span>
            <span className="mock-score" aria-label={`${r.section}: ${pct(r.score)}% practice readiness${r.score >= READY ? ', high enough' : ''}.`}>
              <span className="mock-bar" aria-hidden="true"><i style={{ width: `${pct(r.score)}%`, background: r.score >= READY ? 'var(--green-text)' : undefined }} /></span>
              <span aria-hidden="true">{pct(r.score)}%</span>
            </span>
          </li>
        ))}
      </ul>
      {ready
        ? <p style={{ margin: 0, fontWeight: 700, color: 'var(--green-text)' }}>Ready for a full practice check.</p>
        : <p className="small" style={{ margin: 0 }}>A section reads high enough at {pct(READY)}%. Practice checks move it most; recall keeps it there.</p>}
      {onMock && (open
        ? <button type="button" className={ready ? 'btn btn-primary' : 'btn btn-quiet'} style={{ alignSelf: 'flex-start' }} onClick={onMock}>{ready ? 'Take a full practice check' : 'Take a practice check'}</button>
        : <p className="small" style={{ margin: 0 }}>The practice check opens once you have learned {MOCK_MIN_IDEAS} ideas. You have {mockIdeas(s, course)}.</p>)}
    </section>
  );
}

/**
 * The practice check's place on the path, always in view. Locked, it says what opens it. The first time it opens,
 * it pitches itself once.
 */
export function PracticeEntry({ s, course, onMock, onPitched }: { s: GameState; course: Course; onMock: () => void; onPitched?: () => void }) {
  const open = mockOpen(s, course);
  const pitch = open && !s.mockPitched && !(s.mocks?.length);
  const last = [...(s.mocks ?? [])].reverse().find(m => !m.unit);
  return (
    <div className="card stack" style={{ gap: 8 }} data-pitch={pitch || undefined}>
      <div className="row" style={{ gap: 8 }}>
        <h2 className="h2" style={{ fontSize: 20, margin: 0 }}>Practice check</h2>
        {pitch && <span className="chip" data-good="true">New</span>}
      </div>
      {pitch ? (
        <p style={{ margin: 0 }}>It just opened. {MOCK_SIZE} exam style questions from what you have learned, weighted like the real exam, with every answer explained at the end. It is practice on a small sample, so it shows what to study next, not whether you will pass. It never blocks the path.</p>
      ) : open ? (
        <p className="small" style={{ margin: 0 }}>{MOCK_SIZE} exam style questions, or a longer one at exam pace. Every answer is explained at the end.{last ? ` Last time: ${last.right} of ${last.total}.` : ''}</p>
      ) : (
        <p className="small" style={{ margin: 0 }}>Exam style questions with every answer explained. It opens once you have learned {MOCK_MIN_IDEAS} ideas. You have {mockIdeas(s, course)}.</p>
      )}
      {open && (
        <div className="row">
          <button type="button" className={pitch ? 'btn btn-primary' : 'btn btn-quiet'} onClick={onMock}>Take a practice check</button>
          {pitch && onPitched && <button type="button" className="linkbtn" onClick={onPitched}>Later</button>}
        </div>
      )}
    </div>
  );
}
