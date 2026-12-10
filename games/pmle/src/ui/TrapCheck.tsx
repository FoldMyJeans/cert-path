import { useMemo, useState } from 'react';
import type { Level } from '../engine/types';
import { Gloss } from './Gloss';

/**
 * The last check of a level, in exam form. The idea's near miss is the trap, as on the exam, where the wrong answer
 * that sounds right is the one people pick. 2 in 3 levels ask 1 exam style question with 4 options; 1 in 3 ask
 * true or false on 3 short claims, a faster change of pace. Which one a level gets is set by its place in the course.
 */
export type TrapMode = 'exam' | 'tf';

interface Claim { text: string; right: boolean; why?: string }

const sentences = (t: string) => t.split(/(?<=[.!?])\s+(?=[A-Z0-9(])/).map(x => x.trim()).filter(Boolean);

/**
 * The idea and its near miss usually share their opening and differ in 1 sentence. The shared opening becomes the
 * question's setting, and each option keeps only what differs, so 4 options stay short. Foils keep their first
 * sentence, which carries their claim.
 */
function split(idea: string, near: string, foils: string[]): { setting: string; idea: string; near: string; foils: string[] } {
  const a = sentences(idea), b = sentences(near);
  let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++;
  const sharedB = new Set(a);
  const diff = (xs: string[], other: Set<string>) => xs.slice(k).filter(x => !other.has(x)).join(' ') || xs.join(' ');
  return { setting: a.slice(0, k).join(' '), idea: diff(a, new Set(b)), near: diff(b, sharedB), foils: foils.map(f => sentences(f)[0] ?? f) };
}

/** A fixed order from the level id, so a reload shows the same order and the right one is not always first. */
function placed<T>(items: T[], key: string): T[] {
  let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export function TrapCheck({ level, mode, done, onDone }: { level: Level; mode: TrapMode; done: 'yes' | 'no' | null; onDone: (r: 'yes' | 'no') => void }) {
  const idea = level.idea;
  const foils = idea.foils ?? [];
  const parts = useMemo(() => split(idea.idea, idea.nearMiss, foils.map(f => f.text)), [level]); // eslint-disable-line react-hooks/exhaustive-deps
  const claims = useMemo((): Claim[] => {
    const raw: Claim[] = [{ text: parts.idea, right: true }, { text: parts.near, right: false, why: idea.nearMissWhy },
      ...foils.slice(0, mode === 'exam' ? 2 : 1).map((f, i) => ({ text: parts.foils[i], right: false, why: f.why }))];
    return placed(raw, `${level.id}-${mode}`);
  }, [level, mode]); // eslint-disable-line react-hooks/exhaustive-deps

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
        {mode === 'exam' ? 'Another team has the same problem. Which advice is right?' : 'Tap True or False for each.'}
      </span>
      {parts.setting && <p className="small" style={{ margin: 0 }}><Gloss text={parts.setting} /></p>}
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
          <span><strong>The trap:</strong> “{parts.near}” {idea.nearMissWhy}</span>
          {pick !== null && !claims[pick].right && claims[pick].text !== parts.near && claims[pick].why && <span style={{ display: 'block', marginTop: 6 }}><strong>Your pick:</strong> {claims[pick].why}</span>}
        </div>
      )}
      {answered && mode === 'tf' && (
        <div className={`panel ${done === 'yes' ? 'panel-good' : 'panel-plain'}`} role="status"><b>{done === 'yes' ? 'All 3 right.' : 'The right answers are marked.'}</b></div>
      )}
    </div>
  );
}

/** 1 level in 3 gets true or false, the first level included, since it is the quickest win; the rest get an exam check. */
export const trapMode = (indexInCourse: number): TrapMode => (indexInCourse % 3 === 0 ? 'tf' : 'exam');
