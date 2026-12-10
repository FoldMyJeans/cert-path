import { useEffect, useRef, useState } from 'react';
import { sameDay, type Confidence } from '../engine/recall';
import type { Call } from '../engine/oncall';
import { calibration } from '../engine/oncall';
import type { GameEvent } from '../engine/game';
import { IncidentBeat, whyNow } from './Beats';
import { Check } from './Cast';

interface Answer { call: Call; correct: boolean; conf: Confidence }

const dayName = (d: Date) => d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

/** A shift of due incidents, one after another, then how sure you were against how right you were. */
export function OnCallScreen({ queue, events, next, onAnswer, onFinish, onLeave }: {
  queue: Call[];
  events: GameEvent[];
  next: Date | null;
  onAnswer: (c: Call, correct: boolean, conf: Confidence) => void;
  onFinish: (answered: number, minutes: number) => void;
  onLeave: () => void;
}) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const t0 = useRef(Date.now());
  const h1 = useRef<HTMLHeadingElement>(null);
  const done = i >= queue.length;
  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, [i]);
  const minutes = Math.max(1, Math.round((Date.now() - t0.current) / 60000));
  const final = queue.some(c => c.why === 'final');

  const header = (
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <div className="row" style={{ gap: 8 }}>
        <button type="button" className="iconbtn" aria-label="Leave On call" onClick={onLeave}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div>
          <div className="small" style={{ fontWeight: 650 }}>{final ? 'Final review' : 'On call'} · Tycho operations</div>
          <h1 className="h2" ref={h1} tabIndex={-1}>{done ? (queue.length ? 'Shift over' : 'Nothing on call') : `Incident ${i + 1} of ${queue.length}`}</h1>
        </div>
      </div>
      {!done && (
        <div className="beats" aria-hidden="true">
          {queue.map((c, k) => <span key={c.memory.ideaId} className="beat" data-on={k < i ? 'done' : k === i ? 'now' : 'later'}><i /></span>)}
        </div>
      )}
    </div>
  );

  if (!queue.length) {
    return (
      <div className="wrap stack" style={{ gap: 20 }}>
        {header}
        <div className="card stack" style={{ maxWidth: 640 }}>
          <p className="lead">Every idea you have built is still fresh. {next ? `The next one comes back ${dayName(next)}.` : 'Finish a level and its idea joins the rota.'}</p>
          <button type="button" className="btn btn-primary" onClick={onLeave}>Back to the path</button>
        </div>
      </div>
    );
  }

  if (done) {
    const sureWrong = answers.filter(a => a.conf === 'sure' && !a.correct);
    const right = answers.filter(a => a.correct).length;
    const all = calibration(events);
    return (
      <div className="wrap stack" style={{ gap: 20 }}>
        {header}
        <div className="card stack" style={{ maxWidth: 760 }}>
          <span className="kicker">{right} of {answers.length} resolved first time</span>
          <ul className="stack" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 10 }}>
            {answers.map(a => (
              <li key={a.call.memory.ideaId} className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                <Check ok={a.correct} />
                <span style={{ fontSize: 15, lineHeight: '22px' }}>
                  <strong>{a.call.level.title}{/[?.!]$/.test(a.call.level.title) ? '' : '.'}</strong> {(a.call.gap || (a.call.fresh && !a.correct)) ? (a.correct ? 'Right on something new. The idea keeps its own schedule.' : 'New to you, so this miss does not count. It comes back in a few days.') : a.correct && sameDay(a.call.memory.card.last_review, new Date()) ? 'Right. You met it earlier today, so it comes back tomorrow to count.' : a.correct ? (a.conf === 'sure' ? 'Right, and sure. It comes back later, spaced further out.' : 'Right, but unsure. It comes back a little sooner.') : a.conf === 'sure' ? 'Sure, and wrong. This is the one to watch: it comes back first.' : 'Missed, and you knew you were unsure. It comes back soon.'}
                </span>
              </li>
            ))}
          </ul>
          <div className="panel panel-info">
            <b>How sure against how right</b>
            {all.sureRate === null
              ? 'After a few more Sure answers, this shows how often your Sure is right.'
              : `When you say Sure, you are right ${all.sureRate}% of the time. ${all.sureRate >= 90 ? 'Your Sure can be trusted.' : all.sureRate >= 70 ? 'Mostly trusted. Slow down on the ones that feel obvious.' : 'Your Sure runs ahead of you. Say Not sure more often; it brings ideas back sooner.'}`}
            {sureWrong.length > 0 && <span style={{ display: 'block', marginTop: 8 }}>Sure but wrong today: {sureWrong.map(a => a.call.level.title).join(', ')}.</span>}
          </div>
          <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onFinish(answers.length, minutes)}>Back to the path</button>
        </div>
      </div>
    );
  }

  const c = queue[i];
  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      {header}
      <IncidentBeat key={c.variant.id + i} v={c.variant}
        fresh={c.fresh}
        gap={c.gap}
        why={whyNow({ fresh: c.fresh, gap: c.gap, final: c.why === 'final', due: true })}
        after={`From “${c.level.title}”.`}
        onDone={(correct, conf) => { onAnswer(c, correct, conf); setAnswers(a => [...a, { call: c, correct, conf }]); setI(n => n + 1); }} />
    </div>
  );
}
