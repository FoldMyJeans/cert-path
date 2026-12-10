// A v1 save kept in Firestore (players/{uid}/games/pmle) must load and upgrade exactly as the local one does.
// Runs the real pmle cloud save and shared/cloud/cloud.ts against an in-memory stand in for firebase.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../../shared/cloud/config', () => ({ firebaseConfig: { apiKey: 'test' }, cloudEnabled: true }));

const fake = vi.hoisted(() => ({
  docs: new Map<string, { save: string; score: number; updatedAtMs: number }>(),
  listeners: [] as ((u: unknown) => void)[],
  user: null as null | { uid: string; displayName: string; email: string; photoURL: null },
}));

vi.mock('../../../../shared/cloud/firebase', () => ({
  watchUser: (cb: (u: unknown) => void) => { fake.listeners.push(cb); cb(fake.user); return () => {}; },
  whenReady: async () => {},
  popupSignIn: async () => {},
  logOut: async () => {},
  // Same check as the real readCopy: a doc without a string save is no copy.
  readCopy: async (uid: string, game: string) => { const d = fake.docs.get(`${uid}/${game}`); return d && typeof d.save === 'string' ? d : null; },
  writeCopy: async (uid: string, game: string, save: string, score: number) => {
    const cur = fake.docs.get(`${uid}/${game}`);
    if (cur && cur.score > score) return 'behind';
    fake.docs.set(`${uid}/${game}`, { save, score, updatedAtMs: 2 });
    return 'ok';
  },
  writeHistory: async () => {},
  deleteGame: async () => {},
}));

class MemStorage {
  m = new Map<string, string>();
  getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null; }
  setItem(k: string, v: string) { this.m.set(k, String(v)); }
  removeItem(k: string) { this.m.delete(k); }
  clear() { this.m.clear(); }
}

// Every save fixture, as the raw text a browser or Firestore would hold.
const fixtures = Object.entries(import.meta.glob<string>('../engine/fixtures/saves/v1-*.json', { eager: true, query: '?raw', import: 'default' }))
  .map(([path, raw]) => ({ name: path.split('/').pop()!, raw })).sort((a, b) => a.name.localeCompare(b.name));

beforeEach(() => {
  vi.useFakeTimers();
  (globalThis as { localStorage?: unknown }).localStorage = new MemStorage();
  fake.docs.clear(); fake.listeners = []; fake.user = null;
});
afterEach(() => { vi.useRealTimers(); });

async function signedIn() {
  vi.resetModules();
  const store = await import('../engine/store');
  const progress = await import('../engine/progress');
  const { cloud, whenCloudApplies } = await import('./cloudSave');
  const applied: unknown[] = [];
  whenCloudApplies(s => applied.push(s));
  await cloud.signIn();
  fake.user = { uid: 'a', displayName: 'a', email: 'a@x', photoURL: null };
  fake.listeners.forEach(l => l(fake.user));
  await vi.runAllTimersAsync();
  return { applied, store, progress, cloud };
}

describe.each(fixtures)('cloud copy $name', ({ raw }) => {
  it('a v1 copy in Firestore loads on a new device and upgrades exactly as the local save does', { timeout: 30000 }, async () => {
    fake.docs.set('a/pmle', { save: raw, score: 1, updatedAtMs: 5 });
    const { applied, store } = await signedIn();
    const want = store.parseSave(raw)!;
    expect(want).not.toBeNull();
    // No local save on the new device, so the cloud copy wins and the game gets it upgraded.
    expect(applied.at(-1)).toEqual(want);
    expect(store.parseSave(globalThis.localStorage.getItem(store.KEY))).toEqual(want);
  });

  it('the merge scores a v1 copy as its upgraded state, so it never loses to a lesser copy', { timeout: 30000 }, async () => {
    fake.docs.set('a/pmle', { save: raw, score: 0, updatedAtMs: 5 });
    vi.resetModules();
    const store = await import('../engine/store');
    const { progressScore } = await import('../engine/progress');
    const { fresh } = await import('../engine/game');
    globalThis.localStorage.setItem(store.KEY, JSON.stringify(fresh()));
    const { applied } = await signedIn();
    const s = store.parseSave(raw)!;
    if (progressScore(s) > progressScore(fresh())) expect(applied.at(-1)).toEqual(s);
    else expect(fake.docs.get('a/pmle')!.save).toBe(JSON.stringify(fresh()));
  });
});
