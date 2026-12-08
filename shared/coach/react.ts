import { useCallback, useRef, useState } from 'react';
import { MESSAGES, type CoachResult } from './coach';

export type CoachState<T> =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'done'; value: T }
  | { phase: 'failed'; message: string; reason: string };

/** Runs a request and never rejects: a thrown error becomes a failed result, so the UI never stays on loading. */
export async function settle<T>(req: () => Promise<CoachResult<T>>): Promise<CoachResult<T>> {
  try { return await req(); } catch { return { ok: false, reason: 'error', message: MESSAGES.error }; }
}

/**
 * Runs one coach request at a time and tracks it for the UI. A newer run replaces an older one,
 * so a slow answer for the previous level never shows up on the next.
 */
export function useCoachRequest<T>(): { state: CoachState<T>; run: (req: () => Promise<CoachResult<T>>) => Promise<void>; reset: () => void } {
  const [state, setState] = useState<CoachState<T>>({ phase: 'idle' });
  const turn = useRef(0);
  const run = useCallback(async (req: () => Promise<CoachResult<T>>) => {
    const mine = ++turn.current;
    setState({ phase: 'loading' });
    const r = await settle(req);
    if (mine !== turn.current) return;
    setState(r.ok ? { phase: 'done', value: r.value } : { phase: 'failed', message: r.message, reason: r.reason });
  }, []);
  const reset = useCallback(() => { turn.current++; setState({ phase: 'idle' }); }, []);
  return { state, run, reset };
}
