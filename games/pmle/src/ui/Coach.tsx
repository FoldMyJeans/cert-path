import { useState } from 'react';
import { createCoach, CONSENT_TEXT } from '../../../../shared/coach/coach';
import { useCoachRequest } from '../../../../shared/coach/react';
import { useCloud } from '../../../../shared/cloud/react';
import { cloud } from './cloudSave';

// The Gemini coach: it only explains, from lines the game already showed. It never scores or unlocks anything.
export const coach = createCoach();

/** After a wrong pick: a button the player chooses. The facts are only lines the player has been shown: the setup, their pick, the right one, and why. */
export function CoachWhy({ facts, situation, picked, right }: { facts: string[]; situation: string; picked: string; right: string }) {
  const { state, run } = useCoachRequest<string>();
  const [, redraw] = useState(0);
  const { status } = useCloud(cloud);
  // Signed in players only: a signed out player never sees the box, so the moment after a miss stays about the miss.
  if (!coach.enabled || status === 'off' || status === 'signed-out' || status === 'signing-in' || status === 'popup-blocked') return null;
  const consent = coach.consented(); // read each render, so turning the coach off in Settings takes effect here too
  const ask = () => run(() => coach.why({ facts, situation, picked, right, persona: { name: 'Mirae', role: 'research scientist', wants: 'right on data it never saw' } }));
  return (
    <div className="panel panel-plain coach">
      <span className="small" style={{ fontWeight: 650 }}>Coach, powered by Gemini</span>
      {!consent ? (
        <>
          <span className="small" style={{ display: 'block', margin: '4px 0 8px' }}>{CONSENT_TEXT}</span>
          <button type="button" className="btn btn-quiet" onClick={() => { coach.setConsent(true); redraw(n => n + 1); ask(); }}>Turn it on and ask why not mine</button>
        </>
      ) : state.phase === 'idle' || (state.phase === 'failed' && state.reason !== 'signed-out' && state.reason !== 'limit') ? (
        <button type="button" className="btn btn-quiet" style={{ marginTop: 6 }} onClick={ask}>{state.phase === 'failed' ? 'Try again' : 'Why not mine?'}</button>
      ) : null}
      <p aria-live="polite" style={{ margin: state.phase === 'idle' ? 0 : '6px 0 0' }}>
        {state.phase === 'loading' && 'Thinking…'}
        {state.phase === 'done' && state.value}
        {state.phase === 'failed' && <>{state.message}{state.reason === 'signed-out' && <> <a href="../">Sign in on the Tycho home page.</a></>}</>}
      </p>
    </div>
  );
}

/** For Settings: the on and off switch, with the consent text. */
export function CoachSettings() {
  const [, redraw] = useState(0);
  if (!coach.enabled) return null;
  const on = coach.consented();
  return (
    <div className="stack" style={{ gap: 8 }}>
      <span style={{ fontWeight: 800 }}>Coach, powered by Gemini</span>
      <span className="small">{CONSENT_TEXT} It explains only from what the game has shown you, and never changes a score. {coach.left()} questions left today.</span>
      <button type="button" className="btn btn-quiet" aria-pressed={on} onClick={() => { coach.setConsent(!on); redraw(n => n + 1); }}>{on ? 'Coach is on. Turn it off' : 'Turn the coach on'}</button>
    </div>
  );
}
