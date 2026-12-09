import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { CONSENT_TEXT } from '../../../../shared/coach/coach';
import { settle } from '../../../../shared/coach/react';
import { useCloud } from '../../../../shared/cloud/react';
import { cloud } from './cloudSave';
import { coach } from './Coach';
import { MicButton, addSpoken } from './Mic';
import { askAbout, chatPrompt, trimTurns, tutorSystem, tutorSystemWithScreen, type AskContext, type Turn } from './tutor';

type Fail = { message: string; reason: string };

// One coach for the whole game. Every way in (the "Ask the coach" button, or selecting text and
// pressing "Ask the coach about this") opens the same panel docked at the side, so the screen stays
// usable while the player talks. Each page keeps its own conversation until the player clears it.

interface Shown { open: boolean; quote: string | null; ctx: AskContext | undefined; nonce: number }
let shown: Shown = { open: false, quote: null, ctx: undefined, nonce: 0 };
const subs = new Set<() => void>();
const set = (p: Partial<Shown>) => { shown = { ...shown, ...p }; subs.forEach(f => f()); };
const useShown = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => shown, () => shown);

/** Opens the coach, with a piece of on screen text to ask about when there is one. */
export function openCoach(quote?: string) { set({ open: true, quote: quote ?? shown.quote, nonce: shown.nonce + 1 }); }

const pageKey = () => `tycho.pmle.coach.${location.hash || '#'}`;
const loadTurns = (k: string): Turn[] => { try { const v = JSON.parse(sessionStorage.getItem(k) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const saveTurns = (k: string, t: Turn[]) => { try { if (t.length) sessionStorage.setItem(k, JSON.stringify(t)); else sessionStorage.removeItem(k); } catch { /* kept for this visit only */ } };

const usable = () => coach.enabled;

/**
 * The "Ask the coach" button. It also tells the coach what this screen is about, for as long as the screen is open.
 */
export function AskCoach({ context, className = 'btn btn-quiet' }: { context?: AskContext; className?: string }) {
  const { status } = useCloud(cloud);
  const { open } = useShown();
  const key = JSON.stringify(context ?? null);
  useEffect(() => {
    set({ ctx: context });
    return () => { if (shown.ctx === context) set({ ctx: undefined }); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!usable() || status === 'off') return null;
  return <button type="button" className={className} aria-expanded={open} onClick={() => openCoach()}>Ask the coach</button>;
}

/** Mounted once, in App: the docked panel and the small "ask about this" chip that appears on a text selection. */
export function CoachLayer() {
  const { status } = useCloud(cloud);
  const s = useShown();
  if (!usable() || status === 'off') return null;
  return (
    <>
      <SelectAsk />
      {s.open && <CoachPanel />}
    </>
  );
}

/** A selection of on screen text grows one chip beside it. One chip at most, and only while something is selected. */
function SelectAsk() {
  const [at, setAt] = useState<{ x: number; y: number; text: string } | null>(null);
  useEffect(() => {
    let t = 0;
    const read = () => {
      const sel = window.getSelection();
      const text = sel?.toString().replace(/\s+/g, ' ').trim() ?? '';
      if (!sel || sel.rangeCount === 0 || text.length < 2 || text.length > 600) { setAt(null); return; }
      const node = sel.getRangeAt(0).commonAncestorContainer;
      const el = node instanceof Element ? node : node.parentElement;
      if (!el?.closest('main') || el.closest('.coach-panel, textarea, input')) { setAt(null); return; }
      const r = sel.getRangeAt(0).getBoundingClientRect();
      if (!r.width && !r.height) { setAt(null); return; }
      const x = Math.min(Math.max(8, r.left + r.width / 2), window.innerWidth - 8);
      const below = r.bottom + 48 < window.innerHeight;
      setAt({ x, y: below ? r.bottom + 8 : Math.max(8, r.top - 44), text });
    };
    const soon = () => { clearTimeout(t); t = window.setTimeout(read, 180); };
    document.addEventListener('selectionchange', soon);
    window.addEventListener('scroll', soon, true);
    window.addEventListener('resize', soon);
    return () => { clearTimeout(t); document.removeEventListener('selectionchange', soon); window.removeEventListener('scroll', soon, true); window.removeEventListener('resize', soon); };
  }, []);
  if (!at) return null;
  return (
    <button type="button" className="coach-chip" style={{ left: at.x, top: at.y }}
      onPointerDown={e => e.preventDefault() /* keep the selection while the chip is pressed */}
      onClick={() => { openCoach(at.text); window.getSelection()?.removeAllRanges(); setAt(null); }}>
      Ask the coach about this
    </button>
  );
}

function CoachPanel() {
  const s = useShown();
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<Element | null>(document.activeElement);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const { user } = useCloud(cloud);
  const [, redraw] = useState(0);
  // The conversation belongs to the page: leave and come back, or close and reopen, and it is still there.
  const [key, setKey] = useState(pageKey);
  const [turns, setTurnsRaw] = useState<Turn[]>(() => loadTurns(pageKey()));
  const setTurns = (f: (t: Turn[]) => Turn[]) => setTurnsRaw(t => { const n = f(t); saveTurns(key, n); return n; });
  const [text, setText] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [fail, setFail] = useState<Fail | null>(null);
  const turn = useRef(0);

  useEffect(() => {
    const moved = () => { const k = pageKey(); setKey(k); setTurnsRaw(loadTurns(k)); setPending(null); setFail(null); turn.current++; };
    window.addEventListener('hashchange', moved);
    document.body.classList.add('coach-open');
    return () => { window.removeEventListener('hashchange', moved); document.body.classList.remove('coach-open'); turn.current++; };
  }, []);
  useLayoutEffect(() => { input.current?.focus(); }, [s.nonce]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [turns, pending]);

  const close = () => { set({ open: false, quote: null }); (opener.current as HTMLElement | null)?.focus?.(); };
  const consent = coach.consented(); // read each render, so turning the coach off in Settings takes effect
  const quote = s.quote;
  const send = async () => {
    const typed = text.trim();
    if ((!typed && !quote) || pending !== null) return;
    const q = quote ? askAbout(quote, typed) : typed;
    if (!consent) { coach.setConsent(true); redraw(n => n + 1); }
    const mine = ++turn.current;
    setPending(q);
    setFail(null);
    setText('');
    set({ quote: null });
    const ctx = shown.ctx;
    const page = ctx?.screen ? (document.querySelector('main') as HTMLElement | null)?.innerText ?? '' : '';
    // A question still open on screen has options that can still be picked: the coach then helps with the numbers but keeps the answer back.
    const open = !!document.querySelector('main .opt:not([disabled])');
    const system = page ? tutorSystemWithScreen(ctx ?? {}, page, open) : tutorSystem(ctx);
    const r = await settle(() => coach.chat({ system, prompt: chatPrompt(turns, q) }));
    if (mine !== turn.current) return;
    setPending(null);
    if (r.ok) setTurns(t => trimTurns([...t, { q, a: r.value }], 20));
    else { setFail({ message: r.message, reason: r.reason }); setText(typed); if (quote) set({ quote }); }
    input.current?.focus();
  };
  const out = fail?.reason === 'signed-out' || !user;
  const limited = fail?.reason === 'limit' || coach.left() === 0;

  return (
    <aside ref={panel} className="coach-panel" aria-labelledby="ask-title" onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2 className="h2" id="ask-title" style={{ margin: 0 }}>Coach</h2>
        <div className="row" style={{ gap: 4 }}>
          {turns.length > 0 && <button type="button" className="linkbtn" onClick={() => { turn.current++; setPending(null); setTurns(() => []); input.current?.focus(); }}>Clear</button>}
          <button type="button" className="iconbtn" aria-label="Close the coach" onClick={close}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      </div>
      <span className="small">Ask anything about machine learning or Google Cloud, or select text on the screen and ask about it. Powered by Gemini and can be wrong, so check what matters in the Google Cloud docs. It never changes your score or progress.</span>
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
          <div ref={log} className="coach-log stack" role="log" aria-live="polite" aria-label="Conversation with the coach" tabIndex={0}>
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
            {turns.length === 0 && pending === null && <span className="small">Nothing asked on this page yet.</span>}
          </div>
          {fail && <div className="panel panel-warn" role="status">{fail.message}</div>}
          {limited && !fail ? <div className="panel panel-warn" role="status">That is all the coach can do today. It is back tomorrow.</div> : null}
          <form className="stack" style={{ gap: 8 }} onSubmit={e => { e.preventDefault(); void send(); }}>
            {quote && (
              <div className="coach-quote">
                <span className="small" style={{ fontWeight: 650 }}>About this text</span>
                <q>{quote.length > 240 ? `${quote.slice(0, 240)}…` : quote}</q>
                <button type="button" className="linkbtn" onClick={() => set({ quote: null })}>Remove</button>
              </div>
            )}
            <label className="stack" style={{ gap: 6 }}>
              <span style={{ fontWeight: 800 }}>{quote ? 'What do you want to know? Leave it empty to have it explained.' : 'Your question'}</span>
              <textarea
                ref={input}
                rows={3}
                maxLength={500}
                spellCheck
                value={text}
                disabled={limited}
                style={{ width: '100%', font: 'inherit', padding: 10, borderRadius: 12, border: '1px solid var(--line-strong)', resize: 'vertical' }}
                onChange={e => setText(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); } }}
              />
              <span className="small">Enter sends. Shift and Enter adds a new line. {coach.left()} questions left today.</span>
            </label>
            <div className="row">
              {!limited && <MicButton what="your question" onText={t => setText(x => addSpoken(x, t).slice(0, 500))} />}
              <button type="submit" className="btn btn-primary" disabled={(!text.trim() && !quote) || pending !== null || limited}>{pending !== null ? 'Thinking…' : 'Send'}</button>
            </div>
          </form>
        </>
      )}
    </aside>
  );
}
