import { useState } from 'react';
import { CONSENT_TEXT } from '../../../../shared/coach/coach';
import { settle } from '../../../../shared/coach/react';
import { useCloud } from '../../../../shared/cloud/react';
import { cloud } from './cloudSave';
import { coach } from './Coach';
import { tidyPrompt, tidySystem } from './tutor';

/** Tidy up: the coach rewrites the player's line in place, spelling and grammar only, with Undo. Signed in players with the coach available only. */
export function TidyButton({ text, setText }: { text: string; setText: (t: string) => void }) {
  const { status, user } = useCloud(cloud);
  const [busy, setBusy] = useState(false);
  const [undo, setUndo] = useState<{ was: string; now: string } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  if (!coach.enabled || status === 'off' || !user) return null;
  const consent = coach.consented();
  const tidy = async () => {
    if (!text.trim() || busy) return;
    if (!consent) coach.setConsent(true);
    setBusy(true); setMsg(null);
    const was = text;
    const r = await settle(() => coach.chat({ system: tidySystem(), prompt: tidyPrompt(was) }));
    setBusy(false);
    if (r.ok) { const now = r.value.trim().replace(/^["“]|["”]$/g, ''); setText(now); setUndo({ was, now }); }
    else setMsg(r.message);
  };
  // Undo stays while the text is still the tidied one: once the player edits it, the edit is theirs.
  const canUndo = undo && undo.now === text;
  return (
    <span className="stack" style={{ gap: 4 }}>
      <span className="row" style={{ gap: 8 }}>
        <button type="button" className="btn btn-quiet btn-small" disabled={!text.trim() || busy} onClick={() => void tidy()}>{busy ? 'Tidying…' : 'Tidy up'}</button>
        {canUndo && <button type="button" className="linkbtn" onClick={() => { setText(undo.was); setUndo(null); }}>Undo</button>}
        <span className="small" role="status">{msg ?? (canUndo ? 'Spelling and grammar fixed. Your idea is unchanged.' : '')}</span>
      </span>
      {!consent && <span className="small">Tidy up uses the coach. {CONSENT_TEXT}</span>}
    </span>
  );
}
