import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createCloudSave, type CloudStatus } from '../../shared/cloud/cloud';
import { useCloud } from '../../shared/cloud/react';
import { claimUsername, deleteAccountData, getProfile, isUsernameFree, listHistory, type HistoryPoint, type Profile } from '../../shared/cloud/profile';
import { checkUsername, dayOf } from '../../shared/cloud/util';
import { GAMES, localSummary, progressOf, type GameInfo, type GameStats } from './games';
import markSvg from '../../design/brand/tycho-mark.svg?raw';

// The hub is not a game: it only signs in and reads. accountOnly: no game doc is read or written.
const cloud = createCloudSave({ game: 'hub', storageKey: 'tycho.hub.none', score: () => 0, apply: () => {}, accountOnly: true });

const signedIn = (s: CloudStatus) => s === 'syncing' || s === 'synced' || s === 'offline' || s === 'error';

export function App() {
  const { status, user } = useCloud(cloud);
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined); // undefined: not loaded
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const isIn = signedIn(status) && user !== null;
  // #demo shows the signed in dashboard with sample data, for design checks. Nothing is read or written.
  const demo = typeof location !== 'undefined' && location.hash === '#demo';

  const refresh = useCallback(async () => {
    setLoadError(null);
    const [p, h] = await Promise.all([getProfile(), listHistory()]);
    if (p.ok) setProfile(p.value); else { setProfile(undefined); setLoadError(p.error); }
    if (h.ok) setHistory(h.value);
  }, []);

  useEffect(() => {
    if (isIn) void refresh();
    else { setProfile(undefined); setHistory([]); }
  }, [isIn, refresh]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <a className="brand" href="./" aria-label="Tycho home">
          <span className="mark" dangerouslySetInnerHTML={{ __html: markSvg }} />
          <span>Tycho</span>
        </a>
        <span className="grow" />
        <Account status={status} name={profile?.username ?? user?.name ?? null} photo={user?.photoUrl ?? null} />
      </header>
      <main id="main" className="wrap">
        {demo && !isIn && <><p className="notice demo" role="note">Sample dashboard with made up progress. Sign in to see yours.</p><Dashboard profile={SAMPLE_PROFILE} history={sampleHistory()} onChanged={() => {}} sample /></>}
        {isIn && profile === null && <PickName onDone={refresh} suggestion={user?.name ?? user?.email ?? ''} />}
        {isIn && profile && <Dashboard profile={profile} history={history} onChanged={refresh} />}
        {isIn && loadError && <p className="notice" role="alert">{loadError} <button className="link" onClick={() => void refresh()}>Try again</button></p>}
        {!isIn && !demo && <Welcome status={status} />}
        <Games history={demo && !isIn ? sampleHistory() : history} signedIn={isIn || demo} uid={isIn ? user?.uid ?? null : null} />
      </main>
      <footer className="foot">
        <p>Free study games. Unofficial, not affiliated with or endorsed by Google. Tycho is a fictional company.</p>
        <p><a href="./privacy.html">Privacy</a></p>
      </footer>
    </>
  );
}

// ---------- header account control ----------

function Account({ status, name, photo }: { status: CloudStatus; name: string | null; photo: string | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close); document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  if (status === 'off') return null;
  if (status === 'signed-out' || status === 'popup-blocked') return <GoogleButton compact />;
  if (status === 'signing-in') return <span className="chip" aria-live="polite"><span className="spin" aria-hidden="true" />Signing in</span>;
  return (
    <div className="acct" ref={ref}>
      <button className="acct-btn" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(o => !o)}>
        {photo ? <img src={photo} alt="" referrerPolicy="no-referrer" /> : <span className="avatar" aria-hidden="true">{(name ?? '?').slice(0, 1).toUpperCase()}</span>}
        <span className="acct-name">{name ? (name.includes(' ') ? name : `@${name}`) : 'Account'}</span>
        <SyncDot status={status} />
      </button>
      {open && (
        <div className="menu" role="menu">
          <a role="menuitem" href="#you">Your progress</a>
          <a role="menuitem" href="#settings">Account settings</a>
          <button role="menuitem" onClick={() => { setOpen(false); void cloud.signOut(); }}>Sign out</button>
        </div>
      )}
    </div>
  );
}

function SyncDot({ status }: { status: CloudStatus }) {
  const label = status === 'synced' ? 'Saved to your account' : status === 'syncing' ? 'Saving' : status === 'offline' ? 'Offline, will save when back online' : 'Could not save, will try again';
  return <span className={`dot dot-${status}`} role="img" aria-label={label} title={label} />;
}

function GoogleButton({ compact = false }: { compact?: boolean }) {
  const { status } = useCloud(cloud);
  const busy = status === 'signing-in';
  return (
    <span className="gwrap">
      <button className={`gbtn${compact ? ' gbtn-compact' : ''}`} onClick={() => void cloud.signIn()} disabled={busy}>
        <svg viewBox="0 0 48 48" aria-hidden="true" width="18" height="18">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/>
          <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.4 5.7c4.3-4 6.9-9.9 6.9-17.2z"/>
          <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C1 16.4 0 20.1 0 24s1 7.6 2.6 10.8l7.9-6.1z"/>
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/>
        </svg>
        {busy ? 'Signing in' : 'Sign in with Google'}
      </button>
      {status === 'popup-blocked' && <span className="hint" role="alert">Your browser blocked the sign in window. Allow pop-ups for this site, then try again.</span>}
    </span>
  );
}

// ---------- signed out ----------

function Welcome({ status }: { status: CloudStatus }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title" tabIndex={-1}>Learn data intelligence by running a company's data.</h1>
      <p className="lede">Data intelligence is how a company turns raw data into answers and smart products: collecting it, storing it, analysing it and teaching machines with it. Each game covers one part, starts from zero and has its own story and tutorial. Play any one first. More parts are on the way.</p>
      {status !== 'off' && (
        <div className="keep">
          <div>
            <p className="keep-title">Keep your progress on every device</p>
            <p className="keep-body">Sign in with Google and your levels, launches and streak follow you to your laptop, your phone and any browser. Playing without signing in works too; your progress then stays in this browser.</p>
          </div>
          <GoogleButton />
        </div>
      )}
    </section>
  );
}

// ---------- username ----------

function PickName({ onDone, suggestion }: { onDone: () => void; suggestion: string }) {
  const initial = useMemo(() => suggestion.split('@')[0].toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 20), [suggestion]);
  return (
    <section className="panel pick" aria-labelledby="pick-title">
      <h1 id="pick-title" tabIndex={-1}>Pick your username</h1>
      <p className="lede small">It is how Tycho greets you and how your progress is labelled. You can change it later.</p>
      <NameForm initial={initial} submitLabel="Save username" onSaved={onDone} />
    </section>
  );
}

function NameForm({ initial, submitLabel, onSaved, current }: { initial: string; submitLabel: string; onSaved: () => void; current?: string }) {
  const [value, setValue] = useState(initial);
  const [check, setCheck] = useState<{ state: 'idle' | 'checking' | 'free' | 'taken' | 'bad' | 'same'; text: string }>({ state: 'idle', text: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const seq = useRef(0);

  useEffect(() => {
    const n = ++seq.current;
    const parsed = checkUsername(value);
    if ('error' in parsed) { setCheck({ state: value ? 'bad' : 'idle', text: value ? parsed.error : '' }); return; }
    if (parsed.name === current) { setCheck({ state: 'same', text: 'That is your username now.' }); return; }
    setCheck({ state: 'checking', text: 'Checking' });
    const t = setTimeout(async () => {
      const r = await isUsernameFree(parsed.name);
      if (n !== seq.current) return;
      if (!r.ok) setCheck({ state: 'idle', text: r.error });
      else setCheck(r.value ? { state: 'free', text: `@${parsed.name} is free.` } : { state: 'taken', text: `@${parsed.name} is taken.` });
    }, 350);
    return () => clearTimeout(t);
  }, [value, current]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (check.state !== 'free') return;
    setSaving(true); setError(null);
    const r = await claimUsername(value);
    setSaving(false);
    if (r.ok) onSaved(); else setError(r.error);
  };

  return (
    <form className="nameform" onSubmit={submit} noValidate>
      <label htmlFor="uname" className="sr">Username</label>
      <div className="field">
        <span className="at" aria-hidden="true">@</span>
        <input id="uname" value={value} onChange={e => setValue(e.target.value.toLowerCase())} autoComplete="nickname" spellCheck={false}
          maxLength={20} aria-describedby="uname-help uname-check" aria-invalid={check.state === 'bad' || check.state === 'taken'} />
      </div>
      <p id="uname-help" className="help">3 to 20 letters, numbers or underscores.</p>
      <p id="uname-check" className={`check check-${check.state}`} aria-live="polite">{check.text}</p>
      {error && <p className="check check-taken" role="alert">{error}</p>}
      <button className="btn btn-primary" disabled={check.state !== 'free' || saving}>{saving ? 'Saving' : submitLabel}</button>
    </form>
  );
}

// ---------- dashboard ----------

interface Latest { stats: GameStats; day: string; at: number }

function latestByGame(history: HistoryPoint[]): Map<string, Latest> {
  const m = new Map<string, Latest>();
  for (const h of history) {
    const cur = m.get(h.game);
    if (!cur || h.day > cur.day || (h.day === cur.day && h.updatedAtMs > cur.at)) m.set(h.game, { stats: h.stats as GameStats, day: h.day, at: h.updatedAtMs });
  }
  return m;
}

function Dashboard({ profile, history, onChanged, sample = false }: { profile: Profile; history: HistoryPoint[]; onChanged: () => void; sample?: boolean }) {
  const since = new Date(profile.createdAtMs || Date.now()).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const played = new Set(history.map(h => h.game));
  return (
    <section id="you" className="dash" aria-labelledby="dash-title">
      <div className="dash-head">
        <h1 id="dash-title" tabIndex={-1}>Welcome back, @{profile.username}</h1>
        <p className="muted">Playing since {since}. {sample ? 'This is sample progress.' : 'Your progress is saved to your Google account.'}</p>
      </div>
      {played.size === 0 ? (
        <p className="panel empty">No progress in your account yet. Pick a game below. Each level you finish shows up here, on every device you sign in on.</p>
      ) : (
        <div className="dash-grid">
          <Growth history={history} />
          <Activity history={history} />
        </div>
      )}
      {!sample && <Settings profile={profile} onChanged={onChanged} />}
    </section>
  );
}

/** How am I growing? Ideas learned (or levels done) per game, by day, last 30 days. */
function Growth({ history }: { history: HistoryPoint[] }) {
  const days = lastDays(30);
  const series = GAMES.map(g => {
    const byDay = new Map(history.filter(h => h.game === g.id).map(h => [h.day, h] as const));
    const metric = (h: HistoryPoint) => Number(h.stats.ideasLearned ?? h.stats.levelsDone ?? h.score) || 0;
    let last: number | null = null;
    const points = days.map(d => { const h = byDay.get(d); if (h) last = metric(h); return last; });
    return { g, points, any: byDay.size > 0 };
  }).filter(s => s.any);
  const max = Math.max(1, ...series.flatMap(s => s.points.map(p => p ?? 0)));
  const W = 600, H = 200, P = 28;
  const x = (i: number) => P + (i * (W - P * 2)) / (days.length - 1);
  const y = (v: number) => H - P - (v * (H - P * 2)) / max;
  const unit = series.some(s => history.some(h => h.game === s.g.id && h.stats.ideasLearned !== undefined)) ? 'ideas learned' : 'levels done';
  return (
    <figure className="panel growth">
      <figcaption><span className="fig-title">Growth</span><span className="muted"> {unit}, last 30 days</span></figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Line chart of ${unit} per game over the last 30 days`} preserveAspectRatio="none">
        {[0, 0.5, 1].map(f => <line key={f} x1={P} x2={W - P} y1={y(max * f)} y2={y(max * f)} className="gridline" />)}
        <text x={P - 6} y={y(max) + 4} className="axis" textAnchor="end">{max}</text>
        <text x={P - 6} y={y(0) + 4} className="axis" textAnchor="end">0</text>
        {series.map(({ g, points }) => {
          const d = points.map((p, i) => (p === null ? null : `${x(i)},${y(p)}`)).filter(Boolean);
          return d.length ? <polyline key={g.id} points={d.join(' ')} fill="none" stroke={g.accent} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" /> : null;
        })}
      </svg>
      <ul className="legend">{series.map(({ g, points }) => <li key={g.id}><span className="swatch" style={{ background: g.accent }} />{g.short}: {[...points].reverse().find(p => p !== null) ?? 0}</li>)}</ul>
      <table className="sr">
        <caption>{unit} by day</caption>
        <thead><tr><th>Day</th>{series.map(s => <th key={s.g.id}>{s.g.short}</th>)}</tr></thead>
        <tbody>{days.map((d, i) => <tr key={d}><td>{d}</td>{series.map(s => <td key={s.g.id}>{s.points[i] ?? ''}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  );
}

/** How steady am I? The days in the last 30 that had any play. */
function Activity({ history }: { history: HistoryPoint[] }) {
  const days = lastDays(30);
  const playedDays = new Set(history.map(h => h.day));
  const count = days.filter(d => playedDays.has(d)).length;
  return (
    <div className="panel activity">
      <p className="fig-title">Showing up</p>
      <p className="big">{count}<span className="muted"> of the last 30 days</span></p>
      <ol className="days" aria-label="Days played in the last 30 days">
        {days.map(d => <li key={d} className={playedDays.has(d) ? 'on' : ''} title={d}><span className="sr">{d}: {playedDays.has(d) ? 'played' : 'no play'}</span></li>)}
      </ol>
    </div>
  );
}

function lastDays(n: number): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) out.push(dayOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
  return out;
}

// ---------- the game cards (signed in or not) ----------

function Games({ history, signedIn: isIn, uid }: { history: HistoryPoint[]; signedIn: boolean; uid: string | null }) {
  const latest = useMemo(() => latestByGame(history), [history]);
  return (
    <section className="games-sec" aria-labelledby="games-title">
      <h2 id="games-title" className={isIn ? '' : 'sr'}>Your games</h2>
      <div className="games">
        {[...GAMES].sort((a, b) => a.order - b.order).map(g => <GameCard key={g.id} g={g} latest={latest.get(g.id)} uid={uid} />)}
      </div>
    </section>
  );
}

function GameCard({ g, latest, uid }: { g: GameInfo; latest: Latest | undefined; uid: string | null }) {
  // This device's summary counts only if it is this account's progress (or nobody is signed in).
  const summary = localSummary(g.id);
  const local = summary && (!uid || !summary.owner || summary.owner === uid) ? summary : null;
  // The newer of this device's summary and the account's latest day.
  const stats: GameStats | undefined = local && (!latest || local.at >= latest.at) ? local.stats : latest?.stats;
  const p = progressOf(stats);
  const started = !!stats && (stats.levelsDone ?? 0) > 0;
  return (
    <a className="game" href={g.path} style={{ ['--accent' as string]: g.accent }}>
      <span className="tag">{g.tag}</span>
      <h3>{g.title}</h3>
      <p>{g.pitch}</p>
      {p !== null && started && (
        <div className="prog">
          <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={stats!.levelsTotal} aria-valuenow={stats!.levelsDone ?? 0} aria-label={`${g.short} progress`}>
            <span style={{ width: `${Math.round(p * 100)}%` }} />
          </div>
          <p className="prog-line">
            {stats!.levelsDone} of {stats!.levelsTotal} levels
            {stats!.launchesTotal ? ` · ${stats!.launchesDone ?? 0} of ${stats!.launchesTotal} launches` : ''}
            {stats!.streakDays ? ` · ${stats!.streakDays} day streak` : ''}
          </p>
        </div>
      )}
      <span className="go">{started ? 'Continue' : 'Play'}<span aria-hidden="true"> →</span></span>
    </a>
  );
}

// ---------- settings ----------

function Settings({ profile, onChanged }: { profile: Profile; onChanged: () => void }) {
  const [renaming, setRenaming] = useState(false);
  const [confirming, setConfirming] = useState(false);
  return (
    <section id="settings" className="panel settings" aria-labelledby="settings-title">
      <h2 id="settings-title">Account settings</h2>
      <div className="row">
        <div><p className="label">Username</p><p>@{profile.username}</p></div>
        {!renaming && <button className="btn btn-quiet" onClick={() => setRenaming(true)}>Change</button>}
      </div>
      {renaming && <NameForm initial={profile.username} current={profile.username} submitLabel="Save new username" onSaved={() => { setRenaming(false); onChanged(); }} />}
      <div className="row">
        <div><p className="label">Sign out</p><p className="muted">Your progress stays in your account and in this browser.</p></div>
        <button className="btn btn-quiet" onClick={() => void cloud.signOut()}>Sign out</button>
      </div>
      <div className="row">
        <div><p className="label">Delete my account</p><p className="muted">Removes your username, every game's cloud save and your history. Progress saved in this browser stays until you clear it.</p></div>
        <button className="btn btn-danger" onClick={() => setConfirming(true)}>Delete</button>
      </div>
      <p className="muted small"><a href="./privacy.html">What Tycho stores and why</a></p>
      {confirming && <ConfirmDelete username={profile.username} onClose={() => setConfirming(false)} />}
    </section>
  );
}

function ConfirmDelete({ username, onClose }: { username: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const go = async () => {
    setBusy(true); setError(null);
    const r = await deleteAccountData();
    setBusy(false);
    if (r.ok) { onClose(); location.reload(); } else setError(r.error);
  };
  return (
    <dialog ref={ref} className="dialog" onClose={onClose} aria-labelledby="del-title">
      <h2 id="del-title">Delete your Tycho account?</h2>
      <p>This removes @{username}, every game's cloud save and all your history. It cannot be undone.</p>
      <label htmlFor="del-confirm">Type your username to confirm</label>
      <input id="del-confirm" value={typed} onChange={e => setTyped(e.target.value.toLowerCase())} autoComplete="off" spellCheck={false} />
      {error && <p className="check check-taken" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button className="btn btn-quiet" onClick={() => ref.current?.close()}>Keep my account</button>
        <button className="btn btn-danger" disabled={typed !== username || busy} onClick={() => void go()}>{busy ? 'Deleting' : 'Delete everything'}</button>
      </div>
    </dialog>
  );
}

// ---------- sample data for #demo ----------

const SAMPLE_PROFILE: Profile = { username: 'sample_player', createdAtMs: Date.now() - 40 * 86400000, updatedAtMs: Date.now() };

function sampleHistory(): HistoryPoint[] {
  const out: HistoryPoint[] = [];
  const days = lastDays(30);
  const plan: [string, number, number, number][] = [['adp', 24, 0.9, 1], ['pde', 20, 0.55, 3], ['pmle', 26, 0.25, 12]];
  for (const [game, total, reach, start] of plan) {
    let ideas = 0;
    days.forEach((day, i) => {
      if (i < start || (i * 7 + game.length) % 5 === 0) return;
      ideas += 1 + ((i + game.length) % 3);
      const levelsDone = Math.min(total, Math.round((total * reach * (i - start + 1)) / (30 - start)));
      out.push({ game, day, score: levelsDone * 10 + ideas, updatedAtMs: Date.now() - (30 - i) * 86400000,
        stats: { levelsDone, levelsTotal: total, ideasLearned: ideas, streakDays: i === 29 ? 6 : 0, launchesDone: Math.floor(levelsDone / 5), launchesTotal: Math.ceil(total / 5) } });
    });
  }
  return out;
}
