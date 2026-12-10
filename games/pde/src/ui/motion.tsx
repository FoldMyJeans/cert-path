import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { MotionPref } from '../engine/game';

interface Ctx { reduced: boolean; announce: (text: string) => void }
const MotionCtx = createContext<Ctx>({ reduced: false, announce: () => {} });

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
  // Clearing first makes a repeated message announce again.
  const announce = useCallback((text: string) => { setMsg(''); setTimeout(() => setMsg(text), 30); }, []);
  return (
    <MotionCtx.Provider value={{ reduced, announce }}>
      {children}
      <div className="sr" aria-live="polite" role="status">{msg}</div>
    </MotionCtx.Provider>
  );
}

export const useMotion = () => useContext(MotionCtx);
