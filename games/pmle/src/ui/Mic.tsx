import { useEffect, useRef, useState } from 'react';

// Speak instead of typing, with the browser's own speech to text. Chrome and Edge have it (the audio goes to the
// browser maker's service); Firefox does not, and there the button is not shown at all.

interface Rec {
  lang: string; interimResults: boolean; continuous: boolean;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
}
type RecCtor = new () => Rec;

const ctor = (): RecCtor | null => {
  const w = globalThis as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/** A microphone button. Each finished phrase is handed to onText, to add to the box. */
export function MicButton({ onText, what = 'your answer' }: { onText: (t: string) => void; what?: string }) {
  const [on, setOn] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const rec = useRef<Rec | null>(null);
  const send = useRef(onText);
  send.current = onText;
  useEffect(() => () => rec.current?.abort(), []);
  const Ctor = ctor();
  if (!Ctor) return null;
  const toggle = () => {
    if (on) { rec.current?.stop(); return; }
    const r = new Ctor();
    r.lang = document.documentElement.lang || 'en';
    r.interimResults = false;
    r.continuous = true;
    r.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) send.current(e.results[i][0].transcript.trim());
    };
    r.onerror = e => setErr(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'The browser did not allow the microphone.' : e.error === 'no-speech' ? 'Nothing was heard. Try again.' : 'Speech to text stopped. Try again.');
    r.onend = () => { setOn(false); rec.current = null; };
    try { r.start(); rec.current = r; setOn(true); setErr(null); } catch { setErr('Speech to text could not start.'); }
  };
  return (
    <span className="row" style={{ gap: 6 }}>
      <button type="button" className="iconbtn mic" aria-pressed={on} aria-label={on ? 'Stop listening' : `Say ${what} out loud`}
        title={on ? 'Stop listening' : 'Speak instead of typing. Your browser turns it into text.'} onClick={toggle}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
      </button>
      <span className="small" role="status">{on ? 'Listening…' : err ?? ''}</span>
    </span>
  );
}

/** Adds spoken text to what is already in the box, with one space between. */
export const addSpoken = (had: string, t: string): string => (had.trim() ? `${had.replace(/\s+$/, '')} ${t}` : t);
