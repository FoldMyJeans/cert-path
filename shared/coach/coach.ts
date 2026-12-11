// The Gemini coach every Tycho game can use: explain a wrong pick, check an answer the player wrote
// in their own words, or answer a question, always from the facts the game passes in.
//
// Rules the module enforces, so no game has to remember them:
// - Off until coachEnabled (App Check site key set). Off means no network and no AI code download.
// - Signed in players only: the free quota belongs to the project, so strangers cannot drain it.
// - The player agrees once (CONSENT_KEY) that what they type goes to Google's free Gemini API.
// - A daily cap per browser, a cache for repeat requests, a 20 second timeout, one retry when busy.
// Every call resolves to a CoachResult and never throws.
import { SIGNED_IN_KEY, dayOf, isOffline } from '../cloud/util';
import { coachConfig, coachEnabled } from './config';
import { askPrompt, cacheKey, checkPrompt, clean, parseCheck, systemPrompt, whyPrompt, type Check, type Persona } from './prompt';

export type CoachReason = 'off' | 'signed-out' | 'consent' | 'limit' | 'busy' | 'offline' | 'error';
export type CoachResult<T> = { ok: true; value: T; cached: boolean } | { ok: false; reason: CoachReason; message: string };

export const CONSENT_KEY = 'tycho.coach.consent';
const COUNT_KEY = 'tycho.coach.count';
const CACHE_KEY = 'tycho.coach.cache';
const CACHE_MAX = 120;
const TIMEOUT_MS = 20_000;
const RETRY_MS = 2_500;

/** What the player sees for each failure. Plain, short, says what to do. */
export const MESSAGES: Record<CoachReason, string> = {
  off: 'The coach is not switched on yet.',
  'signed-out': 'Sign in with Google to use the coach.',
  consent: 'Turn the coach on first.',
  limit: 'That is all the coach can do today. It is back tomorrow.',
  busy: 'The coach is busy. Try again in a minute.',
  offline: 'You are offline. The coach needs a connection.',
  error: 'The coach could not answer. Try again.',
};

/** The privacy line a game shows before the player turns the coach on. */
export const CONSENT_TEXT =
  'The coach uses Google Gemini on its free plan. What you type and the level you are on are sent to Google, which may use them to improve its products. Do not type anything personal.';

type Gemini = typeof import('./gemini');
export interface CoachDeps {
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  signedIn?: () => Promise<boolean>;
  load?: () => Promise<Gemini>;
  now?: () => Date;
  wait?: (ms: number) => Promise<void>;
  enabled?: boolean;
}

export interface Coach {
  /** Why the right choice fits and the pick does not. */
  why(a: { facts: string[]; situation: string; picked: string; right: string; persona?: Persona }): Promise<CoachResult<string>>;
  /** A verdict on an answer the player wrote in their own words. */
  check(a: { facts: string[]; task: string; answer: string; persona?: Persona }): Promise<CoachResult<Check>>;
  /** A free question, answered from the facts. */
  ask(a: { facts: string[]; question: string; persona?: Persona }): Promise<CoachResult<string>>;
  /** An open question with the caller's own system instruction. Not cached; the caller keeps the facts and history in the prompt. */
  chat(a: { system: string; prompt: string }): Promise<CoachResult<string>>;
  /** Whether the coach can be offered at all on this page. */
  readonly enabled: boolean;
  consented(): boolean;
  setConsent(on: boolean): void;
  /** Calls left today in this browser. */
  left(): number;
}

async function defaultSignedIn(storage: CoachDeps['storage']): Promise<boolean> {
  if (storage?.getItem(SIGNED_IN_KEY) !== '1') return false;
  try {
    const fb = await import('../cloud/firebase');
    await fb.whenReady();
    return fb.currentUid() !== null;
  } catch {
    return false;
  }
}

function reasonFor(e: unknown): CoachReason {
  const err = e as { code?: unknown; status?: unknown; message?: unknown; customErrorData?: { status?: unknown } } | null;
  const status = Number(err?.customErrorData?.status ?? err?.status ?? 0);
  const text = `${String(err?.code ?? '')} ${String(err?.message ?? '')}`.toLowerCase();
  if (isOffline(e) || text.includes('fetch-error') || text.includes('failed to fetch')) return 'offline';
  if (status === 429 || status === 503 || text.includes('resource_exhausted') || text.includes('quota') || text.includes('overloaded')) return 'busy';
  return 'error';
}

export function createCoach(deps: CoachDeps = {}): Coach {
  const storage = deps.storage ?? globalThis.localStorage;
  const enabled = deps.enabled ?? coachEnabled;
  const now = deps.now ?? (() => new Date());
  const wait = deps.wait ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const load = deps.load ?? (() => import('./gemini'));
  const signedIn = deps.signedIn ?? (() => defaultSignedIn(storage));

  const read = (k: string) => { try { return storage?.getItem(k) ?? null; } catch { return null; } };
  const write = (k: string, v: string) => { try { storage?.setItem(k, v); } catch { /* full or blocked */ } };

  const used = () => {
    const [day, n] = (read(COUNT_KEY) ?? '').split('|');
    return day === dayOf(now()) ? Number(n) || 0 : 0;
  };
  const spend = () => write(COUNT_KEY, `${dayOf(now())}|${used() + 1}`);

  const cacheGet = (k: string): string | null => {
    try { return (JSON.parse(read(CACHE_KEY) ?? '{}') as Record<string, string>)[k] ?? null; } catch { return null; }
  };
  const cachePut = (k: string, v: string) => {
    let all: Record<string, string> = {};
    try { all = JSON.parse(read(CACHE_KEY) ?? '{}') as Record<string, string>; } catch { /* start over */ }
    delete all[k];
    all[k] = v;
    const keys = Object.keys(all);
    for (const old of keys.slice(0, Math.max(0, keys.length - CACHE_MAX))) delete all[old];
    write(CACHE_KEY, JSON.stringify(all));
  };

  const fail = <T>(reason: CoachReason): CoachResult<T> => ({ ok: false, reason, message: MESSAGES[reason] });

  async function call(system: string, prompt: string, json: boolean, useCache: boolean): Promise<CoachResult<string>> {
    if (!enabled) return fail('off');
    if (read(CONSENT_KEY) !== '1') return fail('consent');
    const key = cacheKey([coachConfig.model, json ? 'j' : 't', system, prompt]);
    const hit = useCache ? cacheGet(key) : null;
    if (hit !== null) return { ok: true, value: hit, cached: true };
    if (used() >= coachConfig.dailyLimit) return fail('limit');
    if (!(await signedIn())) return fail('signed-out');
    if (globalThis.navigator?.onLine === false) return fail('offline');

    let gemini: Gemini;
    try { gemini = await load(); } catch (e) { return fail(reasonFor(e)); }
    for (let attempt = 0; ; attempt++) {
      spend();
      try {
        const text = await Promise.race([
          gemini.generate(system, prompt, json),
          wait(TIMEOUT_MS).then(() => { throw Object.assign(new Error('timeout'), { status: 503 }); }),
        ]);
        if (!text.trim()) return fail('error');
        if (useCache) cachePut(key, text);
        return { ok: true, value: text, cached: false };
      } catch (e) {
        const reason = reasonFor(e);
        if (reason !== 'busy' || attempt > 0 || used() >= coachConfig.dailyLimit) return fail(reason);
        await wait(RETRY_MS);
      }
    }
  }

  return {
    enabled,
    consented: () => read(CONSENT_KEY) === '1',
    setConsent: (on) => { try { if (on) storage?.setItem(CONSENT_KEY, '1'); else storage?.removeItem(CONSENT_KEY); } catch { /* blocked */ } },
    left: () => Math.max(0, coachConfig.dailyLimit - used()),

    async why(a) {
      const r = await call(systemPrompt(a.persona), whyPrompt(a), false, true);
      return r.ok ? { ...r, value: clean(r.value) } : r;
    },
    async ask(a) {
      const r = await call(systemPrompt(a.persona), askPrompt(a), false, true);
      return r.ok ? { ...r, value: clean(r.value) } : r;
    },
    async chat(a) {
      const r = await call(a.system, a.prompt, false, false);
      return r.ok ? { ...r, value: clean(r.value) } : r;
    },
    async check(a) {
      // Not cached, so trying again with the same words gets a fresh look.
      const r = await call(systemPrompt(a.persona), checkPrompt(a), true, false);
      if (!r.ok) return r;
      const v = parseCheck(r.value);
      return v ? { ok: true, value: v, cached: false } : fail('error');
    },
  };
}
