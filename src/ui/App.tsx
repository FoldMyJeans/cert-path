import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ingest } from '../content/ingest';
import * as G from '../engine/game';
import { load, save, wipe } from '../engine/store';
import { MotionProvider } from './motion';
import { Logo } from './Cast';
import { Onboard } from './Onboard';
import { PathScreen } from './Path';
import { LevelScreen } from './Level';
import { LaunchScreen } from './Launch';
import { Home } from './Home';

const unit = ingest;

function useHash(): [string, (to: string) => void] {
  // Plain #name routes only: the artifact host passes nothing else between the page and its URL.
  const read = () => location.hash.replace(/^#\/?/, '').replace(/^level-/, 'level/');
  const [h, setH] = useState(read);
  useEffect(() => {
    const f = () => setH(read());
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  return [h, (to: string) => { location.hash = to.replace('/', '-'); }];
}

/** Test hook: ?now=2026-12-09 pretends it is that day, so spaced returns can be checked without waiting. */
function clock(): Date {
  const q = new URLSearchParams(location.search).get('now');
  if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) {
    const d = new Date();
    const [y, m, day] = q.split('-').map(Number);
    return new Date(y, m - 1, day, d.getHours(), d.getMinutes(), d.getSeconds());
  }
  return new Date();
}

export function App() {
  const [s, setS] = useState<G.GameState>(load);
  const [route, go] = useHash();
  const [settings, setSettings] = useState(false);
  useEffect(() => save(s), [s]);
  const update = useCallback((f: (s: G.GameState) => G.GameState) => setS(prev => f(prev)), []);
  const now = clock();

  // Pick the level's incident once, when the level opens, so it does not change mid level.
  const levelId = route.startsWith('level/') ? route.slice(6) : null;
  const level = unit.levels.find(l => l.id === levelId) ?? null;
  const incidentRef = useRef<{ key: string; value: ReturnType<typeof makeIncident> } | null>(null);
  function makeIncident() {
    if (!level) return null;
    const pick = G.nextIncident(s, unit, now, [level.idea.id]);
    return pick ? { variant: pick.variant, due: pick.due, fromLevel: pick.level } : null;
  }
  if (level && incidentRef.current?.key !== level.id) incidentRef.current = { key: level.id, value: makeIncident() };
  if (!level) incidentRef.current = null;

  let screen: React.ReactNode;
  if (route === 'start') {
    screen = (
      <Onboard idea={unit.levels[0].idea}
        onFixed={c => update(x => G.finishLevel(G.finishOnboarding(x, new Date(), c, 'fanout'), new Date(), 'ingest-1', 'fanout', c, 0, 0, 2))}
        onKept={(v, c, conf) => update(x => G.answerIncident(x, new Date(), 'fanout', v, c, conf))}
        onSeat={seat => { update(x => G.chooseSeat(x, new Date(), seat)); go('path'); }}
        onLeave={() => go('path')} />
    );
  } else if (level) {
    screen = (
      <LevelScreen key={level.id} unit={unit} level={level} incident={incidentRef.current?.value ?? null} done={s.levelsDone}
        onIncident={(idea, v, c, conf) => update(x => G.answerIncident(x, new Date(), idea, v, c, conf))}
        onFinish={r => { update(x => G.finishLevel(x, new Date(), level.id, level.idea.id, r.attemptCorrect, r.clueRight, r.clueTotal, r.minutes)); go('path'); }}
        onLeave={() => go('path')} />
    );
  } else if (route === 'launch') {
    screen = (
      <LaunchScreen unit={unit} record={s.launch} seat={s.seat}
        onLaunch={p => { const r = G.launch(s, unit, new Date(), p); setS(r.state); return r.result; }}
        onLeave={() => go('path')} />
    );
  } else if (route === 'path' && s.onboarded) {
    screen = <PathScreen s={s} unit={unit} now={now} onOpen={go} />;
  } else {
    screen = <Home s={s} unit={unit} onStart={() => go('start')} onPath={() => go('path')} />;
  }

  const inPlay = route === 'start' || !!level || route === 'launch';
  return (
    <MotionProvider pref={s.motion}>
      <header className="top">
        <button type="button" className="brand" onClick={() => go(s.onboarded ? 'path' : '')} aria-label="cert path, home"><Logo />cert path</button>
        <span className="grow" />
        {!inPlay && <button type="button" className="iconbtn" aria-label="Settings" onClick={() => setSettings(true)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></svg>
        </button>}
      </header>
      <main>{screen}</main>
      <footer className="foot">Unofficial study game. Not affiliated with or endorsed by Google. Ottero is a fictional company. Progress is kept on this computer only.</footer>
      {settings && <Settings s={s} onMotion={m => update(x => G.setMotion(x, m))} onReset={() => { wipe(); setS(G.fresh()); go(''); setSettings(false); }} onClose={() => setSettings(false)} />}
    </MotionProvider>
  );
}

function Settings({ s, onMotion, onReset, onClose }: { s: G.GameState; onMotion: (m: G.MotionPref) => void; onReset: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { ref.current?.showModal(); }, []);
  const opts = useMemo(() => [['system', 'Match system'], ['reduced', 'Reduced'], ['full', 'Full']] as const, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="set-title">
      <div className="stack" style={{ padding: 24 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 className="h2" id="set-title">Settings</h2>
          <button type="button" className="iconbtn" aria-label="Close" onClick={() => ref.current?.close()}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="stack">
          <legend style={{ fontWeight: 800, marginBottom: 8 }}>Motion</legend>
          <div className="row">
            {opts.map(([id, label]) => (
              <button key={id} type="button" className="btn btn-quiet" aria-pressed={s.motion === id} onClick={() => onMotion(id)}>{label}</button>
            ))}
          </div>
          <span className="small">Reduced stops moving packets and shows still dots with arrows instead.</span>
        </fieldset>
        <div className="stack" style={{ gap: 8 }}>
          <span style={{ fontWeight: 800 }}>Progress</span>
          {!confirm
            ? <button type="button" className="btn btn-quiet" onClick={() => setConfirm(true)}>Start over</button>
            : <div className="panel panel-warn"><b>Start over?</b>This clears every level, incident and launch on this computer. It cannot be undone.<div className="row" style={{ marginTop: 10 }}><button type="button" className="btn btn-ink" onClick={onReset}>Clear and start over</button><button type="button" className="btn btn-quiet" onClick={() => setConfirm(false)}>Keep my progress</button></div></div>}
        </div>
      </div>
    </dialog>
  );
}
