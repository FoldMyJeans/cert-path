// The only file that imports the Firebase SDK. cloud.ts and profile.ts load it with import() when a
// player signs in or was signed in before, so a player who never signs in downloads none of it.
// Paths and fields here match firebase/firestore.rules exactly; change both together.
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  browserLocalPersistence, browserPopupRedirectResolver, deleteUser, getAuth, getRedirectResult, GoogleAuthProvider,
  initializeAuth, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut, type Auth, type User,
} from 'firebase/auth';
import {
  collection, doc, getDoc, getDocs, getFirestore, query, runTransaction, serverTimestamp, setDoc, where, writeBatch,
  type DocumentReference, type Firestore, type Timestamp,
} from 'firebase/firestore/lite';
import { firebaseConfig } from './config';
import type { SaveCopy } from './merge';

export type { User };

/** One day of one game, as stored in players/{uid}/history/{game}_{day}. */
export interface HistoryEntry { game: string; day: string; score: number; stats: Record<string, number> }

let auth: Auth | undefined;
let db: Firestore | undefined;
// Set while a whole account is being deleted, so no game on the page writes a doc back in the meantime.
let blocked = false;

function start(): { auth: Auth; db: Firestore } {
  if (!auth || !db) {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    try {
      // Local persistence keeps the player signed in across visits and across every game on the site.
      auth = initializeAuth(app, { persistence: browserLocalPersistence, popupRedirectResolver: browserPopupRedirectResolver });
    } catch {
      auth = getAuth(app); // Already started on this page, for example after a hot reload.
    }
    db = getFirestore(app);
  }
  return { auth, db };
}

const store = () => start().db;
const gameRef = (uid: string, game: string) => doc(store(), 'players', uid, 'games', game);
const historyRef = (uid: string, h: HistoryEntry) => doc(store(), 'players', uid, 'history', `${h.game}_${h.day}`);
const profileRef = (uid: string) => doc(store(), 'players', uid);
const nameRef = (name: string) => doc(store(), 'usernames', name);
const millis = (t: unknown) => (t as Timestamp | undefined)?.toMillis?.() ?? 0;
const historyData = (h: HistoryEntry) => ({ game: h.game, day: h.day, score: h.score, stats: h.stats, updatedAt: serverTimestamp(), v: 1 });

// ---- sign in ----

export function watchUser(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(start().auth, cb);
}

export const currentUid = (): string | null => start().auth.currentUser?.uid ?? null;

/** Resolves once the remembered sign in, if any, is restored. The user itself arrives through watchUser. */
export async function whenReady(): Promise<void> {
  await start().auth.authStateReady();
}

/** Surfaces the outcome of a redirect sign in, then waits like whenReady. */
export async function finishRedirect(): Promise<void> {
  await getRedirectResult(start().auth);
  await whenReady();
}

export async function popupSignIn(): Promise<void> {
  await signInWithPopup(start().auth, new GoogleAuthProvider());
}

export async function redirectSignIn(): Promise<void> {
  await signInWithRedirect(start().auth, new GoogleAuthProvider());
}

export async function logOut(): Promise<void> {
  await signOut(start().auth);
}

// ---- game saves and history ----

export async function readCopy(uid: string, game: string): Promise<SaveCopy | null> {
  const snap = await getDoc(gameRef(uid, game));
  if (!snap.exists()) return null;
  const d = snap.data();
  if (typeof d.save !== 'string') return null;
  return { save: d.save, score: typeof d.score === 'number' ? d.score : 0, updatedAtMs: millis(d.updatedAt) };
}

/**
 * The game doc, plus today's history entry in the same write when one is given.
 * Guarded: inside one transaction it reads the cloud copy first and refuses to replace a copy with a higher
 * score (another device got further while this one was open). Then it returns 'behind' and writes nothing,
 * and the caller runs the sign in merge again, which loads the better copy. force skips the guard, for the
 * merge's own decision and for a deliberate reset.
 */
export async function writeCopy(uid: string, game: string, save: string, score: number, history: HistoryEntry | null, force = false): Promise<'ok' | 'behind'> {
  if (blocked) return 'ok';
  const data = { save, score, updatedAt: serverTimestamp(), v: 1 };
  if (force) {
    if (!history) { await setDoc(gameRef(uid, game), data); return 'ok'; }
    const batch = writeBatch(store());
    batch.set(gameRef(uid, game), data);
    batch.set(historyRef(uid, history), historyData(history));
    await batch.commit();
    return 'ok';
  }
  return runTransaction(store(), async tx => {
    const snap = await tx.get(gameRef(uid, game));
    const cloudScore = snap.exists() && typeof snap.data().score === 'number' ? (snap.data().score as number) : -Infinity;
    if (cloudScore > score) return 'behind' as const;
    tx.set(gameRef(uid, game), data);
    if (history) tx.set(historyRef(uid, history), historyData(history));
    return 'ok' as const;
  });
}

export async function writeHistory(uid: string, history: HistoryEntry): Promise<void> {
  if (blocked) return;
  await setDoc(historyRef(uid, history), historyData(history));
}

export async function readHistory(uid: string, game?: string): Promise<(HistoryEntry & { updatedAtMs: number })[]> {
  const col = collection(store(), 'players', uid, 'history');
  const snap = await getDocs(game ? query(col, where('game', '==', game)) : col);
  return snap.docs.map(s => {
    const d = s.data();
    return {
      game: String(d.game), day: String(d.day), score: typeof d.score === 'number' ? d.score : 0,
      stats: (d.stats && typeof d.stats === 'object' ? d.stats : {}) as Record<string, number>, updatedAtMs: millis(d.updatedAt),
    };
  });
}

// Firestore allows 500 writes per batch.
async function deleteAll(refs: DocumentReference[]): Promise<void> {
  for (let i = 0; i < refs.length; i += 450) {
    const batch = writeBatch(store());
    for (const r of refs.slice(i, i + 450)) batch.delete(r);
    await batch.commit();
  }
}

/** This game's save and every history entry of this game. */
export async function deleteGame(uid: string, game: string): Promise<void> {
  const history = await getDocs(query(collection(store(), 'players', uid, 'history'), where('game', '==', game)));
  await deleteAll([gameRef(uid, game), ...history.docs.map(d => d.ref)]);
}

// ---- profile and username ----

export async function readProfile(uid: string): Promise<{ username: string; createdAt: Timestamp; updatedAtMs: number } | null> {
  const snap = await getDoc(profileRef(uid));
  if (!snap.exists()) return null;
  const d = snap.data();
  return typeof d.username === 'string' ? { username: d.username, createdAt: d.createdAt as Timestamp, updatedAtMs: millis(d.updatedAt) } : null;
}

/** The uid that holds the name, or null when it is free. */
export async function nameOwner(name: string): Promise<string | null> {
  const snap = await getDoc(nameRef(name));
  return snap.exists() ? String(snap.data().uid) : null;
}

/**
 * Reserves the name and points the profile at it in one write. On a rename the old name is released in
 * the same write. createdAt is the server time on the first claim and copied unchanged after that.
 */
export async function claimName(uid: string, name: string, current: { username: string; createdAt: Timestamp } | null): Promise<void> {
  const batch = writeBatch(store());
  batch.set(nameRef(name), { uid });
  batch.set(profileRef(uid), { username: name, createdAt: current?.createdAt ?? serverTimestamp(), updatedAt: serverTimestamp(), v: 1 });
  if (current && current.username !== name) batch.delete(nameRef(current.username));
  await batch.commit();
}

/**
 * Deletes every save, every history entry, the profile and the username, then removes the sign in record
 * when Firebase allows it (it needs a recent sign in) and signs out. Returns whether the record went too.
 */
export async function deleteAccount(uid: string): Promise<boolean> {
  blocked = true;
  try {
    const players = (sub: string) => getDocs(collection(store(), 'players', uid, sub));
    const [games, history, profile] = await Promise.all([players('games'), players('history'), readProfile(uid)]);
    await deleteAll([...games.docs, ...history.docs].map(d => d.ref));
    // The profile goes first or together with the name: the rules only release a name the profile no longer holds.
    const batch = writeBatch(store());
    batch.delete(profileRef(uid));
    if (profile && (await nameOwner(profile.username)) === uid) batch.delete(nameRef(profile.username));
    await batch.commit();
    // A second sweep, for anything a game on another device wrote while the first one ran.
    const [games2, history2] = await Promise.all([players('games'), players('history')]);
    await deleteAll([...games2.docs, ...history2.docs].map(d => d.ref));
    let recordRemoved = false;
    const user = start().auth.currentUser;
    if (user?.uid === uid) {
      try { await deleteUser(user); recordRemoved = true; } catch { await signOut(start().auth).catch(() => undefined); }
    }
    return recordRemoved;
  } finally {
    blocked = false;
  }
}
