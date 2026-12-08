import { useEffect, useRef, useState } from 'react';
import { useCloud } from '../../../../shared/cloud/react';
import { cloud } from './cloudSave';

const dotText: Record<string, string> = { syncing: 'Saving', synced: 'Saved to your account', offline: 'Offline, saved on this device', error: 'Not saved to your account', 'signing-in': 'Signing in' };

/** Sign in, or who is signed in and whether the save reached the account. Hidden when cloud save is off. */
export function Account() {
  const { status, user } = useCloud(cloud);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (ev: MouseEvent | KeyboardEvent) => {
      if (ev instanceof KeyboardEvent ? ev.key === 'Escape' : !box.current?.contains(ev.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  if (status === 'off') return null;
  // A failed sign in, offline or not, leaves no user: show the button again, never a signed in avatar.
  const noUser = !user && (status === 'offline' || status === 'error');
  if (status === 'signed-out' || status === 'popup-blocked' || noUser) {
    return (
      <div className="acct">
        <button type="button" className="btn btn-quiet acct-in" aria-label="Sign in with Google" onClick={() => cloud.signIn()}><span className="wide">Sign in with Google</span><span className="narrow" aria-hidden="true">Sign in</span></button>
        {status === 'popup-blocked' && <span className="small acct-hint" role="status">Allow pop ups for this site, then sign in again.</span>}
        {noUser && <span className="small acct-hint" role="status">{status === 'offline' ? 'You are offline. The game still saves on this device.' : 'Could not sign in. Try again in a moment.'}</span>}
      </div>
    );
  }
  const name = user?.name ?? user?.email ?? 'Your account';
  const tone = status === 'synced' ? 'good' : status === 'error' ? 'bad' : status === 'offline' ? 'warn' : 'idle';
  return (
    <div className="acct" ref={box}>
      <button type="button" className="acct-me" aria-expanded={open} aria-label={`${name}. ${dotText[status] ?? ''}`} onClick={() => setOpen(o => !o)}>
        {user?.photoUrl ? <img src={user.photoUrl} alt="" width={30} height={30} referrerPolicy="no-referrer" /> : <span className="acct-initial" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>}
        <span className="acct-dot" data-tone={tone} aria-hidden="true" />
      </button>
      {open && (
        <div className="acct-menu card stack" role="group" aria-label="Your account">
          <span style={{ fontWeight: 800 }}>{name}</span>
          <span className="small">{dotText[status] ?? ''}</span>
          <a className="btn btn-quiet" href="../#you">Your dashboard</a>
          <button type="button" className="btn btn-quiet" onClick={() => { setOpen(false); cloud.signOut(); }}>Sign out</button>
        </div>
      )}
    </div>
  );
}

/** For Settings: delete this game's cloud copy, behind a confirm. Hidden when cloud save is off or nobody is signed in. */
export function CloudSettings() {
  const { status, user } = useCloud(cloud);
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  if (status === 'off') return null;
  return (
    <div className="stack" style={{ gap: 8 }}>
      <span style={{ fontWeight: 800 }}>Your account</span>
      {user ? (
        <>
          <span className="small">Signed in as {user.name ?? user.email}. This game's progress follows you to any device you sign in on.</span>
          {!confirm
            ? <button type="button" className="btn btn-quiet" onClick={() => setConfirm(true)}>Delete this game's cloud data</button>
            : <div className="panel panel-warn"><b>Delete the cloud copy?</b>This removes this game's save and history from your account and signs you out. Progress in this browser stays.
                <div className="row" style={{ marginTop: 10 }}>
                  <button type="button" className="btn btn-ink" onClick={async () => { const ok = await cloud.deleteMyData(); setConfirm(false); setMsg(ok ? 'Deleted, and signed out.' : 'Could not delete it. Try again when you are online.'); }}>Delete it</button>
                  <button type="button" className="btn btn-quiet" onClick={() => setConfirm(false)}>Keep it</button>
                </div></div>}
        </>
      ) : <span className="small">Sign in with Google from the top of the page to keep progress on every device.</span>}
      {msg && <span className="small" role="status">{msg}</span>}
      <a className="small" href="../privacy.html">Privacy</a>
    </div>
  );
}
