import { useEffect, useRef, useState } from 'react';
import { CONSENT_TEXT } from '../../../../shared/coach/coach';
import { settle } from '../../../../shared/coach/react';
import { useCloud } from '../../../../shared/cloud/react';
import { cloud } from './cloudSave';
import { coach } from './Coach';
import { MicButton, addSpoken } from './Mic';
import { chatPrompt, trimTurns, tutorSystem, tutorSystemWithScreen, type AskContext, type Turn } from './tutor';

type Fail = { message: string; reason: string };

/**
 * An open chat with the coach. It only answers: it never scores, unlocks or changes the game.
 * The button and the dialog live together, so a screen adds one line.
 */
export function AskCoach({ context, className = 'btn btn-quiet' }: { context?: AskContext; className?: string }) {
  const [open, setOpen] = useState(false);
  const { status } = useCloud(cloud);
  if (!coach.enabled || status === 'off') return null;
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>Ask the coach</button>
      {open && <AskDialog context={context} onClose={() => setOpen(false)} />}
    </>
  );
}

function AskDialog({ context, onClose }: { context?: AskContext; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(document.activeElement);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const { user } = useCloud(cloud);
  const [, redraw] = useState(0);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [fail, setFail] = useState<Fail | null>(null);
  const turn = useRef(0);

  useEffect(() => {
    ref.current?.showModal();
    const back = opener.current as HTMLElement | null;
    return () => { turn.current++; back?.focus?.(); };
  }, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [turns, pending]);

  const consent = coach.consented(); // read each render, so turning the coach off in Settings takes effect
  const send = async () => {
    const q = text.trim();
    if (!q || pending !== null) return;
    if (!consent) { coach.setConsent(true); redraw(n => n + 1); }
    const mine = ++turn.current;
    setPending(q);
    setFail(null);
    setText('');
    const page = context?.screen ? (document.querySelector('main') as HTMLElement | null)?.innerText ?? '' : '';
    const own = ref.current?.innerText ?? '';
    // A question still open on screen has options that can still be picked: the coach then helps with the numbers but keeps the answer back.
    const open = !!document.querySelector('main .opt:not([disabled])');
    const system = page ? tutorSystemWithScreen(context ?? {}, own ? page.replace(own, '') : page, open) : tutorSystem(context);
    const r = await settle(() => coach.chat({ system, prompt: chatPrompt(turns, q) }));
    if (mine !== turn.current) return;
    setPending(null);
    if (r.ok) { setTurns(t => trimTurns([...t, { q, a: r.value }], 20)); }
    else { setFail({ message: r.message, reason: r.reason }); setText(q); }
    input.current?.focus();
  };
  const out = fail?.reason === 'signed-out' || !user;
  const limited = fail?.reason === 'limit' || coach.left() === 0;

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="ask-title" style={{ maxWidth: 'min(560px, calc(100vw - 24px))' }}>
      <div className="stack" style={{ padding: 20, gap: 12 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 className="h2" id="ask-title">Ask the coach</h2>
          <button type="button" className="iconbtn" aria-label="Close" onClick={() => ref.current?.close()}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <span className="small">Ask anything about machine learning or Google Cloud. The coach is powered by Gemini and can be wrong, so check anything that matters in the Google Cloud docs. It never changes your score or progress.</span>
        {out ? (
          <div className="panel panel-plain" role="status">
            Sign in with Google to ask the coach.
            <div className="row" style={{ marginTop: 10 }}>
              <button type="button" className="btn btn-primary" onClick={() => cloud.signIn()}>Sign in with Google</button>
            </div>
          </div>
        ) : (
          <>
            {!consent && <span className="small">{CONSENT_TEXT} Sending your first question turns the coach on.</span>}
            <div ref={log} className="stack" style={{ gap: 10, maxHeight: '45vh', overflowY: 'auto' }} role="log" aria-live="polite" aria-label="Conversation with the coach" tabIndex={0}>
              {turns.map((t, i) => (
                <div key={i} className="stack" style={{ gap: 4 }}>
                  <span className="small" style={{ fontWeight: 650 }}>You asked: {t.q}</span>
                  <p style={{ margin: 0 }}>{t.a}</p>
                </div>
              ))}
              {pending !== null && (
                <div className="stack" style={{ gap: 4 }}>
                  <span className="small" style={{ fontWeight: 650 }}>You asked: {pending}</span>
                  <p style={{ margin: 0 }}>Thinking…</p>
                </div>
              )}
              {turns.length === 0 && pending === null && <span className="small">Nothing asked yet.</span>}
            </div>
            {fail && <div className="panel panel-warn" role="status">{fail.message}</div>}
            {limited && !fail ? <div className="panel panel-warn" role="status">{`That is all the coach can do today. It is back tomorrow.`}</div> : null}
            <form className="stack" style={{ gap: 8 }} onSubmit={e => { e.preventDefault(); void send(); }}>
              <label className="stack" style={{ gap: 6 }}>
                <span style={{ fontWeight: 800 }}>Your question</span>
                <textarea
                  ref={input}
                  rows={3}
                  maxLength={500}
                  spellCheck
                  value={text}
                  disabled={limited}
                  autoFocus
                  style={{ width: '100%', font: 'inherit', padding: 10, borderRadius: 12, border: '1px solid var(--line-strong)', resize: 'vertical' }}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); } }}
                />
                <span className="small">Enter sends. Shift and Enter adds a new line. {coach.left()} questions left today.</span>
              </label>
              <div className="row">
                {!limited && <MicButton what="your question" onText={t => setText(x => addSpoken(x, t).slice(0, 500))} />}
                <button type="submit" className="btn btn-primary" disabled={!text.trim() || pending !== null || limited}>{pending !== null ? 'Thinking…' : 'Send'}</button>
                <button type="button" className="btn btn-quiet" onClick={() => ref.current?.close()}>Close</button>
              </div>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
