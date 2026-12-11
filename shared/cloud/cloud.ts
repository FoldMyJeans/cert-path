// Optional cloud save, shared by every Tycho game. Headless: the game draws its own button and chip.
// localStorage stays the real save and the offline cache; the cloud copy follows it.
// No Firebase code is imported here. firebase.ts is loaded with import() only when cloud save is
// configured and the player signs in, or signed in on an earlier visit.
import { cloudEnabled } from './config';
import { pickWinner, type SaveCopy } from './merge';
import { cleanStats, dayOf, DELETING_KEY, isOffline, SIGNED_IN_KEY as SIGNED_IN, summaryKey, validGame } from './util';
import type { HistoryEntry } from './firebase';

/**
 * off: no Firebase config (or a bad game id), cloud save does not exist. signed-out: configured, nobody signed in.
 * signing-in: Google sign in, or restoring an earlier sign in. syncing: reading or writing the cloud copy.
 * synced: the cloud copy matches this browser. offline: no network, will try again later.
 * popup-blocked: the browser blocked the Google sign in window; ask the player to allow pop-ups and try again.
 * error: something else failed; play and local saves carry on, and the write is retried.
 */
export type CloudStatus = 'off' | 'signed-out' | 'signing-in' | 'popup-blocked' | 'syncing' | 'synced' | 'offline' | 'error';

/** As Google sign in provides them. uid is the account id; any other field can be null. */
export interface CloudUser { uid: string; name: string | null; email: string | null; photoUrl: string | null }

export interface CloudSnapshot { status: CloudStatus; user: CloudUser | null }

export interface CloudSaveOptions {
  /** The game's id: 2 to 12 lowercase letters or digits, for example 'pde'. It names the cloud docs. */
  game: string;
  /** The game's localStorage key, for example 'tycho.v1'. */
  storageKey: string;
  /** Progress measure of a parsed save, higher is further along. Decides which copy wins at sign in. */
  score: (save: unknown) => number;
  /**
   * Called with the parsed cloud save when it beats the local one: the game reloads its state from it.
   * Called with null when a different account signs in on this browser and has no cloud copy of this
   * game yet: the game starts a fresh save, so one account's progress never moves into another's.
   */
  apply: (save: unknown) => void;
  /**
   * Optional numbers for the progress dashboard, stored once a day per game. See docs/cloud-save.md for the
   * standard keys. At most 20 keys of letters, digits and underscores; anything else is dropped.
   */
  stats?: (save: unknown) => Record<string, number>;
  /** For pages that only need the sign in (the hub): no game doc is read or written. */
  accountOnly?: boolean;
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
   * Call after every local save with the JSON just written. Sends it to the cloud after 5 quiet seconds,
   * and at least every 30 seconds during continuous play. A plain save never replaces a cloud copy with a
   * higher score: if another device got further, this device loads that copy instead (through apply).
   */
  queueSave(json: string): void;
  /**
   * Call instead of queueSave when the player deliberately resets the game. The next write replaces the
   * cloud copy even though its score is lower, including at the next sign in if the player is signed out now.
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
const DEBOUNCE_MS = 5000;
const MAX_WAIT_MS = 30000; // continuous play still uploads at least this often
const RETRY_MS = [5000, 15000, 60000, 180000]; // a failed write tries again after these waits, then every 3 minutes
const HISTORY_MS = 5 * 60 * 1000; // at most one history write per game per 5 minutes, plus one on page close
const MAX_SAVE_BYTES = 400000; // firestore.rules refuses a save this long or longer; bytes are the safe measure
const MERGE_TRIES = 3;

type Fb = typeof import('./firebase');

const storage = (): Storage | undefined => { try { return globalThis.localStorage; } catch { return undefined; } };
const get = (k: string) => { try { return storage()?.getItem(k) ?? null; } catch { return null; } };
const put = (k: string, v: string) => { try { storage()?.setItem(k, v); } catch { /* storage full or blocked */ } };
const drop = (k: string) => { try { storage()?.removeItem(k); } catch { /* nothing to do */ } };
const bytes = (s: string) => (typeof TextEncoder === 'undefined' ? s.length * 3 : new TextEncoder().encode(s).length);

const noop = async () => {};

export function createCloudSave(opts: CloudSaveOptions): CloudSave {
  const { game, storageKey } = opts;
  const enabled = cloudEnabled && validGame(game);
  if (cloudEnabled && !enabled) console.error(`Tycho cloud save: game id "${game}" must be 2 to 12 lowercase letters or digits. Cloud save is off.`);
  const accountOnly = !!opts.accountOnly;
  const atKey = `tycho.cloud.${game}.at`; // when this browser last saved the game, for tie breaks
  const histKey = `tycho.cloud.${game}.historyAt`; // when history was last written from this browser
  const ownerKey = `tycho.cloud.${game}.owner`; // the account this browser's save belongs to, once synced
  const resetKey = `tycho.cloud.${game}.reset`; // a deliberate reset not yet in the cloud

  let snapshot: CloudSnapshot = { status: enabled ? 'signed-out' : 'off', user: null };
  const listeners = new Set<() => void>();
  const set = (status: CloudStatus, user: CloudUser | null = snapshot.user) => {
    if (status === snapshot.status && user === snapshot.user) return;
    snapshot = { status, user };
    for (const l of listeners) { try { l(); } catch { /* a listener bug must not stop the others */ } }
  };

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

  const parse = (json: string): unknown => { try { return JSON.parse(json); } catch { return null; } };
  const scoreOf = (json: string) => { try { return Number(opts.score(parse(json))) || 0; } catch { return 0; } };
  const statsOf = (json: string) => { try { return cleanStats(opts.stats?.(parse(json))); } catch { return {}; } };
  // The hub page reads this to show progress on this device. owner says whose progress it is.
  const writeSummary = (json: string, at = Date.now()) => {
    put(summaryKey(game), JSON.stringify({ stats: statsOf(json), score: scoreOf(json), at, owner: get(ownerKey) }));
  };

  if (!enabled) {
    return expose({
      signIn: noop, signOut: noop, flush: noop, deleteMyData: async () => false,
      queueSave: json => { if (!accountOnly) writeSummary(json); },
      replaceCloud: json => { if (!accountOnly) writeSummary(json); },
    });
  }

  let fb: Promise<Fb> | null = null;
  let uid: string | null = null;
  let ready = false; // the sign in merge is done, plain writes may go out
  let deleting = false;
  let signingIn = false;
  let pending: string | null = null; // a save not yet in the cloud
  let force = get(resetKey) === '1'; // the next write is a deliberate reset and may lower the cloud score
  let staleHistory: string | null = null; // a save in the cloud whose history entry is not written yet
  let timer: ReturnType<typeof setTimeout> | undefined;
  let firstQueuedAt = 0; // when the oldest unsent save was queued, for the 30 second maximum wait
  let failures = 0; // consecutive failed writes, for the retry delay
  let syncing: Promise<void> | null = null;
  let chain: Promise<void> = Promise.resolve(); // one cloud write at a time, in order

  const fail = (e: unknown) => {
    if (isOffline(e)) { set('offline'); return; }
    set('error');
    // Try again after a growing wait. Offline waits for the browser's online event instead.
    if (uid && !accountOnly) { clearTimeout(timer); timer = setTimeout(() => { void flush(); }, RETRY_MS[Math.min(failures++, RETRY_MS.length - 1)]); }
  };
  const setForce = (v: boolean) => { force = v; if (v) put(resetKey, '1'); else drop(resetKey); };
  const clearQueue = () => { pending = null; staleHistory = null; firstQueuedAt = 0; clearTimeout(timer); };
  // Set by profile.ts while a whole account is being deleted, in any tab. No game may write meanwhile.
  const accountBeingDeleted = () => { const d = get(DELETING_KEY); return !!d && d === uid; };

  const historyOf = (json: string): HistoryEntry => ({ game, day: dayOf(new Date()), score: scoreOf(json), stats: statsOf(json) });
  const historyDue = (now: boolean) => now || Date.now() - (Number(get(histKey)) || 0) >= HISTORY_MS;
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
      uid = null; ready = false; clearQueue();
      drop(SIGNED_IN);
      set(signingIn ? 'signing-in' : 'signed-out', null);
      return;
    }
    put(SIGNED_IN, '1');
    const user: CloudUser = { uid: u.uid, name: u.displayName, email: u.email, photoUrl: u.photoURL };
    if (u.uid === uid) { set(snapshot.status, user); return; }
    uid = u.uid; ready = false; failures = 0;
    if (accountOnly) { ready = true; set('synced', user); return; }
    set('syncing', user);
    void sync();
  }

  function readLocal(): SaveCopy | null {
    const save = get(storageKey);
    return save ? { save, score: scoreOf(save), updatedAtMs: Number(get(atKey)) || 0 } : null;
  }

  // The sign in merge. The better copy ends up in both places, with three rules on top of pickWinner:
  // a deliberate reset in this browser always wins; a save that belongs to another account never goes up;
  // and the upload is guarded, so a device that got further meanwhile is never overwritten.
  function sync(): Promise<void> {
    if (syncing) return syncing;
    const id = uid;
    const run = (async () => {
      if (!id || accountOnly || accountBeingDeleted()) return;
      try {
        set('syncing');
        const m = await load();
        for (let attempt = 0; attempt < MERGE_TRIES; attempt++) {
          const raw = await m.readCopy(id, game);
          if (uid !== id) return;
          // Score the cloud save with the game's own score, not the stored field: a copy the game cannot
          // read scores 0 and loses. overstated: the stored score is too high, so the upload must skip the guard.
          const cloud = raw ? { ...raw, score: scoreOf(raw.save) } : null;
          const overstated = !!raw && raw.score > (cloud?.score ?? 0);
          const owner = get(ownerKey);
          const foreign = owner !== null && owner !== id; // this browser's save is another account's
          const local = foreign ? null : readLocal();
          const winner = force && local ? 'local' : pickWinner(local, cloud);

          if (winner === 'cloud' && cloud) {
            clearQueue();
            setForce(false);
            put(storageKey, cloud.save);
            put(atKey, String(cloud.updatedAtMs));
            put(ownerKey, id);
            writeSummary(cloud.save, cloud.updatedAtMs);
            try { opts.apply(parse(cloud.save)); } catch { /* the game's own load copes with a bad save */ }
            staleHistory = cloud.save;
            if (historyDue(false)) { await m.writeHistory(id, historyOf(cloud.save)); historyDone(); }
            break;
          }
          if (winner === 'local' && local) {
            if (bytes(local.save) >= MAX_SAVE_BYTES) { set('error'); return; }
            const due = historyDue(false);
            const result = await m.writeCopy(id, game, local.save, local.score, due ? historyOf(local.save) : null, force || overstated);
            if (result === 'behind') continue; // another device wrote a better copy just now: merge again
            pending = null; firstQueuedAt = 0;
            setForce(false);
            put(ownerKey, id);
            writeSummary(local.save);
            if (due) historyDone(); else staleHistory = local.save;
            break;
          }
          // Nothing to merge. If this browser holds another account's save, this account starts fresh here.
          if (foreign) {
            clearQueue();
            setForce(false);
            drop(storageKey); drop(atKey);
            put(ownerKey, id);
            try { opts.apply(null); } catch { /* the game starts fresh on its own */ }
          }
          break;
        }
        if (uid !== id) return;
        ready = true; failures = 0;
        set(pending ? 'syncing' : 'synced');
        if (pending) schedule();
      } catch (e) {
        if (uid === id) fail(e);
      }
    })();
    syncing = run.finally(() => {
      syncing = null;
      // A different account signed in while this merge ran: merge for that account now.
      if (uid && uid !== id && !ready) void sync();
    });
    return syncing;
  }

  async function write(forceHistory: boolean): Promise<void> {
    const id = uid;
    if (!id || deleting || accountOnly) return;
    if (accountBeingDeleted()) { clearQueue(); return; }
    if (!ready) { await sync(); return; } // the merge reads the newest local save itself
    const json = pending;
    if (!json && !(forceHistory && staleHistory)) return;
    const forced = force;
    pending = null; firstQueuedAt = 0;
    if (json && bytes(json) >= MAX_SAVE_BYTES) { set('error'); return; }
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
        if (forced && !pending) setForce(false);
        put(ownerKey, id);
        if (due) historyDone(); else staleHistory = json;
      } else if (staleHistory) {
        await m.writeHistory(id, historyOf(staleHistory));
        historyDone();
      }
      failures = 0;
      if (uid === id && !pending) set('synced');
    } catch (e) {
      // Put the save back unless a newer one replaced it; a reset stays a reset either way.
      if (json && pending === null) pending = json;
      if (forced) setForce(true);
      if (uid === id) fail(e);
    }
  }

  function flush(forceHistory = false): Promise<void> {
    clearTimeout(timer);
    if (!uid || accountOnly) return Promise.resolve();
    const run = () => write(forceHistory);
    chain = chain.then(run, run);
    return chain;
  }

  function schedule() {
    clearTimeout(timer);
    if (!firstQueuedAt) firstQueuedAt = Date.now();
    const wait = Math.max(0, Math.min(DEBOUNCE_MS, firstQueuedAt + MAX_WAIT_MS - Date.now()));
    timer = setTimeout(() => { void flush(); }, wait);
  }

  // Loads Firebase for a remembered sign in, without any click.
  function boot() {
    set('signing-in');
    load()
      .then(m => m.whenReady())
      .catch(e => fail(e))
      .finally(() => {
        if (!uid && snapshot.status === 'signing-in') set('signed-out', null);
      });
  }

  if (get(SIGNED_IN) === '1') boot();
  if (!accountOnly) {
    // Page close also writes the day's history entry if the 5 minute limit held it back.
    globalThis.addEventListener?.('pagehide', () => { void flush(true); });
    globalThis.document?.addEventListener?.('visibilitychange', () => {
      if (globalThis.document.visibilityState === 'hidden') void flush();
    });
  }
  // Back online: one more try, not a loop.
  globalThis.addEventListener?.('online', () => {
    if (snapshot.status !== 'offline') return;
    if (uid) { if (ready) void flush(); else void sync(); } else boot();
  });

  // The save as last queued (or as found at start), so re-queuing an unchanged save on page load
  // does not move the tie break time.
  let lastQueued = get(storageKey);
  const queue = (json: string, reset: boolean) => {
    if (json !== lastQueued || reset) { put(atKey, String(Date.now())); lastQueued = json; }
    if (reset) setForce(true);
    if (accountOnly) return;
    writeSummary(json);
    if (!uid) return;
    pending = json;
    schedule();
  };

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
            // browsers block, so it would fail silently. The page asks the player to allow the pop-up.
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
        if (!uid) set(isOffline(e) ? 'offline' : 'error', null);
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
      uid = null; ready = false; clearQueue();
      drop(SIGNED_IN);
      set('signed-out', null);
    },

    queueSave: json => queue(json, false),
    replaceCloud: json => queue(json, true),

    flush: () => flush(),

    async deleteMyData() {
      const id = uid;
      if (!id) return false;
      clearQueue();
      deleting = true;
      try {
        set('syncing');
        const m = await load();
        // Let a write or a merge already on its way land first, so it cannot recreate a doc afterwards.
        await Promise.all([chain, syncing ?? Promise.resolve()]);
        await m.deleteGame(id, game);
        // Stop cloud writes before signing out, so a save made meanwhile cannot bring the data back.
        uid = null; ready = false; clearQueue(); setForce(false);
        drop(histKey); drop(ownerKey);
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
