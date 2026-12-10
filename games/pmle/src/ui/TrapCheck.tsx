import { useMemo, useState } from 'react';
import type { Level } from '../engine/types';
import { Gloss } from './Gloss';
import { doneQuestion, type TrapMode } from '../engine/trapcheck';

export { trapMode, type TrapMode } from '../engine/trapcheck';

/** The last check of a level: an exam check or true or false. What it asks is built in engine/trapcheck.ts. */
export function TrapCheck({ level, mode, index, done, onDone }: { level: Level; mode: TrapMode; index?: number; done: 'yes' | 'no' | null; onDone: (r: 'yes' | 'no') => void }) {
  const q = useMemo(() => doneQuestion(level, mode, index), [level, mode, index]);
  const claims = q.claims;

  const [pick, setPick] = useState<number | null>(null);
  const [tf, setTf] = useState<(boolean | null)[]>(() => claims.map(() => null));
  const answered = done !== null;
  const ready = mode === 'exam' ? pick !== null : tf.every(x => x !== null);
  const check = () => {
    if (!ready || answered) return;
    onDone(mode === 'exam' ? (claims[pick!].right ? 'yes' : 'no') : (tf.every((x, i) => x === claims[i].right) ? 'yes' : 'no'));
  };

  return (
    <div className="stack" style={{ gap: 10 }}>
      <span className="kicker">{mode === 'exam' ? 'Exam check' : 'True or false'}</span>
      <span style={{ fontWeight: 800 }}>
        <Gloss text={q.stem} />
      </span>
      {q.setting && <p className="small" style={{ margin: 0 }}><Gloss text={q.setting} /></p>}
      {mode === 'exam' ? (
        <div className="opts" role="radiogroup" aria-label="Exam check options">
          {claims.map((c, i) => {
            const state = answered ? (c.right ? 'right' : pick === i ? 'wrong' : 'dim') : undefined;
            return (
              <button key={i} type="button" className="opt" role="radio" aria-checked={pick === i} aria-pressed={pick === i} data-state={state} disabled={answered} onClick={() => setPick(i)}>
                <span style={{ display: 'block', textAlign: 'left' }}><Gloss text={c.text} card />
                  {answered && (c.right || pick === i) && <span className="opt-tag" data-tag={c.right ? 'right' : 'wrong'}>{pick === i ? (c.right ? 'Your pick, right' : 'Your pick, wrong') : 'Right answer'}</span>}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 10 }}>
          {claims.map((c, i) => (
            <li key={i} className="stack" style={{ gap: 6, padding: '10px 12px', borderRadius: 14, border: `1.5px solid ${answered ? (tf[i] === c.right || tf[i] === null ? 'var(--line)' : 'var(--red)') : 'var(--line)'}` }}>
              <span style={{ fontSize: 15, lineHeight: '22px' }}><Gloss text={c.text} /></span>
              <span className="row" role="group" aria-label="True or false" style={{ gap: 8 }}>
                {[true, false].map(v => {
                  const on = tf[i] === v;
                  const state = answered ? (c.right === v ? 'right' : on ? 'wrong' : 'dim') : undefined;
                  return (
                    <button key={String(v)} type="button" className="opt" aria-pressed={on} data-state={state} disabled={answered}
                      style={{ flex: 1, minHeight: 40, padding: '6px 12px', textAlign: 'center' }} onClick={() => setTf(t => t.map((x, k) => (k === i ? v : x)))}>
                      {v ? 'True' : 'False'}
                    </button>
                  );
                })}
              </span>
              {answered && !c.right && c.why && <span className="small"><strong>Why it is false:</strong> {c.why}</span>}
            </li>
          ))}
        </ul>
      )}
      {!answered && <button type="button" className="btn btn-primary btn-wide" disabled={!ready} onClick={check}>Check</button>}
      {answered && mode === 'exam' && (
        <div className={`panel ${done === 'yes' ? 'panel-good' : 'panel-plain'}`} role="status">
          <b>{done === 'yes' ? 'Right.' : 'Not that one.'}</b>
          {q.trap && <span><strong>The trap:</strong> “{q.trap.text}” {q.trap.why}</span>}
          {pick !== null && !claims[pick].right && claims[pick].text !== q.trap?.text && claims[pick].why && <span style={{ display: 'block', marginTop: 6 }}><strong>Your pick:</strong> {claims[pick].why}</span>}
        </div>
      )}
      {answered && mode === 'tf' && (
        <div className={`panel ${done === 'yes' ? 'panel-good' : 'panel-plain'}`} role="status"><b>{done === 'yes' ? 'All 3 right.' : 'The right answers are marked.'}</b></div>
      )}
    </div>
  );
}
