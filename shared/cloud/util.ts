// Small pure helpers shared by cloud.ts and profile.ts. No Firebase import.

/** localStorage: '1' while signed in, shared by every game on the site, so a later visit loads Firebase. */
export const SIGNED_IN_KEY = 'tycho.cloud.signedIn';

/** localStorage: the uid whose whole account is being deleted right now. Every game in every tab stops writing for it. */
export const DELETING_KEY = 'tycho.cloud.deleting';

/** localStorage key of a game's progress summary ({ stats, score, at, owner }), written on every save for the hub page. */
export const summaryKey = (game: string) => `tycho.summary.${game}`;

/** Game ids name the cloud docs; firestore.rules accepts these only. */
export const validGame = (game: string) => /^[a-z0-9]{2,12}$/.test(game);

/** Local calendar day as YYYY-MM-DD, so a late evening session counts for that evening. */
export function dayOf(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** At most 20 finite numbers under plain keys; everything else is dropped. */
export function cleanStats(stats: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!stats || typeof stats !== 'object') return out;
  for (const [k, v] of Object.entries(stats)) {
    if (Object.keys(out).length >= 20) break;
    if (/^[A-Za-z0-9_]{1,40}$/.test(k) && !k.startsWith('__') && typeof v === 'number' && Number.isFinite(v)) out[k] = v;
  }
  return out;
}

export const isOffline = (e: unknown) => {
  const code = String((e as { code?: unknown } | null)?.code ?? '');
  return globalThis.navigator?.onLine === false || code === 'unavailable' || code === 'auth/network-request-failed';
};

/** Usernames are stored lowercase. Returns the normalised name, or a plain message saying what to fix. */
export function checkUsername(raw: string): { name: string } | { error: string } {
  const name = raw.trim().toLowerCase();
  if (name.length < 3) return { error: 'Use at least 3 characters.' };
  if (name.length > 20) return { error: 'Use at most 20 characters.' };
  if (!/^[a-z0-9_]+$/.test(name)) return { error: 'Use only letters, numbers and underscores.' };
  return { name };
}
