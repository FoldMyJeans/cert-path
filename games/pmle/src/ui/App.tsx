import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { course } from '../content/course';
import { levelsOf, unitById, unitOfLevel } from '../engine/course';
import * as G from '../engine/game';
import { KEY, exportSave, importSave, load, parseSave, save, wipe } from '../engine/store';
import { progressScore } from '../engine/progress';
import { MotionProvider } from './motion';
import { Logo } from './Cast';
import { Tutorial } from './Tutorial';
import { CoachLayer } from './AskCoach';
import { Account, CloudSettings } from './Account';
import { CoachSettings } from './Coach';
import { cloud, whenCloudApplies } from './cloudSave';
import { useOneUnderlinePerScreen } from './Gloss';
import { useCloud } from '../../../../shared/cloud/react';
import { PathScreen } from './Path';
import { LevelScreen } from './Level';
import { LaunchScreen } from './Launch';
import { Home } from './Home';
import { OnCallScreen } from './OnCall';
import { ExamDialog } from './Exam';
import { Ending } from './Ending';
import { MockScreen } from './Mock';
import { RecordScreen } from './Record';
import { mockOpen, unitCheckOpen } from '../engine/mock';
import * as O from '../engine/oncall';
import { newWords } from '../engine/terms';
import { launchGrid } from '../engine/share';

const words = newWords(course);


function useHash(guard?: { current: ((to: string) => boolean) | null }): [string, (to: string) => void, (to: string) => void] {
  // Plain #name routes only: the artifact host passes nothing else between the page and its URL.
  const read = () => location.hash.replace(/^#\/?/, '').replace(/^level-/, 'level/');
  const [h, setH] = useState(read);
  const cur = useRef(h);
  cur.current = h;
  useEffect(() => {
    // Back, Forward or a typed address change the hash directly. If work would be lost, put the address
    // back and let the guard ask; the player's answer decides where to go.
    const f = () => {
      const next = read();
      if (next !== cur.current && guard?.current?.(next)) {
        try { history.pushState(null, '', `#${cur.current.replace('/', '-')}`); } catch { /* the address stays changed; the dialog still asks */ }
        return;
      }
      setH(next);
    };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  // Swaps the address without a new history entry, so Back does not bounce to the locked link.
  const replace = (to: string) => {
    try { history.replaceState(null, '', to ? `#${to}` : location.pathname + location.search); } catch { location.replace(`#${to}`); }
    setH(read());
  };
  return [h, (to: string) => { location.hash = to.replace('/', '-'); }, replace];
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
  useOneUnderlinePerScreen();
  const [s, setS] = useState<G.GameState>(() => load());
  const hashGuard = useRef<((to: string) => boolean) | null>(null);
  const [route, go, replaceRoute] = useHash(hashGuard);
  const [settings, setSettings] = useState(false);
  const [examOpen, setExamOpen] = useState(false);
  // A link to a screen that is not open yet says so once, on the path, instead of landing silently on home.
  const [bounced, setBounced] = useState<string | null>(null);
  const armed = useRef(false);
  // False when the browser would not keep the save (storage full or blocked): the player is told once.
  const [kept, setKept] = useState(true);
  useEffect(() => { setKept(save(s)); cloud.queueSave(JSON.stringify(s)); }, [s]);
  // A cloud copy that wins at sign in (another device got further) replaces this one.
  // null means that copy cannot be read: keep this state and put it back in storage.
  useEffect(() => whenCloudApplies(x => setS(prev => { if (!x) save(prev); return x ?? prev; })), []);
  // Another tab on the same save got further: take its progress, so this tab never writes over it.
  useEffect(() => {
    const f = (ev: StorageEvent) => {
      if (ev.key !== KEY || !ev.newValue) return;
      const theirs = parseSave(ev.newValue);
      if (theirs) setS(prev => (progressScore(theirs) > progressScore(prev) ? theirs : prev));
    };
    addEventListener('storage', f);
    return () => removeEventListener('storage', f);
  }, []);
  const update = useCallback((f: (s: G.GameState) => G.GameState) => setS(prev => f(prev)), []);
  const now = clock();
  // The share grid: each launch's first try. Scoring enumerates every design, so it is worked out only when a launch changes.
  const grid = useMemo(() => launchGrid(course.units, id => G.rec(s, id)), [s.launches]);

  // Pick the level's incident once, when the level opens, so it does not change mid level.
  const levelId = route.startsWith('level/') ? route.slice(6) : null;
  // Work in progress (a level past its brief, a practice check with answers) says so here. Leaving it inside
  // the game asks first in a dialog; leaving the page (the brand link, a reload) gets the browser's own prompt.
  const dirty = useRef<'level' | 'mock' | 'launch' | null>(null);
  const setDirty = useCallback((d: 'level' | 'mock' | 'launch' | null) => { dirty.current = d; }, []);
  const [pending, setPending] = useState<{ to: string; what: 'level' | 'mock' | 'launch' } | null>(null);
  const leave = (to: string) => { if (dirty.current) setPending({ to, what: dirty.current }); else go(to); };
  hashGuard.current = to => { if (!dirty.current) return false; setPending({ to, what: dirty.current }); return true; };
  useEffect(() => {
    const f = (e: BeforeUnloadEvent) => { if (!dirty.current) return; e.preventDefault(); e.returnValue = ''; };
    addEventListener('beforeunload', f);
    return () => removeEventListener('beforeunload', f);
  }, []);
  const level = levelsOf(course).find(l => l.id === levelId) ?? null;
  const levelUnit = level ? unitOfLevel(course, level.id)! : null;
  // 'launch' alone is the old Ingest route, kept so saved links still open.
  const launchUnit = route === 'launch' ? course.units[0] : route.startsWith('launch-') ? unitById(course, route.slice(7)) ?? null : null;
  // A change order: #change-<unitId>-<changeId>. It opens once that unit's launch has passed all four.
  const [, cu, cid] = route.startsWith('change-') ? route.split('-') : [];
  const changeUnit = cu ? unitById(course, cu) ?? null : null;
  const change = changeUnit?.changes?.find(c => c.id === cid) ?? null;
  const incidentRef = useRef<{ key: string; value: ReturnType<typeof makeIncident> } | null>(null);
  function makeIncident() {
    if (!level) return null;
    const pick = G.nextIncident(s, course, now, [level.idea.id]);
    return pick ? { variant: pick.variant, due: pick.due, fromLevel: pick.level } : null;
  }
  if (level && incidentRef.current?.key !== level.id) incidentRef.current = { key: level.id, value: makeIncident() };
  if (!level) incidentRef.current = null;

  // The shift is fixed when On call opens, so answering does not shrink the list under the player.
  const shiftRef = useRef<O.Call[] | null>(null);
  const shiftLeft = useRef(0);
  // How many wait beyond this shift is counted when the shift starts; answered ideas leave the due list as the shift goes.
  if (route === 'oncall' && !shiftRef.current) { shiftRef.current = O.onCallQueue(s, course, now); shiftLeft.current = O.onCallQueue(s, course, now, Infinity).length - shiftRef.current.length; }
  if (route !== 'oncall') shiftRef.current = null;
  const plan = O.plan(s, course, now);

  let screen: React.ReactNode;
  let fallback = false;
  useEffect(() => {
    if (!fallback || !route) return;
    if (s.onboarded) { setBounced(route === 'mock' ? 'The practice check opens once you have learned 4 ideas.' : 'That screen is not open yet. Here is where you are now.'); replaceRoute('path'); } else replaceRoute('');
  });
  useEffect(() => {
    if (!bounced) { armed.current = false; return; }
    // The route may still be the locked one for a moment: only leaving the path afterwards clears the note.
    if (route !== 'path') { if (armed.current) setBounced(null); return; }
    armed.current = true;
    const t = setTimeout(() => setBounced(null), 6000);
    return () => clearTimeout(t);
  }, [route, bounced]);
  if (route === 'start') {
    screen = (
      <Tutorial
        onDone={() => { update(x => G.finishTour(x, clock(), false)); go(`level/${course.units[0].levels[0].id}`); }}
        onSkip={() => { update(x => G.finishTour(x, clock(), true)); go(`level/${course.units[0].levels[0].id}`); }} />
    );
  } else if (level && s.onboarded && G.unitOpen(s, course, levelUnit!.id) && levelUnit!.levels.slice(0, levelUnit!.levels.indexOf(level)).every(l => s.levelsDone.includes(l.id))) {
    screen = (
      <LevelScreen key={level.id} unit={levelUnit!} level={level} incident={incidentRef.current?.value ?? null} done={s.levelsDone} words={words.get(level.id)}
        resume={G.levelStep(s, level.id)} onStep={p => update(x => G.saveLevelStep(x, p))}
        onIncident={(idea, v, c, conf) => update(x => G.answerIncident(x, clock(), idea, v, c, conf))}
        onFinish={r => { update(x => G.finishLevel(x, clock(), level.id, level.idea.id, r.attemptCorrect, r.clueRight, r.clueTotal, r.minutes, r.selfCheck)); const nx = levelUnit!.levels[levelUnit!.levels.indexOf(level) + 1]; go(nx && !s.levelsDone.includes(nx.id) ? `level/${nx.id}` : 'path'); }}
        onDrill={s.levelsDone.includes(level.id) ? () => go(`drill-${level.id}`) : undefined}
        onLeave={() => leave('path')} />
    );
  } else if (launchUnit && G.unitOpen(s, course, launchUnit.id)) {
    const unit = launchUnit;
    screen = (
      <LaunchScreen onDirty={setDirty} key={unit.id} unit={unit} record={G.rec(s, unit.id)} seat={s.seat} start={G.rec(s, unit.id).best ?? undefined}
        onLaunch={p => { const r = G.launch(s, unit, clock(), p); setS(r.state); return r.result; }}
        onEnding={unit.id === course.units[course.units.length - 1].id ? () => go('ending') : undefined}
        waiting={unit.id === course.units[course.units.length - 1].id ? G.conditions(s, course).open : []}
        onUnit={id => go(`launch-${id}`)}
        grid={grid}
        onLeave={() => leave('path')} />
    );
  } else if (route === 'ending' && G.storyEnded(s, course)) {
    screen = <Ending s={s} course={course} grid={grid} due={O.onCallQueue(s, course, now).length} onShift={() => go('oncall')} onPath={() => go('path')} onMock={() => go('mock')} />;
  } else if (changeUnit && change && G.rec(s, changeUnit.id).cleared) {
    const unit = changeUnit;
    const own = G.rec(s, G.launchKey(unit.id, change));
    screen = (
      <LaunchScreen onDirty={setDirty} key={route} unit={unit} change={change} start={own.last ?? G.rec(s, unit.id).best ?? undefined} record={own} seat={s.seat}
        onLaunch={p => { const r = G.launch(s, unit, clock(), p, change); setS(r.state); return r.result; }}
        onLeave={() => leave('path')} />
    );
  } else if (route === 'oncall' && s.onboarded) {
    screen = (
      <OnCallScreen queue={shiftRef.current ?? []} left={shiftLeft.current} events={s.events} next={O.nextDue(s, now)}
        onAnswer={(c, ok, conf) => update(x => G.answerIncident(x, clock(), c.memory.ideaId, c.variant.id, ok, conf))}
        onFinish={(n, m) => { update(x => G.finishOnCall(x, clock(), n, m)); go('path'); }}
        onLeave={() => go('path')} />
    );
  } else if (route === 'mock' && s.onboarded && mockOpen(s, course)) {
    // The check reads the save and never moves the recall schedule: finishMock keeps memories as they are.
    screen = <MockScreen s={s} course={course} onDirty={setDirty} onFinish={r => update(x => G.finishMock(x, clock(), r))} onLeave={() => leave('record')} />;
  } else if (route.startsWith('mock-') && s.onboarded && unitCheckOpen(s, course, route.slice(5))) {
    // A section check at the end of a unit: optional, and it never moves the recall schedule either.
    screen = <MockScreen key={route} s={s} course={course} unit={route.slice(5)} onDirty={setDirty} onFinish={r => update(x => G.finishMock(x, clock(), r))} onLeave={() => leave('path')} />
  } else if (route.startsWith('drill-') && s.onboarded && s.levelsDone.includes(route.slice(6))) {
    // Practise this decision: a done level's exam cases, two at a time. Not a check, so nothing is saved.
    const du = unitOfLevel(course, route.slice(6))!;
    screen = <MockScreen key={route} s={s} course={course} drill={route.slice(6)} onFinish={() => {}} onDirty={setDirty} onLeave={() => leave('path')}
      onSection={unitCheckOpen(s, course, du.id) ? () => go(`mock-${du.id}`) : undefined} />;
  } else if (route === 'record' && s.onboarded) {
    screen = <RecordScreen s={s} course={course} now={now} onPath={() => go('path')} onMock={() => go('mock')} />;
  } else if (route === 'path' && s.onboarded) {
    screen = <PathScreen s={s} course={course} now={now} onOpen={go} oncall={O.onCallQueue(s, course, now, Infinity).length} nextDue={O.nextDue(s, now)}
      plan={plan} onPlan={() => setExamOpen(true)} onPassed={() => update(x => G.examPassed(x, clock()))} onPitched={() => update(G.pitchMock)} />;
  } else {
    // A link to a screen that is not open yet lands here: the address follows, so a reload or a share shows this screen.
    fallback = true;
    screen = <Home s={s} course={course} plan={plan} now={now} oncall={O.onCallQueue(s, course, now).length} onStart={() => go('start')} onPath={() => go('path')} onMock={() => go('mock')} />;
  }

  // The story clock moves with the player's progress, never with real time.
  const doneUnits = course.units.filter(u => G.rec(s, u.id).cleared).length;
  const vouchCount = doneUnits;
  const counter = doneUnits >= 3 || s.levelsDone.some(id => id.startsWith('serve-')) ? 'Models you can vouch for:' : 'Models live:';
  const weekStarts = [1, 3, 5, 8, 10, 12];
  const curUnit = course.units.findIndex(u => !G.rec(s, u.id).cleared);
  const week = curUnit < 0 ? 13 : weekStarts[curUnit] + (course.units[curUnit].levels.filter(l => s.levelsDone.includes(l.id)).length >= course.units[curUnit].levels.length / 2 ? 1 : 0);
  const inPlay = route === 'start' || !!level || !!launchUnit || !!change || route === 'oncall' || route === 'mock' || route.startsWith('mock-') || route.startsWith('drill-');
  return (
    <MotionProvider pref={s.motion}>
      <header className="top">
        <a className="brand" href="../" aria-label="Tycho, all games"><Logo /><span className="wide">tycho</span></a>
        <button type="button" className="linkbtn gamebtn" onClick={() => leave(s.onboarded ? 'path' : '')}>ML Engineer</button>
        <span className="grow" />
        {s.onboarded && <span className="chip" title={counter === 'Models live:' ? 'Launches that pass every check.' : 'The board now asks more than live: a model counts once its launch passes every check and Kepler can show why it holds.'} aria-label={`Story week ${week} of 13. ${counter} ${vouchCount} of 6.`}>Week {week} of 13 · {counter} {vouchCount} of 6</span>}
        {!inPlay && <button type="button" className="iconbtn" aria-label="Settings" onClick={() => setSettings(true)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></svg>
        </button>}
        <Account />
      </header>
      <main>
        {!kept && <p className="toastnote" role="alert">This browser is not keeping your progress. Storage is full or blocked. Download it from Settings on the path before you close this tab.</p>}
        {bounced && route === 'path' && <p className="toastnote" role="status">{bounced}</p>}
        {screen}
      </main>
      <CoachLayer />
      <footer className="foot">Progress is kept on this device, and in your account if you sign in. <a href="../privacy.html">Privacy</a></footer>
      {examOpen && <ExamDialog s={s} course={course} now={now} onSave={d => update(x => G.setExam(x, clock(), d))} onClose={() => setExamOpen(false)} />}
      {settings && <Settings s={s} onLoad={x => { setS(x); setKept(save(x)); cloud.replaceCloud(JSON.stringify(x)); go(x.onboarded ? 'path' : ''); setSettings(false); }} onMotion={m => update(x => G.setMotion(x, m))} onReset={() => { wipe(); const f = G.fresh(); cloud.replaceCloud(JSON.stringify(f)); setS(f); go(''); setSettings(false); }} onClose={() => setSettings(false)} />}
      {pending && <LeaveDialog what={pending.what} onStay={() => { setPending(null); requestAnimationFrame(() => { if (document.activeElement === document.body) document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }); }); }} onLeave={() => { const to = pending.to; dirty.current = null; setPending(null); go(to); }} />}
    </MotionProvider>
  );
}

function Settings({ s, onLoad, onMotion, onReset, onClose }: { s: G.GameState; onLoad: (s: G.GameState) => void; onMotion: (m: G.MotionPref) => void; onReset: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [confirm, setConfirm] = useState(false);
  const [loadMsg, setLoadMsg] = useState<string | null>(null);
  const { user } = useCloud(cloud);
  useEffect(() => { ref.current?.showModal(); }, []);
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportSave(s)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = `tycho-ml-progress-${G.localDay(new Date())}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const pick = async (f: File | undefined) => {
    if (!f) return;
    const st = importSave(await f.text());
    if (!st) { setLoadMsg('That file is not a Tycho ML progress file. Nothing changed.'); return; }
    onLoad(st);
  };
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
        {!user && <div className="stack" style={{ gap: 8 }}>
          <span style={{ fontWeight: 800 }}>Progress</span>
          <span className="small">Without signing in, progress lives in this browser only. To play on another computer, download it here and load it there, or sign in.</span>
          <div className="row">
            <button type="button" className="btn btn-quiet" onClick={download}>Download my progress</button>
            <label className="btn btn-quiet" style={{ cursor: 'pointer' }}>Load progress<input type="file" accept="application/json,.json" className="sr" onChange={ev => pick(ev.target.files?.[0])} /></label>
          </div>
          {loadMsg && <div className="panel panel-warn" role="alert">{loadMsg}</div>}
        </div>}
        <CloudSettings />
        <CoachSettings />
        <div className="stack" style={{ gap: 8 }}>
          {!confirm
            ? <button type="button" className="btn btn-quiet" onClick={() => setConfirm(true)}>Restart the game</button>
            : <div className="panel panel-warn"><b>Restart the game?</b>This erases every level, incident and launch, on this device and in your account if you are signed in. It cannot be undone.<div className="row" style={{ marginTop: 10 }}><button type="button" className="btn btn-ink" onClick={onReset}>Erase and restart</button><button type="button" className="btn btn-quiet" onClick={() => setConfirm(false)}>Keep my progress</button></div></div>}
        </div>
      </div>
    </dialog>
  );
}

/** Asks before work in progress is dropped. Stay has focus, so Enter or Escape keeps the player where they were. */
function LeaveDialog({ what, onStay, onLeave }: { what: 'level' | 'mock' | 'launch'; onStay: () => void; onLeave: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const stay = useRef<HTMLButtonElement>(null);
  useEffect(() => { ref.current?.showModal(); stay.current?.focus(); }, []);
  return (
    <dialog ref={ref} onClose={onStay} aria-labelledby="leave-title" aria-describedby="leave-text" style={{ maxWidth: 'min(480px, calc(100vw - 32px))' }}>
      <div className="stack" style={{ gap: 12, padding: 24 }}>
        <h2 className="h2" id="leave-title" style={{ fontSize: 20 }}>{what === 'level' ? 'Leave this level?' : what === 'launch' ? 'Leave this build?' : 'Leave the practice check?'}</h2>
        <p id="leave-text" style={{ margin: 0 }}>{what === 'level' ? 'Your steps so far are saved. Next time it opens where you left it.' : what === 'launch' ? 'The parts you picked and have not launched are lost.' : 'Your answers in this check are lost. A new check starts with new questions.'}</p>
        <div className="row">
          <button type="button" className="btn btn-primary" ref={stay} onClick={onStay}>Stay</button>
          <button type="button" className="btn btn-quiet" onClick={onLeave}>Leave</button>
        </div>
      </div>
    </dialog>
  );
}
