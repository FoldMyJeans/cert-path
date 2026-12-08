import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { course } from '../content/course';
import { levelsOf, unitById, unitOfLevel } from '../engine/course';
import * as G from '../engine/game';
import { load, save, wipe } from '../engine/store';
import { onCloudApply } from '../engine/cloud';
import { AccountSettings, useAccount } from './Account';
import { CoachSettings } from './Coach';
import { MotionProvider } from './motion';
import { Logo } from './Cast';
import { Onboard } from './Onboard';
import { PathScreen } from './Path';
import { LevelScreen } from './Level';
import { LaunchScreen } from './Launch';
import { Home } from './Home';
import { OnCallScreen } from './OnCall';
import { ExamDialog } from './Exam';
import { Ending } from './Ending';
import { RecordScreen } from './Record';
import { MockScreen } from './Mock';
import { finishMock, mockOpen } from '../engine/mock';
import * as O from '../engine/oncall';
import { newWords } from '../engine/terms';

const words = newWords(course);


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
  const [s, setS] = useState<G.GameState>(() => G.backfillPar(load(), course));
  const [route, go] = useHash();
  const [settings, setSettings] = useState(false);
  const [examOpen, setExamOpen] = useState(false);
  useEffect(() => save(s), [s]);
  // A cloud copy that is further along (another device) loads straight into the running game.
  useEffect(() => onCloudApply(x => setS(G.backfillPar(x, course))), []);
  const account = useAccount();
  const update = useCallback((f: (s: G.GameState) => G.GameState) => setS(prev => f(prev)), []);
  const now = clock();

  // Pick the level's incident once, when the level opens, so it does not change mid level.
  const levelId = route.startsWith('level/') ? route.slice(6) : null;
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
    return pick ? { variant: pick.variant, due: pick.due, today: pick.today, fresh: pick.fresh, gap: pick.gap, fromLevel: pick.level } : null;
  }
  if (level && incidentRef.current?.key !== level.id) incidentRef.current = { key: level.id, value: makeIncident() };
  if (!level) incidentRef.current = null;

  // The shift is fixed when On call opens, so answering does not shrink the list under the player.
  const shiftRef = useRef<O.Call[] | null>(null);
  if (route === 'oncall' && !shiftRef.current) shiftRef.current = O.onCallQueue(s, course, now);
  if (route !== 'oncall') shiftRef.current = null;
  const plan = O.plan(s, course, now);

  let screen: React.ReactNode;
  if (route === 'start') {
    screen = (
      <Onboard idea={course.units[0].levels[0].idea}
        onFixed={c => update(x => G.finishLevel(G.finishOnboarding(x, clock(), c, 'fanout'), clock(), 'ingest-1', 'fanout', c, 0, 0, 2))}
        onKept={(v, c, conf) => update(x => G.answerIncident(x, clock(), 'fanout', v, c, conf))}
        onSeat={seat => { update(x => G.chooseSeat(x, clock(), seat)); go('path'); }}
        onLeave={() => go('path')} />
    );
  } else if (level && s.onboarded && G.unitOpen(s, course, levelUnit!.id) && levelUnit!.levels.slice(0, levelUnit!.levels.indexOf(level)).every(l => s.levelsDone.includes(l.id))) {
    screen = (
      <LevelScreen key={level.id} unit={levelUnit!} level={level} incident={incidentRef.current?.value ?? null} done={s.levelsDone} words={words.get(level.id)}
        onIncident={(idea, v, c, conf) => update(x => G.answerIncident(x, clock(), idea, v, c, conf))}
        onFinish={r => { update(x => G.finishLevel(x, clock(), level.id, level.idea.id, r.attemptCorrect, r.clueRight, r.clueTotal, r.minutes)); go('path'); }}
        onLeave={() => go('path')} />
    );
  } else if (launchUnit && G.unitOpen(s, course, launchUnit.id)) {
    const unit = launchUnit;
    screen = (
      <LaunchScreen key={unit.id} unit={unit} record={G.rec(s, unit.id)} seat={s.seat} spare={G.slack(s, course).days}
        onLaunch={p => { const r = G.launch(s, unit, clock(), p); setS(r.state); return r.result; }}
        onEnding={unit.id === course.units[course.units.length - 1].id ? () => go('ending') : undefined}
        waiting={unit.id === course.units[course.units.length - 1].id ? G.conditions(s, course).open : []}
        onUnit={id => go(`launch-${id}`)}
        onLeave={() => go('path')} />
    );
  } else if (route === 'record' && s.onboarded) {
    screen = <RecordScreen s={s} course={course} onPath={() => go('path')} onMock={() => go('mock')} />;
  } else if (route === 'mock' && s.onboarded && mockOpen(s)) {
    screen = <MockScreen s={s} course={course} onFinish={r => update(x => finishMock(x, r))} onLeave={() => go('record')} />;
  } else if (route === 'ending' && G.storyEnded(s, course)) {
    screen = <Ending s={s} course={course} onShift={() => go('oncall')} onPath={() => go('path')} />;
  } else if (changeUnit && change && G.rec(s, changeUnit.id).bestPassed === 4) {
    const unit = changeUnit;
    const own = G.rec(s, G.launchKey(unit.id, change));
    screen = (
      <LaunchScreen key={route} unit={unit} change={change} start={own.last ?? G.rec(s, unit.id).best ?? undefined} base={G.rec(s, unit.id).best ?? undefined} record={own} seat={s.seat}
        onLaunch={p => { const r = G.launch(s, unit, clock(), p, change); setS(r.state); return r.result; }}
        onLeave={() => go('path')} />
    );
  } else if (route === 'oncall' && s.onboarded) {
    screen = (
      <OnCallScreen queue={shiftRef.current ?? []} events={s.events} next={O.nextDue(s, now)}
        onAnswer={(c, ok, conf) => update(x => G.answerIncident(x, clock(), c.memory.ideaId, c.variant.id, ok, conf))}
        onFinish={(n, m) => { update(x => G.finishOnCall(x, clock(), n, m)); go('path'); }}
        onLeave={() => go('path')} />
    );
  } else if (route === 'path' && s.onboarded) {
    screen = <PathScreen s={s} course={course} now={now} onOpen={go} oncall={O.onCallQueue(s, course, now).length} nextDue={O.nextDue(s, now)}
      plan={plan} onPlan={() => setExamOpen(true)} onPassed={() => update(x => G.examPassed(x, clock()))} />;
  } else {
    screen = <Home s={s} course={course} plan={plan} now={now} oncall={O.onCallQueue(s, course, now).length} onStart={() => go('start')} onPath={() => go('path')} />;
  }

  const inPlay = route === 'start' || !!level || !!launchUnit || !!change || route === 'oncall' || route === 'mock';
  // The tab names the screen, so a screen reader user and a tab strip both know where they are.
  const where = level ? level.title : change ? `${changeUnit?.title} change order` : launchUnit ? `${launchUnit.title} launch`
    : route === 'oncall' ? 'On call' : route === 'record' ? 'Your record' : route === 'mock' ? 'Practice check' : route === 'ending' ? 'Sign off' : route === 'path' ? 'Your path' : route === 'start' ? 'How data moves' : null;
  useEffect(() => { document.title = where ? `${where} · Tycho` : "Tycho: learn data engineering by running a company's data"; }, [where]);
  return (
    <MotionProvider pref={s.motion}>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to the game</a>
      <header className="top">
        <button type="button" className="brand" onClick={() => go(s.onboarded ? 'path' : '')} aria-label="Tycho, home"><Logo />tycho</button>
        <span className="grow" />
        {!inPlay && <button type="button" className="iconbtn" aria-label="Settings" onClick={() => setSettings(true)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></svg>
        </button>}
      </header>
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>{screen}</main>
      <footer className="foot">An unofficial data intelligence game. Not affiliated with or endorsed by Google. Tycho, the company in the game, is fictional. {account.shown && account.user ? 'Progress is kept in this browser and in your Tycho account.' : 'Progress is kept in this browser.'}</footer>
      {examOpen && <ExamDialog s={s} course={course} now={now} onSave={d => update(x => G.setExam(x, clock(), d))} onClose={() => setExamOpen(false)} />}
      {settings && <Settings s={s} onMotion={m => update(x => G.setMotion(x, m))} onReset={() => { wipe(); const f = G.fresh(); save(f, true); setS(f); go(''); setSettings(false); }} onClose={() => setSettings(false)} />}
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
        <AccountSettings />
        <CoachSettings />
        <div className="stack" style={{ gap: 8 }}>
          <span style={{ fontWeight: 800 }}>Progress</span>
          {!confirm
            ? <button type="button" className="btn btn-quiet" onClick={() => setConfirm(true)}>Start over</button>
            : <div className="panel panel-warn"><b>Start over?</b>This clears every level, incident and launch in this browser, and in your account if you are signed in. It cannot be undone.<div className="row" style={{ marginTop: 10 }}><button type="button" className="btn btn-ink" onClick={onReset}>Clear and start over</button><button type="button" className="btn btn-quiet" onClick={() => setConfirm(false)}>Keep my progress</button></div></div>}
        </div>
      </div>
    </dialog>
  );
}
