import { useEffect, useState } from 'react';
import { useCloud } from '../../../../shared/cloud/react';
import { getProfile } from '../../../../shared/cloud/profile';
import type { CloudStatus } from '../../../../shared/cloud/cloud';
import { cloud } from '../engine/cloud';

/** Served from the Tycho site (…/adp/), where the hub and the Google sign in live. Not on a preview host. */
export const onSite = () => /\/adp\/?$|\/adp\/index\.html$/.test(location.pathname) || location.hostname === 'localhost';

const said: Record<Exclude<CloudStatus, 'off' | 'signed-out'>, string> = {
  'signing-in': 'Signing in.',
  syncing: 'Saving to your account.',
  synced: 'Saved to your account.',
  offline: 'Offline. Saved here; it syncs when you are back online.',
  'popup-blocked': 'Your browser blocked the Google window. Allow pop ups for this site and try again.',
  error: 'Your account could not be reached. Progress is still saved here, and it tries again.',
};

/** True once cloud save exists on this page; every account control hides until then. */
export function useAccount() {
  const snap = useCloud(cloud);
  return { ...snap, shown: snap.status !== 'off' && onSite() };
}

/** The account block in Settings: sign in, where progress is kept, sign out, and deleting the cloud copy. */
export function AccountSettings() {
  const { status, user, shown } = useAccount();
  const [name, setName] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState('');
  const signedIn = !!user && status !== 'signed-out';
  useEffect(() => {
    if (!signedIn) { setName(null); return; }
    let live = true;
    getProfile().then(r => { if (live && r.ok && r.value) setName(r.value.username); });
    return () => { live = false; };
  }, [signedIn]);
  if (!shown) return null;

  return (
    <div className="stack" style={{ gap: 8 }}>
      <span style={{ fontWeight: 800 }}>Your account</span>
      {!signedIn ? (
        <>
          <span className="small">Optional. Sign in to keep your progress on every device, and to see it beside the other Tycho games.</span>
          {status === 'popup-blocked' && <span className="small" role="status">{said['popup-blocked']}</span>}
          <button type="button" className="btn btn-quiet" disabled={status === 'signing-in'} onClick={() => { setNote(''); void cloud.signIn(); }}>
            {status === 'signing-in' ? 'Signing in' : 'Sign in with Google'}
          </button>
        </>
      ) : (
        <>
          <span>Signed in as <b>{name ?? user?.name ?? 'you'}</b>.</span>
          <span className="small" role="status">{status in said ? said[status as keyof typeof said] : ''}</span>
          <div className="row">
            <button type="button" className="btn btn-quiet" onClick={() => void cloud.signOut()}>Sign out</button>
            <a className="btn btn-quiet" href="../#you">Your progress</a>
          </div>
          {!confirm
            ? <button type="button" className="btn btn-quiet" onClick={() => setConfirm(true)}>Delete this game from my account</button>
            : <div className="panel panel-warn"><b>Delete this game from your account?</b>This removes the ADP save and its history from your account and signs you out. Progress in this browser stays, and so do your other games and your username.
              <div className="row" style={{ marginTop: 10 }}>
                <button type="button" className="btn btn-ink" onClick={async () => { const ok = await cloud.deleteMyData(); setConfirm(false); setNote(ok ? 'Deleted from your account. You are signed out.' : 'It could not be deleted. Try again in a moment.'); }}>Delete it</button>
                <button type="button" className="btn btn-quiet" onClick={() => setConfirm(false)}>Keep it</button>
              </div></div>}
        </>
      )}
      {note && <span className="small" role="status">{note}</span>}
      <a className="small" href="../privacy.html">What Tycho stores and why</a>
    </div>
  );
}
