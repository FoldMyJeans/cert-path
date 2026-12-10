// The sync rules of cloud.ts against an in-memory stand in for firebase.ts:
// sign in merges, two devices, two accounts on one browser, resets, deletes and retries.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./config', () => ({ firebaseConfig: { apiKey: 'test' }, cloudEnabled: true }));

type Doc = { save: string; score: number; updatedAtMs: number };
const fake = vi.hoisted(() => {
  const state = {
    docs: new Map<string, { save: string; score: number; updatedAtMs: number }>(),
    history: new Map<string, unknown>(),
    listeners: [] as ((u: unknown) => void)[],
    user: null as null | { uid: string; displayName: string; email: string; photoURL: null },
    failNextWrite: null as null | { code: string },
    clock: 1000,
    writes: 0,
  };
  return state;
});

vi.mock('./firebase', () => ({
  watchUser: (cb: (u: unknown) => void) => { fake.listeners.push(cb); cb(fake.user); return () => {}; },
  whenReady: async () => {},
  popupSignIn: async () => {},
  logOut: async () => { fake.user = null; fake.listeners.forEach(l => l(null)); },
  readCopy: async (uid: string, game: string) => fake.docs.get(`${uid}/${game}`) ?? null,
  writeCopy: async (uid: string, game: string, save: string, score: number, history: unknown, force = false) => {
    if (fake.failNextWrite) { const e = fake.failNextWrite; fake.failNextWrite = null; throw e; }
    const key = `${uid}/${game}`;
    const cur = fake.docs.get(key);
    if (!force && cur && cur.score > score) return 'behind';
    fake.writes++;
    fake.docs.set(key, { save, score, updatedAtMs: ++fake.clock });
    if (history) fake.history.set(`${uid}/${game}/${(history as { day: string }).day}`, history);
    return 'ok';
  },
  writeHistory: async (uid: string, h: { game: string; day: string }) => { fake.history.set(`${uid}/${h.game}/${h.day}`, h); },
  deleteGame: async (uid: string, game: string) => { fake.docs.delete(`${uid}/${game}`); },
}));

// A tiny localStorage for node.
class MemStorage {
  m = new Map<string, string>();
  getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null; }
  setItem(k: string, v: string) { this.m.set(k, String(v)); }
  removeItem(k: string) { this.m.delete(k); }
  clear() { this.m.clear(); }
}

const KEY = 'tycho.test.v1';
const save = (levels: number, tag = '') => JSON.stringify({ levels, tag });
const levelsOf = (s: unknown) => (s as { levels?: number } | null)?.levels ?? 0;

async function makeCloud() {
  vi.resetModules();
  const { createCloudSave } = await import('./cloud');
  const applied: unknown[] = [];
  const cloud = createCloudSave({ game: 'tst', storageKey: KEY, score: levelsOf, apply: s => applied.push(s), stats: s => ({ levelsDone: levelsOf(s) }) });
  return { cloud, applied };
}

async function signIn(uid: string) {
  fake.user = { uid, displayName: uid, email: `${uid}@x`, photoURL: null };
  fake.listeners.forEach(l => l(fake.user));
  await vi.runAllTimersAsync();
}

const local = () => globalThis.localStorage.getItem(KEY);
const cloudDoc = (uid: string): Doc | undefined => fake.docs.get(`${uid}/tst`);

beforeEach(() => {
  vi.useFakeTimers();
  (globalThis as { localStorage?: unknown }).localStorage = new MemStorage();
  fake.docs.clear(); fake.history.clear(); fake.listeners = []; fake.user = null; fake.failNextWrite = null; fake.writes = 0;
});
afterEach(() => { vi.useRealTimers(); });

describe('sign in merge', () => {
  it('uploads progress made before the first sign in', async () => {
    localStorage.setItem(KEY, save(4));
    const { cloud } = await makeCloud();
    await cloud.signIn();
    await signIn('a');
    expect(cloudDoc('a')?.score).toBe(4);
    expect(cloud.status).toBe('synced');
  });

  it('loads the cloud copy when it is further along, and tells the game', async () => {
    localStorage.setItem(KEY, save(2));
    fake.docs.set('a/tst', { save: save(9, 'laptop'), score: 9, updatedAtMs: 5 });
    const { cloud, applied } = await makeCloud();
    await cloud.signIn();
    await signIn('a');
    expect(JSON.parse(local()!).tag).toBe('laptop');
    expect(levelsOf(applied.at(-1))).toBe(9);
  });

  it('a cloud copy the game cannot read never replaces a good local save', async () => {
    localStorage.setItem(KEY, save(3, 'here'));
    fake.docs.set('a/tst', { save: '{broken', score: 99, updatedAtMs: 5 });
    const { cloud, applied } = await makeCloud();
    await cloud.signIn();
    await signIn('a');
    expect(JSON.parse(local()!).tag).toBe('here');
    expect(applied).toEqual([]);
    expect(cloudDoc('a')?.save).toBe(save(3, 'here'));
    expect(cloud.status).toBe('synced');
  });

  it('re-queuing an unchanged save on page load keeps its tie break time', async () => {
    localStorage.setItem(KEY, save(2));
    localStorage.setItem('tycho.cloud.tst.at', '7');
    const { cloud } = await makeCloud();
    cloud.queueSave(save(2));
    expect(localStorage.getItem('tycho.cloud.tst.at')).toBe('7');
    cloud.queueSave(save(3));
    expect(localStorage.getItem('tycho.cloud.tst.at')).not.toBe('7');
  });

  it('never moves one account\'s save into another account on a shared browser', async () => {
    localStorage.setItem(KEY, save(1));
    const { cloud, applied } = await makeCloud();
    await cloud.signIn();
    await signIn('a');
    cloud.queueSave(save(12)); localStorage.setItem(KEY, save(12));
    await vi.runAllTimersAsync();
    await cloud.signOut();
    expect(cloudDoc('a')?.score).toBe(12);
    // b signs in on the same browser and has no cloud copy: b starts fresh, a's save stays a's.
    await signIn('b');
    expect(cloudDoc('b')).toBeUndefined();
    expect(applied.at(-1)).toBeNull();
    expect(local()).toBeNull();
    expect(cloudDoc('a')?.score).toBe(12);
  });
});

describe('two devices', () => {
  it('a device that fell behind loads the better copy instead of overwriting it', async () => {
    const { cloud, applied } = await makeCloud();
    await cloud.signIn();
    await signIn('a');
    cloud.queueSave(save(3)); localStorage.setItem(KEY, save(3));
    await vi.runAllTimersAsync();
    // Another device gets further meanwhile.
    fake.docs.set('a/tst', { save: save(10, 'phone'), score: 10, updatedAtMs: 99 });
    cloud.queueSave(save(4)); localStorage.setItem(KEY, save(4));
    await vi.runAllTimersAsync();
    expect(cloudDoc('a')?.score).toBe(10);
    expect(JSON.parse(local()!).tag).toBe('phone');
    expect(levelsOf(applied.at(-1))).toBe(10);
  });

  it('a deliberate reset may lower the cloud copy', async () => {
    const { cloud } = await makeCloud();
    await cloud.signIn();
    await signIn('a');
    cloud.queueSave(save(8)); localStorage.setItem(KEY, save(8));
    await vi.runAllTimersAsync();
    cloud.replaceCloud(save(0)); localStorage.setItem(KEY, save(0));
    await vi.runAllTimersAsync();
    expect(cloudDoc('a')?.score).toBe(0);
    // And the next plain save is guarded again.
    fake.docs.set('a/tst', { save: save(5, 'other'), score: 5, updatedAtMs: 200 });
    cloud.queueSave(save(1)); localStorage.setItem(KEY, save(1));
    await vi.runAllTimersAsync();
    expect(cloudDoc('a')?.score).toBe(5);
  });

  it('a reset made while signed out still wins at the next sign in', async () => {
    fake.docs.set('a/tst', { save: save(8), score: 8, updatedAtMs: 5 });
    const { cloud } = await makeCloud();
    cloud.replaceCloud(save(0)); localStorage.setItem(KEY, save(0));
    await cloud.signIn();
    await signIn('a');
    expect(cloudDoc('a')?.score).toBe(0);
  });
});

describe('writes', () => {
  it('uploads at least every 30 seconds during continuous play', async () => {
    const { cloud } = await makeCloud();
    await cloud.signIn();
    await signIn('a');
    const before = fake.writes;
    for (let i = 1; i <= 16; i++) { cloud.queueSave(save(i)); await vi.advanceTimersByTimeAsync(2000); }
    expect(fake.writes).toBeGreaterThan(before);
  });

  it('retries a failed write by itself', async () => {
    const { cloud } = await makeCloud();
    await cloud.signIn();
    await signIn('a');
    fake.failNextWrite = { code: 'internal' };
    cloud.queueSave(save(6)); localStorage.setItem(KEY, save(6));
    await vi.advanceTimersByTimeAsync(5000);
    expect(cloud.status).toBe('error');
    await vi.advanceTimersByTimeAsync(5000);
    expect(cloudDoc('a')?.score).toBe(6);
    expect(cloud.status).toBe('synced');
  });

  it('writes nothing while the account is being deleted in any tab', async () => {
    const { cloud } = await makeCloud();
    await cloud.signIn();
    await signIn('a');
    localStorage.setItem('tycho.cloud.deleting', 'a');
    cloud.queueSave(save(7));
    await vi.runAllTimersAsync();
    expect(cloudDoc('a')).toBeUndefined();
  });

  it('keeps a summary for the hub that names its owner', async () => {
    const { cloud } = await makeCloud();
    await cloud.signIn();
    await signIn('a');
    cloud.queueSave(save(5)); localStorage.setItem(KEY, save(5));
    await vi.runAllTimersAsync();
    cloud.queueSave(save(6));
    const summary = JSON.parse(localStorage.getItem('tycho.summary.tst')!);
    expect(summary.stats.levelsDone).toBe(6);
    expect(summary.owner).toBe('a');
  });
});
