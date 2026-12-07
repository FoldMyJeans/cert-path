// Optional cloud save, shared by every Tycho game. Headless: the game draws its own button and chip.
// localStorage stays the real save and the offline cache; the cloud copy follows it.
// No Firebase code is imported here. firebase.ts is loaded with import() only when cloud save is
// configured and the player signs in, or signed in on an earlier visit.
import { cloudEnabled } from './config';
import { pickWinner, type SaveCopy } from './merge';
import { cleanStats, dayOf, isOffline, SIGNED_IN_KEY as SIGNED_IN, summaryKey, validGame } from './util';
import type { HistoryEntry } from './firebase';

/**
 * off: no Firebase config (or a bad game id), cloud save does not exist. signed-out: configured, nobody signed in.
 * signing-in: Google sign in, or restoring an earlier sign in. syncing: reading or writing the cloud copy.
 * synced: the cloud copy matches this browser. offline: no network, will try again later.
 * popup-blocked: the browser blocked the Google sign in window; ask the player to allow pop-ups and try again.
 * error: something else failed; play and local saves carry on.
 */
export type CloudStatus = 'off' | 'signed-out' | 'signing-in' | 'popup-blocked' | 'syncing' | 'synced' | 'offline' | 'error';

/** As Google sign in provides them. Any field can be null. */
export interface CloudUser { name: string | null; email: string | null; photoUrl: string | null }

export interface CloudSnapshot { status: CloudStatus; user: CloudUser | null }

export interface CloudSaveOptions {
  /** The game's id: 2 to 12 lowercase letters or digits, for example 'pde'. It names the cloud docs. */
  game: string;
  /** The game's localStorage key, for example 'tycho.v1'. */
  storageKey: string;
  /** Progress measure of a parsed save, higher is further along. Decides which copy wins at sign in. */
  score: (save: unknown) => number;
  /** Called with the parsed cloud save when it beats the local one. The game reloads its state from it. */
  apply: (save: unknown) => void;
  /**
   * Optional numbers for the progress dashboard, stored once a day per game, for example
   * { levels: 12, reviews: 40, accuracy: 0.82 }. At most 20 keys of letters, digits and underscores;
   * anything else is dropped.
   */
  stats?: (save: unknown) => Record<string, number>;
}

export interface CloudSave {
  readonly status: CloudStatus;
  readonly user: CloudUser | null;
  /** Same object until something changes, for useSyncExternalStore. */
  getSnapshot(): CloudSnapshot;
  /** Calls the listener after every change of status or user. Returns the unsubscribe function. */
  subscribe(listener: () => void): () => void;
  /** Google sign in with a popup. If the browser blocks it, status becomes 'popup-blocked'. Never rejects. */
  signIn(): Promise<void>;
  /** Writes any queued save, then signs out of every Tycho game on this site. Local progress stays. Never rejects. */
  signOut(): Promise<void>;
  /**
   * Call after every local save with the JSON just written. Sends it to the cloud after 5 quiet seconds.
   * A plain save never replaces a cloud copy with a higher score: if another device got further, this
   * device loads that copy instead (through apply), so two open devices cannot undo each other.
   */
  queueSave(json: string): void;
  /**
   * Call instead of queueSave when the player deliberately resets the game. The next write replaces the
   * cloud copy even though its score is lower.
   */
  replaceCloud(json: string): void;
  /** Sends a queued save now. Runs by itself when the tab is hidden or the page closes. Never rejects. */
  flush(): Promise<void>;
  /**
   * Deletes this player's cloud copy of this game and its history, then signs out.
   * Progress saved in this browser is left alone; the game's own reset clears that.
   * Other games, the username and the profile stay; profile.ts deleteAccountData removes everything.
   * Resolves true when the cloud data is gone, false if the delete failed or nobody is signed in.
   */
  deleteMyData(): Promise<boolean>;
}

// Shared by all games on the site, like the Firebase sign in itself.
const REDIRECT = 'tycho.cloud.redirect'; // sessionStorage: a redirect sign in is on its way back.
const DEBOUNCE_MS = 5000;
const HISTORY_MS = 5 * 60 * 1000; // at most one history write per game per 5 minutes, plus one on page close
const MAX_SAVE = 400000; // firestore.rules refuses a save this long or longer.

type Fb = typeof import('./firebase');

const storage = (session: boolean): Storage | undefined => {
  try { return session ? globalThis.sessionStorage : globalThis.localStorage; } catch { return undefined; }
};
const get = (k: string, session = false) => { try { return storage(session)?.getItem(k) ?? null; } catch { return null; } };
const put = (k: string, v: string, session = false) => { try { storage(session)?.setItem(k, v); } catch { /* storage full or blocked */ } };
const drop = (k: string, session = false) => { try { storage(session)?.removeItem(k); } catch { /* nothing to do */ } };

const noop = async () => {};

export function createCloudSave(opts: CloudSaveOptions): CloudSave {
  const { game, storageKey } = opts;
  const enabled = cloudEnabled && validGame(game);
  if (cloudEnabled && !enabled) console.error(`Tycho cloud save: game id "${game}" must be 2 to 12 lowercase letters or digits. Cloud save is off.`);
  const atKey = `tycho.cloud.${game}.at`; // when this browser last saved the game, for tie breaks
  const histKey = `tycho.cloud.${game}.historyAt`; // when history was last written from this browser

  let snapshot: CloudSnapshot = { status: enabled ? 'signed-out' : 'off', user: null };
  const listeners = new Set<() => void>();
  const set = (status: CloudStatus, user: CloudUser | null = snapshot.user) => {
    if (status === snapshot.status && user === snapshot.user) return;
    snapshot = { status, user };
    for (const l of listeners) { try { l(); } catch { /* a listener bug must not stop the others */ } }
  };
  const fail = (e: unknown) => set(isOffline(e) ? 'offline' : 'error');

  // Getters, so status and user stay live (a spread would copy them once).
  const expose = (methods: Pick<CloudSave, 'signIn' | 'signOut' | 'queueSave' | 'replaceCloud' | 'flush' | 'deleteMyData'>): CloudSave => ({
    get status() { return snapshot.status; },
    get user() { return snapshot.user; },
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    ...methods,
  });
  if (!enabled) {
    return expose({ signIn: noop, signOut: noop, queueSave: () => {}, replaceCloud: () => {}, flush: noop, deleteMyData: async () => false });
  }

  let fb: Promise<Fb> | null = null;
  let uid: string | null = null;
  let ready = false; // the sign in merge is done, plain writes may go out
  let deleting = false;
  let signingIn = false;
  let pending: string | null = null; // a save not yet in the cloud
  let force = false; // the pending save is a deliberate reset and may lower the cloud score
  let staleHistory: string | null = null; // a save in the cloud whose history entry is not written yet
  let timer: ReturnType<typeof setTimeout> | undefined;
  let syncing: Promise<void> | null = null;
  let chain: Promise<void> = Promise.resolve(); // one cloud write at a time, in order

  const parse = (json: string): unknown => { try { return JSON.parse(json); } catch { return null; } };
  const scoreOf = (json: string) => { try { return Number(opts.score(parse(json))) || 0; } catch { return 0; } };
  const historyOf = (json: string): HistoryEntry => {
    let stats: Record<string, number> = {};
    try { stats = cleanStats(opts.stats?.(parse(json))); } catch { /* no stats then */ }
    return { game, day: dayOf(new Date()), score: scoreOf(json), stats };
  };
  // The hub page reads this to show progress on this device, signed in or not.
  const writeSummary = (json: string) => {
    let stats: Record<string, number> = {};
    try { stats = cleanStats(opts.stats?.(parse(json))); } catch { /* no stats then */ }
    put(summaryKey(game), JSON.stringify({ stats, score: scoreOf(json), at: Date.now() }));
  };
  const historyDue = (force: boolean) => force || Date.now() - (Number(get(histKey)) || 0) >= HISTORY_MS;
  const historyDone = () => { put(histKey, String(Date.now())); staleHistory = null; };

  const load = (): Promise<Fb> => {
    if (!fb) {
      const p = import('./firebase').then(m => { m.watchUser(onUser); return m; });
      p.catch(() => { if (fb === p) fb = null; }); // a failed download may be tried again later
      fb = p;
    }
    return fb;
  };

  function onUser(u: { uid: string; displayName: string | null; email: string | null; photoURL: string | null } | null) {
    if (!u) {
      uid = null; ready = false; pending = null; staleHistory = null;
      drop(SIGNED_IN);
      set(signingIn ? 'signing-in' : 'signed-out', null);
      return;
    }
    put(SIGNED_IN, '1');
    const user: CloudUser = { name: u.displayName, email: u.email, photoUrl: u.photoURL };
    if (u.uid === uid) { set(snapshot.status, user); return; }
    uid = u.uid; ready = false;
    set('syncing', user);
    void sync();
  }

  function readLocal(): SaveCopy | null {
    const save = get(storageKey);
    return save ? { save, score: scoreOf(save), updatedAtMs: Number(get(atKey)) || 0 } : null;
  }

  // The sign in merge: the better of the local and cloud copies ends up in both places.
  function sync(): Promise<void> {
    syncing ??= (async () => {
      const id = uid;
      if (!id) return;
      try {
        set('syncing');
        const m = await load();
        const cloud = await m.readCopy(id, game);
        if (uid !== id) return;
        const local = readLocal();
        const winner = pickWinner(local, cloud);
        if (winner === 'cloud' && cloud) {
          pending = null; clearTimeout(timer);
          put(storageKey, cloud.save);
          put(atKey, String(cloud.updatedAtMs));
          writeSummary(cloud.save);
          try { opts.apply(parse(cloud.save)); } catch { /* the game's own load copes with a bad save */ }
          staleHistory = cloud.save;
          if (historyDue(false)) { await m.writeHistory(id, historyOf(cloud.save)); historyDone(); }
        } else if (winner === 'local' && local) {
          pending = null;
          if (local.save.length >= MAX_SAVE) { set('error'); return; }
          const due = historyDue(false);
          await m.writeCopy(id, game, local.save, local.score, due ? historyOf(local.save) : null, true);
          if (due) historyDone(); else staleHistory = local.save;
        }
        if (uid !== id) return;
        ready = true;
        set(pending ? 'syncing' : 'synced');
        if (pending) schedule();
      } catch (e) {
        if (uid === id) fail(e);
      }
    })().finally(() => { syncing = null; });
    return syncing;
  }

  async function write(forceHistory: boolean): Promise<void> {
    const id = uid;
    if (!id || deleting) return;
    if (!ready) { await sync(); return; } // the merge reads the newest local save itself
    const json = pending;
    if (!json && !(forceHistory && staleHistory)) return;
    const forced = force;
    pending = null; force = false;
    if (json && json.length >= MAX_SAVE) { set('error'); return; }
    try {
      set('syncing');
      const m = await load();
      if (json) {
        const due = historyDue(forceHistory);
        const result = await m.writeCopy(id, game, json, scoreOf(json), due ? historyOf(json) : null, forced);
        if (result === 'behind') {
          // Another device is further along. Merge again: the better cloud copy wins and the game reloads it.
          if (uid === id) { ready = false; await sync(); }
          return;
        }
        if (due) historyDone(); else staleHistory = json;
      } else if (staleHistory) {
        await m.writeHistory(id, historyOf(staleHistory));
        historyDone();
      }
      if (uid === id && !pending) set('synced');
    } catch (e) {
      if (json && pending === null) { pending = json; force = forced; }
      if (uid === id) fail(e);
    }
  }

  function flush(forceHistory = false): Promise<void> {
    clearTimeout(timer);
    if (!uid) return Promise.resolve();
    const run = () => write(forceHistory);
    chain = chain.then(run, run);
    return chain;
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => { void flush(); }, DEBOUNCE_MS);
  }

  // Loads Firebase for a remembered or returning sign in, without any click.
  function boot() {
    const redirecting = get(REDIRECT, true) === '1';
    drop(REDIRECT, true);
    signingIn = redirecting;
    set('signing-in');
    load()
      .then(m => (redirecting ? m.finishRedirect() : m.whenReady()))
      .catch(fail)
      .finally(() => {
        signingIn = false;
        if (!uid && snapshot.status === 'signing-in') set('signed-out', null);
      });
  }

  if (get(SIGNED_IN) === '1' || get(REDIRECT, true) === '1') boot();
  // Page close also writes the day's history entry if the 5 minute limit held it back.
  globalThis.addEventListener?.('pagehide', () => { void flush(true); });
  globalThis.document?.addEventListener?.('visibilitychange', () => {
    if (globalThis.document.visibilityState === 'hidden') void flush();
  });
  // Back online: one more try, not a loop.
  globalThis.addEventListener?.('online', () => {
    if (snapshot.status !== 'offline') return;
    if (uid) void flush(); else boot();
  });

  return expose({
    async signIn() {
      if (uid || signingIn) return;
      signingIn = true;
      set('signing-in');
      try {
        const m = await load();
        try {
          await m.popupSignIn();
        } catch (e) {
          const code = String((e as { code?: unknown } | null)?.code ?? '');
          if (code === 'auth/popup-blocked') {
            // No redirect fallback: on github.io the redirect needs third party storage that current
            // browsers block, so it would fail silently. The game asks the player to allow the pop-up.
            if (!uid) set('popup-blocked', null);
            return;
          }
          if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' || code === 'auth/user-cancelled') {
            if (!uid) set('signed-out', null);
            return;
          }
          throw e;
        }
      } catch (e) {
        drop(REDIRECT, true);
        fail(e);
      } finally {
        signingIn = false;
      }
    },

    async signOut() {
      if (!uid) return;
      await flush(true);
      try {
        const m = await load();
        await m.logOut();
      } catch (e) {
        fail(e);
        return;
      }
      uid = null; ready = false; pending = null; staleHistory = null; clearTimeout(timer);
      drop(SIGNED_IN);
      set('signed-out', null);
    },

    queueSave(json: string) {
      put(atKey, String(Date.now()));
      writeSummary(json);
      if (!uid) return;
      pending = json;
      schedule();
    },

    replaceCloud(json: string) {
      put(atKey, String(Date.now()));
      writeSummary(json);
      if (!uid) return;
      pending = json;
      force = true;
      schedule();
    },

    flush: () => flush(),

    async deleteMyData() {
      const id = uid;
      if (!id) return false;
      clearTimeout(timer);
      pending = null; staleHistory = null;
      deleting = true;
      try {
        set('syncing');
        const m = await load();
        await chain; // let a write already on its way land first, so it cannot recreate a doc after
        await m.deleteGame(id, game);
        // Stop cloud writes before signing out, so a save made meanwhile cannot bring the data back.
        uid = null; ready = false; pending = null; staleHistory = null;
        drop(histKey);
        drop(SIGNED_IN);
        set('signed-out', null);
        try { await m.logOut(); } catch { /* the cloud data is gone either way */ }
        return true;
      } catch (e) {
        if (uid === id) fail(e);
        return false;
      } finally {
        deleting = false;
      }
    },
  });
}
