import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { MotionPref } from '../engine/game';

interface Ctx { reduced: boolean; announce: (text: string) => void; hush: () => void }
const MotionCtx = createContext<Ctx>({ reduced: false, announce: () => {}, hush: () => {} });

export function MotionProvider({ pref, children }: { pref: MotionPref; children: ReactNode }) {
  const [system, setSystem] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return;
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const f = () => setSystem(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  const reduced = pref === 'reduced' || (pref === 'system' && system);
  useEffect(() => { document.documentElement.dataset.motion = reduced ? 'reduced' : 'full'; }, [reduced]);
  // A new screen starts with an empty status region, so an old announcement is never read out of context.
  useEffect(() => {
    const clear = () => setMsg('');
    window.addEventListener('hashchange', clear);
    return () => window.removeEventListener('hashchange', clear);
  }, []);
  // Clearing first makes a repeated message announce again. A message clears itself after it has been read,
  // so the next step never starts with the last step's text in the status region.
  const timers = useRef<number[]>([]);
  const said = useRef(0);
  // Each new step or incident clears the status, so the last step's result is never read under the new heading.
  // A message given in the same moment as the step change is kept.
  const hush = useCallback(() => {
    if (Date.now() - said.current < 300) return;
    timers.current.forEach(clearTimeout); setMsg('');
  }, []);
  const announce = useCallback((text: string) => {
    said.current = Date.now();
    timers.current.forEach(clearTimeout);
    setMsg('');
    timers.current = [window.setTimeout(() => setMsg(text), 30), window.setTimeout(() => setMsg(''), 8000)];
  }, []);
  return (
    <MotionCtx.Provider value={{ reduced, announce, hush }}>
      {children}
      <div className="sr" aria-live="polite" role="status">{msg}</div>
    </MotionCtx.Provider>
  );
}

export const useMotion = () => useContext(MotionCtx);
