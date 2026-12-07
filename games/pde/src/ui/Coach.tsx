import { useState } from 'react';
import { createCoach, CONSENT_TEXT, type CoachResult } from '../../../../shared/coach/coach';
import type { Check } from '../../../../shared/coach/prompt';
import { useCoachRequest, type CoachState } from '../../../../shared/coach/react';
import { onSite } from './Account';

// The coach only explains, from text the game has already shown. It never scores anything (docs/coach.md).
// Off, and every control hidden, until the coach config is filled in.
export const coach = createCoach();
const shown = () => coach.enabled && onSite();

const LABEL = 'Coach, powered by Gemini';

/** The coach's answer, announced, and the sign in link when that is what it needs. */
function Answer<T>({ state, render }: { state: CoachState<T>; render: (v: T) => React.ReactNode }) {
  return (
    <div aria-live="polite">
      {state.phase === 'loading' && <span className="small">Thinking…</span>}
      {state.phase === 'done' && <div className="panel panel-plain"><b>{LABEL}</b>{render(state.value)}</div>}
      {state.phase === 'failed' && (
        <span className="small">{state.message}{state.reason === 'signed-out' && <> <a href="../">Sign in on the Tycho home page.</a></>}</span>
      )}
    </div>
  );
}

/** Asks for consent once, then runs the request. The player always starts it. */
function useAsk<T>() {
  const req = useCoachRequest<T>();
  const [asking, setAsking] = useState<null | (() => Promise<CoachResult<T>>)>(null);
  const go = (f: () => Promise<CoachResult<T>>) => (coach.consented() ? void req.run(f) : setAsking(() => f));
  const consent = asking && (
    <div className="panel panel-info"><b>{LABEL}</b>{CONSENT_TEXT}
      <div className="row" style={{ marginTop: 10 }}>
        <button type="button" className="btn btn-ink" autoFocus onClick={() => { coach.setConsent(true); const f = asking; setAsking(null); void req.run(f); }}>Turn the coach on</button>
        <button type="button" className="btn btn-quiet" onClick={() => setAsking(null)}>Not now</button>
      </div>
    </div>
  );
  return { state: req.state, go, consent };
}

/** After a miss: why the fix fits this situation and the pick does not. */
export function CoachWhy({ facts, situation, picked, right }: { facts: string[]; situation: string; picked: string; right: string }) {
  const { state, go, consent } = useAsk<string>();
  if (!shown()) return null;
  return (
    <div className="stack" style={{ gap: 8 }}>
      {state.phase === 'idle' && !consent && (
        <button type="button" className="btn btn-quiet" onClick={() => go(() => coach.why({ facts, situation, picked, right }))}>
          Why not that? Ask the coach <span className="small">({LABEL})</span>
        </button>
      )}
      {consent}
      <Answer state={state} render={v => v} />
    </div>
  );
}

const verdictWord = { right: 'Right', partly: 'Partly right', 'not yet': 'Not yet' } as Record<string, string>;

/** After the player says the idea back in their own words: feedback only, never a score. */
export function CoachSayItBack({ facts, task, answer }: { facts: string[]; task: string; answer: string }) {
  const { state, go, consent } = useAsk<Check>();
  if (!shown() || !answer.trim()) return null;
  return (
    <div className="stack" style={{ gap: 8 }}>
      {state.phase === 'idle' && !consent && (
        <button type="button" className="btn btn-quiet" onClick={() => go(() => coach.check({ facts, task, answer }))}>
          Check what you said with the coach <span className="small">({LABEL})</span>
        </button>
      )}
      {consent}
      <Answer state={state} render={v => <><strong>{verdictWord[v.verdict] ?? v.verdict}.</strong> {v.feedback} <span className="small" style={{ display: 'block' }}>Feedback only. It does not change your score.</span></>} />
    </div>
  );
}

/** The switch in Settings: the same consent, and a way to turn it off. */
export function CoachSettings() {
  const [on, setOn] = useState(() => coach.consented());
  if (!shown()) return null;
  return (
    <div className="stack" style={{ gap: 8 }}>
      <span style={{ fontWeight: 800 }}>{LABEL}</span>
      <span className="small">{CONSENT_TEXT} It only explains, and never changes a score. {coach.left()} left today.</span>
      <button type="button" className="btn btn-quiet" aria-pressed={on} onClick={() => { coach.setConsent(!on); setOn(!on); }}>{on ? 'Coach on' : 'Coach off'}</button>
    </div>
  );
}
