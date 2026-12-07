import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { MotionPref } from '../engine/game';

interface Ctx { reduced: boolean; announce: (text: string) => void }
const MotionCtx = createContext<Ctx>({ reduced: false, announce: () => {} });

export function MotionProvider({ pref, children, screen }: { pref: MotionPref; children: ReactNode; /** Changes with the screen: the status line clears, so it never reads out the last screen's news. */ screen?: string }) {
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
  useEffect(() => { setMsg(''); }, [screen]);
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
