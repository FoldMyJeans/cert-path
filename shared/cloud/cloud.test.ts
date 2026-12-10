import { describe, expect, it, vi } from 'vitest';

// The real config is filled in; these tests check the behaviour with it empty.
vi.mock('./config', () => ({
  firebaseConfig: { apiKey: '', authDomain: '', projectId: '', storageBucket: '', messagingSenderId: '', appId: '' },
  cloudEnabled: false,
}));
import { createCloudSave } from './cloud';
import { cloudEnabled } from './config';
import { claimUsername, deleteAccountData, getProfile, isUsernameFree, listHistory } from './profile';

describe('cloud save with the config empty', () => {
  it('is off and every method does nothing', async () => {
    expect(cloudEnabled).toBe(false);
    let applied = 0, changes = 0;
    const cloud = createCloudSave({ game: 'pde', storageKey: 'tycho.v1', score: () => 0, apply: () => { applied++; } });
    cloud.subscribe(() => { changes++; });
    expect(cloud.status).toBe('off');
    expect(cloud.user).toBeNull();
    cloud.queueSave('{"version":1}');
    await cloud.signIn();
    await cloud.flush();
    await cloud.signOut();
    expect(await cloud.deleteMyData()).toBe(false);
    expect(cloud.getSnapshot()).toEqual({ status: 'off', user: null });
    expect(applied + changes).toBe(0);
  });

  it('profile functions answer without loading Firebase', async () => {
    const off = { ok: false, error: 'Cloud save is not set up.' };
    expect(await getProfile()).toEqual(off);
    expect(await isUsernameFree('reza')).toEqual(off);
    expect(await claimUsername('reza')).toEqual(off);
    expect(await listHistory()).toEqual(off);
    expect(await deleteAccountData()).toEqual(off);
  });

  it('a bad username is refused before anything else', async () => {
    expect(await claimUsername('a b')).toEqual({ ok: false, error: 'Use only letters, numbers and underscores.' });
  });
});
