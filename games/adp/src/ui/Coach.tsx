// The Gemini coach (docs/coach.md at the repo root). It only explains, from text the player has already
// been shown; it never scores, unlocks or blocks anything. Every control hides while the coach is off.
import { useState, useSyncExternalStore } from 'react';
import { createCoach, CONSENT_TEXT, type CoachResult } from '../../../../shared/coach/coach';
import type { Check } from '../../../../shared/coach/prompt';
import { useCoachRequest, type CoachState } from '../../../../shared/coach/react';
import { onSite } from './Account';

export const coach = createCoach();
/** App Check only passes on the Tycho site, so the coach is offered nowhere else (a preview or artifact host). */
const offered = () => coach.enabled && (typeof location === 'undefined' || onSite());
const LABEL = 'Coach, powered by Gemini';

// Consent lives in localStorage; a tiny store so the Settings switch and every button agree at once.
const subs = new Set<() => void>();
const consent = {
  get: () => coach.consented(),
  set: (on: boolean) => { coach.setConsent(on); subs.forEach(f => f()); },
  sub: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
};
const useConsent = () => useSyncExternalStore(consent.sub, consent.get, consent.get);

/** The switch: in Settings, and inline the first time a player reaches for the coach. */
function ConsentSwitch({ id }: { id: string }) {
  const on = useConsent();
  return (
    <div className="stack coach-consent" style={{ gap: 6 }}>
      <label className="row" htmlFor={id} style={{ gap: 10, fontWeight: 800, color: 'var(--ink)', cursor: 'pointer' }}>
        <input id={id} type="checkbox" role="switch" checked={on} onChange={e => consent.set(e.target.checked)} />
        {LABEL}
      </label>
      <span className="small">{CONSENT_TEXT}</span>
      {on && <span className="small">{coach.left()} answers left today.</span>}
    </div>
  );
}

/** The Settings block. Nothing at all while the coach is off. */
export function CoachSettings() {
  if (!offered()) return null;
  return <ConsentSwitch id="coach-switch-settings" />;
}

function Answer<T>({ state, show }: { state: CoachState<T>; show: (v: T) => React.ReactNode }) {
  return (
    <div aria-live="polite">
      {state.phase === 'loading' && <span className="small">Thinking…</span>}
      {state.phase === 'done' && <div className="panel panel-info coach-answer"><b>{LABEL}</b>{show(state.value)}</div>}
      {state.phase === 'failed' && (
        <span className="small">{state.message}{state.reason === 'signed-out' && <> <a href="../">Sign in on the Tycho home page.</a></>}</span>
      )}
    </div>
  );
}

/** Offer, don't push: one button, and the consent switch first if the player has not turned the coach on. */
function Ask<T>({ label, id, go, show }: { label: string; id: string; go: () => Promise<CoachResult<T>>; show: (v: T) => React.ReactNode }) {
  const on = useConsent();
  // Set when the player asks before turning the coach on: the switch shows first, and stays with its Ask button.
  const [needConsent, setNeedConsent] = useState(false);
  const { state, run } = useCoachRequest<T>();
  if (!offered()) return null;
  return (
    <div className="stack coach" style={{ gap: 8 }}>
      {(state.phase === 'idle' || state.phase === 'failed') && !needConsent && (
        <button type="button" className="linkbtn" style={{ alignSelf: 'flex-start' }} onClick={() => { if (on) void run(go); else setNeedConsent(true); }}>
          {state.phase === 'failed' ? 'Ask the coach again' : label}<span className="small coach-by"> · {LABEL}</span>
        </button>
      )}
      {needConsent && state.phase === 'idle' && (
        <div className="panel">
          <ConsentSwitch id={`coach-switch-${id}`} />
          <button type="button" className="btn btn-quiet" style={{ marginTop: 8 }} disabled={!on} onClick={() => { setNeedConsent(false); void run(go); }}>{label}</button>
        </div>
      )}
      <Answer state={state} show={show} />
    </div>
  );
}

/** After a wrong pick: why the fix fits and the pick does not, from the text on screen. */
export function WhyNot({ id, facts, situation, picked, right }: { id: string; facts: string[]; situation: string; picked: string; right: string }) {
  return <Ask<string> id={`why-${id}`} label="Why not that?" go={() => coach.why({ facts, situation, picked, right })} show={v => <span>{v}</span>} />;
}

const VERDICT: Record<Check['verdict'], string> = { right: 'Right.', partly: 'Partly.', 'not yet': 'Not yet.' };

/** Say it back: an optional check of the line the player wrote. Feedback only, never scored. */
export function CheckMine({ id, facts, task, answer }: { id: string; facts: string[]; task: string; answer: string }) {
  return <Ask<Check> id={`check-${id}`} label="Check mine with the coach" go={() => coach.check({ facts, task, answer })} show={v => <span><strong>{VERDICT[v.verdict]}</strong> {v.feedback}</span>} />;
}
