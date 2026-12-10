// The player's account across every Tycho game: a unique username, the progress dashboard, and
// deleting everything. No Firebase code is imported here; firebase.ts is loaded with import() only
// when the player is signed in. Every function resolves to a Result and never throws.
import { cloudEnabled } from './config';
import { checkUsername, DELETING_KEY, isOffline, SIGNED_IN_KEY, validGame } from './util';

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export interface Profile { username: string; createdAtMs: number; updatedAtMs: number }

/** One game on one day: the score and stats the game reported, last updated at updatedAtMs. */
export interface HistoryPoint { game: string; day: string; score: number; stats: Record<string, number>; updatedAtMs: number }

type Fb = typeof import('./firebase');

const OFFLINE = 'You are offline. Try again when you are back online.';
const FAILED = 'Something went wrong. Try again.';
const fail = <T>(error: string): Result<T> => ({ ok: false, error });
const done = <T>(value: T): Result<T> => ({ ok: true, value });
const messageFor = (e: unknown) => (isOffline(e) ? OFFLINE : FAILED);

const rememberedSignIn = () => { try { return globalThis.localStorage?.getItem(SIGNED_IN_KEY) === '1'; } catch { return false; } };

// Firebase is loaded only for a player who is, or was, signed in.
async function session(): Promise<{ m: Fb; uid: string } | { error: string }> {
  if (!cloudEnabled) return { error: 'Cloud save is not set up.' };
  if (!rememberedSignIn()) return { error: 'Sign in first.' };
  try {
    const m = await import('./firebase');
    await m.whenReady();
    const uid = m.currentUid();
    return uid ? { m, uid } : { error: 'Sign in first.' };
  } catch (e) {
    return { error: messageFor(e) };
  }
}

/** The signed in player's profile, or null when they have not picked a username yet. */
export async function getProfile(): Promise<Result<Profile | null>> {
  const s = await session();
  if ('error' in s) return fail(s.error);
  try {
    const p = await s.m.readProfile(s.uid);
    return done(p && { username: p.username, createdAtMs: p.createdAt?.toMillis?.() ?? 0, updatedAtMs: p.updatedAtMs });
  } catch (e) {
    return fail(messageFor(e));
  }
}

/**
 * Whether the name can be claimed by this player: nobody holds it, or they already do.
 * One read. The name is lowercased first; an invalid name comes back as an error saying what to fix.
 */
export async function isUsernameFree(name: string): Promise<Result<boolean>> {
  const checked = checkUsername(name);
  if ('error' in checked) return fail(checked.error);
  const s = await session();
  if ('error' in s) return fail(s.error);
  try {
    const owner = await s.m.nameOwner(checked.name);
    return done(owner === null || owner === s.uid);
  } catch (e) {
    return fail(messageFor(e));
  }
}

/**
 * Claims the name (lowercased) as this player's username, in one write that also updates the profile
 * and, on a rename, frees the old name. Resolves to the name as stored.
 */
export async function claimUsername(name: string): Promise<Result<string>> {
  const checked = checkUsername(name);
  if ('error' in checked) return fail(checked.error);
  const s = await session();
  if ('error' in s) return fail(s.error);
  try {
    const current = await s.m.readProfile(s.uid);
    if (current?.username === checked.name) return done(checked.name);
    if ((await s.m.nameOwner(checked.name)) !== null) return fail('That name is taken.');
    await s.m.claimName(s.uid, checked.name, current);
    return done(checked.name);
  } catch (e) {
    // Someone claimed it between the check and the write: the rules refuse to overwrite their name.
    if ((e as { code?: unknown } | null)?.code === 'permission-denied') return fail('That name is taken.');
    return fail(messageFor(e));
  }
}

/**
 * The player's daily history for the dashboard, oldest day first. Pass a game id for one game only.
 * Each game writes at most one entry per day, so a year of one game is about 365 small reads.
 */
export async function listHistory(game?: string): Promise<Result<HistoryPoint[]>> {
  if (game !== undefined && !validGame(game)) return fail('Unknown game.');
  const s = await session();
  if ('error' in s) return fail(s.error);
  try {
    const points = await s.m.readHistory(s.uid, game);
    points.sort((a, b) => a.day.localeCompare(b.day) || a.game.localeCompare(b.game));
    return done(points);
  } catch (e) {
    return fail(messageFor(e));
  }
}

/**
 * Deletes everything this player has in the cloud: every game save, every history entry, the profile
 * and the username. Then it removes the Google sign in record if Firebase allows it (it needs a recent
 * sign in) and signs out of every game. Progress saved in this browser is left alone.
 * Resolves to whether the sign in record was removed too; if not, the owner can remove it on request.
 */
export async function deleteAccountData(): Promise<Result<{ signInRecordRemoved: boolean }>> {
  const s = await session();
  if ('error' in s) return fail(s.error);
  const flag = (on: boolean) => { try { if (on) globalThis.localStorage?.setItem(DELETING_KEY, s.uid); else globalThis.localStorage?.removeItem(DELETING_KEY); } catch { /* nothing to do */ } };
  flag(true); // every game in every tab of this browser stops writing for this account
  try {
    const signInRecordRemoved = await s.m.deleteAccount(s.uid);
    try { globalThis.localStorage?.removeItem(SIGNED_IN_KEY); } catch { /* nothing to do */ }
    return done({ signInRecordRemoved });
  } catch (e) {
    return fail(messageFor(e));
  } finally {
    flag(false);
  }
}
