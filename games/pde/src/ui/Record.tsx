import { useEffect, useMemo, useRef, useState } from 'react';
import type { Course } from '../engine/types';
import type { GameState } from '../engine/game';
import { playerRecord, recordText } from '../engine/record';
import { MOCK_MIN_IDEAS, mockIdeas, mockOpen, sectionName } from '../engine/mock';
import { guide } from '../content/coverage';
import { useMotion } from './motion';

const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '');
const day = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const span = (a: string | null, b: string | null) => (!a || !b ? '' : a === b ? `, on ${day(a)}` : `, ${day(a)} to ${day(b)}`);

/** The player's record, from the saved log only: something a manager or a trainer can read, and its limits said plainly. */
export function RecordScreen({ s, course, onPath, onMock }: { s: GameState; course: Course; onPath: () => void; onMock: () => void }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const { announce } = useMotion();
  const r = useMemo(() => playerRecord(s, course), [s, course]);
  const [copied, setCopied] = useState(false);
  useEffect(() => { window.scrollTo({ top: 0 }); h1.current?.focus({ preventScroll: true }); }, []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(recordText(r, course));
      setCopied(true);
      announce('Your record is copied as text.');
    } catch {
      announce('Copy did not work in this browser. Use Print instead.');
    }
  };
  return (
    <div className="wrap stack record" style={{ gap: 20, maxWidth: 980 }}>
      <div className="stack" style={{ gap: 6 }}>
        <span className="kicker">{course.title} · unofficial, not affiliated with Google</span>
        <h1 className="h1" ref={h1} tabIndex={-1}>Your record</h1>
        <p className="lead" style={{ maxWidth: 720 }}>
          Recorded by the game in this browser as you played{span(r.firstDay, r.lastDay)}: {r.daysPlayed} {r.daysPlayed === 1 ? 'day' : 'days'} played{r.minutes ? `, about ${r.minutes} ${r.minutes === 1 ? 'minute' : 'minutes'} in levels and On call` : ''}, {r.levelsDone} of {r.levelsTotal} levels.
          It measures design judgement on scenarios, choosing and justifying Google Cloud designs. It does not test running Google Cloud by hand, and it is not a certificate. It is kept in this browser, so the player could edit it.
        </p>
      </div>

      <section className="card stack" aria-labelledby="rec-sections" style={{ gap: 10 }}>
        <h2 className="h2" id="rec-sections">By exam guide section</h2>
        <p className="small" style={{ margin: 0 }}>First run: your first answer in each level, before you saw what it does. Replays do not count. Recall: ideas that came back as incidents on a later day than you first met them.</p>
        <div className="tablescroll">
          <table className="rtable">
            <thead><tr><th scope="col">Section</th><th scope="col">Weight</th><th scope="col">First run right</th><th scope="col">Clue points</th><th scope="col">Recall right</th></tr></thead>
            <tbody>
              {r.sections.map(x => (
                <tr key={x.section}>
                  <th scope="row">{x.section}</th>
                  <td>{x.weight}%</td>
                  <td>{x.tries ? <>{x.firstRight} of {x.tries} <span className="small">{pct(x.firstRight, x.tries)}</span></> : <span className="small">none recorded</span>}</td>
                  <td>{x.clueTotal ? <>{x.clueRight} of {x.clueTotal}</> : <span className="small">none</span>}</td>
                  <td>{x.recalls ? <>{x.recallRight} of {x.recalls} <span className="small">{pct(x.recallRight, x.recalls)}</span></> : <span className="small">none yet</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card stack" aria-labelledby="rec-launches" style={{ gap: 10 }}>
        <h2 className="h2" id="rec-launches">Launches</h2>
        <p className="small" style={{ margin: 0 }}>A whole pipeline built from blank against four checks: the job, speed, the budget and access. The first launch is the score; par is the cheapest design that passes all four.</p>
        <div className="tablescroll">
          <table className="rtable">
            <thead><tr><th scope="col">Unit</th><th scope="col">First launch</th><th scope="col">Best</th><th scope="col">Par</th><th scope="col">Change orders</th></tr></thead>
            <tbody>
              {r.launches.map(l => (
                <tr key={l.unitId}>
                  <th scope="row">{l.title}</th>
                  <td>{l.firstPassed === null ? <span className="small">not launched</span> : `${l.firstPassed} of 4`}</td>
                  <td>{l.tries ? `${l.best} of 4` : ''}</td>
                  <td>{l.tries ? (l.par ? 'Reached' : 'Not yet') : ''}</td>
                  <td>{l.changes ? `${l.changesPassed} of ${l.changes} at par` : <span className="small">none</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card stack" aria-labelledby="rec-recall" style={{ gap: 6 }}>
        <h2 className="h2" id="rec-recall">Recall</h2>
        <p style={{ margin: 0 }}>{r.recalls ? `${r.recallRight} of ${r.recalls} incidents answered right.` : 'No recall yet. Ideas come back as incidents on later days.'}{r.sureRate !== null ? ` When you said Sure, you were right ${r.sureRate}% of the time.` : ''}</p>
      </section>

      <section className="card stack" aria-labelledby="rec-mock" style={{ gap: 10 }}>
        <h2 className="h2" id="rec-mock">Practice checks</h2>
        <p className="small" style={{ margin: 0 }}>Fifteen questions shaped like the exam, mixed across the sections you have reached, answers at the end. Practice in a game, not an exam score.</p>
        {s.mocks?.length ? (
          <div className="tablescroll">
            <table className="rtable">
              <thead><tr><th scope="col">Check</th><th scope="col">Right</th><th scope="col">Minutes</th>{guide.map((g, k) => <th key={g.section} scope="col">{sectionName(k + 1)}</th>)}</tr></thead>
              <tbody>
                {s.mocks.slice(-5).map(m => (
                  <tr key={m.at}>
                    <th scope="row">{day(m.at.slice(0, 10))}</th>
                    <td>{m.right} of {m.total}</td>
                    <td>{m.minutes}</td>
                    {guide.map((g, k) => { const r = m.bySection[k + 1]; return <td key={g.section}>{r ? `${r[0]} of ${r[1]}` : <span className="small">none</span>}</td>; })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p style={{ margin: 0 }}>{mockOpen(s) ? 'No check taken yet.' : `Opens once ${MOCK_MIN_IDEAS} ideas are learned. ${mockIdeas(s)} so far.`}</p>}
        {mockOpen(s) && <div className="row noprint"><button type="button" className="btn btn-quiet" onClick={onMock}>Start a practice check</button></div>}
      </section>

      <div className="row noprint">
        <button type="button" className="btn btn-primary" onClick={copy}>{copied ? 'Copied' : 'Copy as text'}</button>
        <button type="button" className="btn btn-quiet" onClick={() => window.print()}>Print or save as PDF</button>
        <button type="button" className="btn btn-quiet" onClick={onPath}>Back to the path</button>
      </div>
    </div>
  );
}
