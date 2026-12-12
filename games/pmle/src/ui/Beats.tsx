import { CoachWhy } from './Coach';
import { DataMotion } from './DataMotion';
import { hasPlay, picksByOptions, PlayInput } from './play/Play';
import { LookCard, NewTerms } from './Look';
import { newLooks, rawReportFirst, tryLooks } from './firstMeet';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Attempt, Choice, Clue, IncidentVariant, Owner, Sim } from '../engine/types';
import { answerKey, isRight, rightIds } from '../engine/types';
import type { Confidence } from '../engine/recall';
import { orderFor } from '../engine/launch';
import { Gloss } from './Gloss';
import { define, termPattern } from '../content/glossary';
import { Diagram } from './Diagram';
import { Avatar, cast, Check, RoleFirst } from './Cast';
import type { ClueSave, ClueStep } from '../engine/game';
import { allSorted, clueScore, decides, ownerOk, sortOk } from '../engine/clue';
import { useMotion } from './motion';

const clock = (ms: number) => {
  const s = Math.max(1, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function Options({ qkey, options, pick, setPick, committed, correct, shownWrongAnswer, ruledOut = [], two = false, soft = false }: {
  /** pick is one id, or for a pick two case the ids joined by +. correct likewise. */
  qkey: string; options: Choice[]; pick: string | null; setPick: (id: string) => void; committed: boolean; correct: string; shownWrongAnswer: boolean;
  /** Options already run and missed: shown as wrong and not pickable again. */
  ruledOut?: string[];
  /** A pick two case: a tap toggles an option, and at most two stay picked. setPick gets the joined key. */
  two?: boolean;
  /** A first try, where a miss is expected: a pick that missed is marked as tried, never as wrong. */
  soft?: boolean;
  /** Tools met here for the first time, under the option that names them, each as a "what comes out" tap. */
}) {
  const picks = pick ? pick.split('+') : [];
  const rights = correct ? correct.split('+') : [];
  const { announce } = useMotion();
  const toggle = (id: string) => {
    if (!two) return setPick(id);
    // A third pick is refused out loud, never swapped in silently.
    if (!picks.includes(id) && picks.length >= 2) return announce('2 are picked already. Unpick one first.');
    const next = picks.includes(id) ? picks.filter(x => x !== id) : [...picks, id];
    setPick(answerKey(next));
  };
  const ordered = useMemo(() => orderFor(qkey, options), [qkey, options]);
  // Option labels are buttons, so terms in them cannot be tapped in place. List them once below instead.
  const terms = useMemo(() => {
    const seen = new Map<string, string>();
    for (const o of ordered) for (const m of o.label.matchAll(termPattern)) if (define(m[0]) && !seen.has(m[0].toLowerCase())) seen.set(m[0].toLowerCase(), m[0]);
    return [...seen.values()];
  }, [ordered]);
  return (
    <div className="opts" role="group" aria-label={two ? 'Options: pick 2' : 'Options'}>
      {ordered.map((o, i) => {
        let state: string | undefined;
        const out = ruledOut.includes(o.id);
        const on = picks.includes(o.id);
        if (out) state = 'wrong';
        else if (committed) {
          if (on) state = rights.includes(o.id) ? 'right' : 'wrong';
          else if (rights.includes(o.id) && shownWrongAnswer) state = 'right';
          else state = 'dim';
        }
        if (soft && state === 'wrong') state = 'tried';
        return (
          <div key={o.id} className="stack" style={{ gap: 6 }}>
          <button type="button" className="opt" aria-pressed={on} data-state={state} disabled={committed || out}
            onClick={() => toggle(o.id)}>
            <span className="mark" aria-hidden="true" data-two={two || undefined}>
              {state === 'right' ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6" /></svg>
                : (state === 'wrong' || state === 'tried') ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                : on ? <span style={{ width: 8, height: 8, borderRadius: 4, background: '#fff' }} /> : <span className="small" style={{ fontWeight: 800 }}>{String.fromCharCode(65 + i)}</span>}
            </span>
            <span>{o.label}{(() => {
              // On the card itself, in words: which one the player picked, and which one is right.
              const tag = out ? (soft ? 'Your first pick, missed' : 'Your first pick, wrong')
                : state === 'right' ? (on ? 'Your pick, right' : 'Right answer')
                : state === 'wrong' ? 'Your pick, wrong'
                : state === 'tried' ? 'Your pick, missed' : null;
              return tag && <span className="opt-tag" data-tag={out ? 'wrong' : state}>{tag}</span>;
            })()}</span>
          </button>
          </div>
        );
      })}
      {committed && picks.length > 0 && <p className="small" role="status" style={{ margin: '2px 4px 0' }}><b>You picked:</b> {picks.map(id => { const k = ordered.findIndex(o => o.id === id); return k < 0 ? null : `${String.fromCharCode(65 + k)}. ${ordered[k].label}`; }).filter(Boolean).join(' and ')}</p>}
      {!committed && terms.length > 0 && <p className="small" style={{ margin: '2px 4px 0' }}>Terms: <Gloss text={terms.join(', ')} /></p>}
    </div>
  );
}

/** After a run, bring the diagram into view if it scrolled away (on a phone it sits above the options). */
export function useRevealStage(key: string, active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.6) el.scrollIntoView({ block: 'start' });
  }, [key]);
  return ref;
}

export function useKeys(map: Record<string, () => void>, on: boolean) {
  const ref = useRef(map);
  ref.current = map;
  useEffect(() => {
    if (!on) return;
    const f = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || (e.target instanceof HTMLElement && e.target.isContentEditable) || e.metaKey || e.ctrlKey || e.altKey) return;
      // A focused button or link handles its own Enter and Space.
      // Except Enter on the option already picked: that runs it, so a keyboard player never tabs to Run.
      const onPicked = e.key === 'Enter' && e.target instanceof HTMLElement && !!e.target.closest('.opt[aria-pressed="true"]');
      if (!onPicked && (e.key === 'Enter' || e.key === ' ') && e.target instanceof HTMLElement && e.target.closest('button, a, [role="button"]')) return;
      const fn = ref.current[e.key.toLowerCase()];
      if (fn) {
        e.preventDefault(); fn();
        // A letter picked while focus sat on another option: focus follows the pick, so Enter runs what was picked.
        if (/^[a-z]$/.test(e.key.toLowerCase()) && e.target instanceof HTMLElement && e.target.closest('.opt')) {
          // The option with that letter, in the same list; a disabled one (an earlier miss) passes focus to the pick that is live.
          const list = [...(e.target.closest('.opts') ?? document).querySelectorAll<HTMLButtonElement>('.opt')];
          const own = list[e.key.toLowerCase().charCodeAt(0) - 97];
          setTimeout(() => (own && !own.disabled ? own : document.querySelector<HTMLElement>('.opt[aria-pressed="true"]:not([disabled])'))?.focus(), 0);
        }
      }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [on]);
}

export function Speech({ who, text, label, first, narrate, incident }: { who: Owner | 'ops'; text: string; label?: string; /** Something went wrong: an ops line is then an incident report, otherwise a run log. */ incident?: boolean; /** The first unit: the role leads, the name follows in brackets. */ first?: boolean; /** A telling about what this person raised, in the third person: a plain card, not a speech bubble. */ narrate?: boolean }) {
  const c = cast[who];
  return (
    <div className="speaker">
      <Avatar who={who} size={52} />
      <div>
        <div className="who">{label ?? <>{narrate && who !== 'ops' ? 'Raised by ' : ''}{who === 'ops' ? (incident ? 'Incident report' : 'Run log') : first && who !== 'job' ? RoleFirst(who) : `${c.name}, ${c.role}`}</>}</div>
        <p className={narrate ? 'narration' : 'bubble'} data-long={text.split(/\s+/).length > 40 || undefined}><Gloss text={text} /></p>
      </div>
    </div>
  );
}

/** "Give me a nudge": one hint toward the key ingredient, shown in place, once. It has no effect on scoring. */
export function Nudge({ text, hidden }: { text?: string; hidden?: boolean }) {
  const [open, setOpen] = useState(false);
  if (!text || hidden) return null;
  return open
    ? <p className="small" role="status" style={{ margin: 0 }}><b>Nudge: </b><Gloss text={text} /></p>
    : <button type="button" className="linkbtn" style={{ alignSelf: 'flex-start' }} onClick={() => setOpen(true)}>Give me a nudge</button>;
}

// ---------- Incident: recall, auto graded, with a sure / not sure tap before the reveal ----------

export function IncidentBeat({ v, why, after, saved, onCommit, onDone }: {
  v: IncidentVariant; why: string; /** Shown in place of why once answered, e.g. which level the idea came from. */ after?: string;
  /** A pick already committed, from the save: it opens answered and locked. */ saved?: { pick: string; conf: Confidence } | null;
  /** Called once the pick is committed, so it can be saved before Continue. */ onCommit?: (pick: string, conf: Confidence) => void;
  onDone: (correct: boolean, conf: Confidence) => void;
}) {
  const { announce } = useMotion();
  const [pick, setPick] = useState<string | null>(saved?.pick ?? null);
  const [conf, setConf] = useState<Confidence | null>(saved?.conf ?? null);
  const t0 = useRef(Date.now());
  const [took, setTook] = useState(0);
  const committed = conf !== null;
  // A pick two case holds both picks as one key, "a+b".
  const two = !!v.also;
  const ids = pick ? pick.split('+') : [];
  const ready = two ? ids.length === 2 : ids.length === 1;
  const correct = ready && isRight(v, ids);
  const pickedOpts = ids.map(id => v.options.find(o => o.id === id)!).filter(Boolean);
  // The one to show first: a wrong pick if there is one, since that is what went wrong.
  const chosen = pickedOpts.find(o => !rightIds(v).includes(o.id)) ?? pickedOpts[0];
  const right = v.options.find(o => o.id === v.correct)!;
  const rightAll = rightIds(v).map(id => v.options.find(o => o.id === id)!);
  const fixLabel = rightAll.map(o => o.label).join(' and ');
  const said = pickedOpts.map(o => o.consequence).join(' ');
  // After the answer the diagram shows the start, the pick or the fix, so the numbers the case gave stay in reach.
  const [view, setView] = useState<'pick' | 'fix' | 'before'>('pick');

  const commit = (c: Confidence) => {
    if (!ready || committed) return;
    setConf(c);
    onCommit?.(pick!, c);
    setTook(Date.now() - t0.current);
    announce(isRight(v, ids) ? `Resolved. ${said}` : `Not this one. ${said} The fix is: ${fixLabel}.`);
  };
  const ordered = orderFor(v.id, v.options);
  // A letter key picks silently, so say it, and hand focus to Sure once the pick is complete: it saves eight Tabs.
  const sureRef = useRef<HTMLButtonElement>(null);
  const [nudge, setNudge] = useState(0);
  useEffect(() => { if (nudge) sureRef.current?.focus(); }, [nudge]);
  const keyPick = (id: string) => {
    const letter = String.fromCharCode(65 + ordered.findIndex(o => o.id === id));
    if (!two) { setPick(id); announce(`${letter} picked. Sure or not sure?`); setNudge(n => n + 1); return; }
    const had = ids.includes(id);
    if (!had && ids.length >= 2) { announce(`2 are picked already. Press a picked letter to unpick it first.`); return; }
    const next = had ? ids.filter(x => x !== id) : [...ids, id];
    setPick(answerKey(next));
    announce(`${letter} ${had ? 'dropped' : 'picked'}. ${next.length} of 2 picked.`);
    if (next.length === 2) setNudge(n => n + 1);
  };
  useKeys({
    ...Object.fromEntries(ordered.map((o, i) => [String.fromCharCode(97 + i), () => !committed && keyPick(o.id)])),
    s: () => !committed && commit('sure'),
    n: () => !committed && commit('unsure'),
  }, true);

  const sim: Sim = !committed || view === 'before' ? v.before : view === 'fix' ? right.sim : chosen!.sim;
  const stage = useRevealStage(`${committed}-${view}`, committed);
  return (
    <div className="play">
      <div className="stage" ref={stage}>
        {committed && <SimTabs at={view} set={setView} tabs={correct ? [['before', 'Before'], ['pick', 'After your fix']] : [['before', 'Before'], ['pick', 'Your pick'], ['fix', 'The fix']]} />}
        <Diagram sim={sim} frames={[v.before, ...v.options.map(o => o.sim)]} label={`Tycho on Google Cloud. ${sim.log ?? ''}`} version={`${committed}-${view}`} />
      </div>
      <div className="card stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="chip" style={{ background: 'var(--red-surface)', borderColor: '#F5C7C2', color: 'var(--red-text)' }}>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--red)' }} /> Incident
          </span>
          <span className="small">{committed && after ? after : why}</span>
        </div>
        {/* Plain words first, then the exam words: units 1 and 2 lead with the plain telling, later units with the raw report. */}
        <Report v={v} rawFirst={rawReportFirst(v.id)} missed={committed && !correct} />
        <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)' }}><Gloss text={v.ask} /></p>
        <Nudge key={v.id} text={v.nudge} hidden={committed} />
        {two && !committed && <span className="chip" role="status" style={{ alignSelf: 'flex-start' }}>Pick 2. {ids.length} of 2 picked{ids.length === 2 ? '. Unpick one to change' : ''}</span>}
        <Options qkey={v.id} options={v.options} pick={pick} setPick={setPick} committed={committed} correct={answerKey(rightIds(v))} shownWrongAnswer={committed && !correct} two={two} />
        {!committed && (
          <div className="stack" style={{ gap: 8 }}>
            <span className="small">How sure are you? You answer first, then see it.</span>
            <div className="row">
              <button type="button" className="btn btn-primary" ref={sureRef} disabled={!ready} onClick={() => commit('sure')}>Sure</button>
              <button type="button" className="btn btn-quiet" disabled={!ready} onClick={() => commit('unsure')}>Not sure</button>
            </div>
          </div>
        )}
        {committed && (
          <div className="stack">
            {correct ? (
              <div className="panel panel-good"><b>Resolved in {clock(took)}</b><Gloss text={`${said} ${v.why}`} /></div>
            ) : (
              <div className="panel panel-warn">
                <b>{two ? (conf === 'sure' ? 'Sure, and not both right. Worth a second look.' : 'Not both right') : conf === 'sure' ? 'Sure, and not this one. Worth a second look.' : 'Not this one'}</b>
                {two ? pickedOpts.map(o => <span key={o.id} style={{ display: 'block' }}><strong>{o.label}:</strong> <Gloss text={o.consequence} /></span>) : <Gloss text={chosen!.consequence} />}
                <span style={{ display: 'block', marginTop: 8 }}><strong>The fix:</strong> {fixLabel}. <Gloss text={v.why} /></span>
              </div>
            )}
            {two
              ? <WhyNotTwo options={v.options} seen={[...ids, ...rightIds(v)]} open={!correct} />
              : <WhyNot options={v.options} picked={pick!} correct={v.correct} open={!correct} />}
            {!correct && <CoachWhy facts={[v.report, `${chosen!.label}: ${chosen!.consequence}`, ...rightAll.map(o => `${o.label}: ${o.consequence}`), v.why]} situation={`${v.report} ${v.ask}`} picked={pickedOpts.map(o => o.label).join(' and ')} right={fixLabel} />}
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(correct, conf!)}>Continue</button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * The incident report and its plain telling. One leads and the other sits behind a tap. From unit 3 on the raw report,
 * the exam's own wording, leads; a miss opens the plain telling by itself.
 */
function Report({ v, rawFirst, missed }: { v: IncidentVariant; rawFirst: boolean; missed: boolean }) {
  const [flip, setFlip] = useState(false);
  // Terms this case is the first to need, named with their everyday comparison before the report.
  const box = v.teach?.length ? <NewTerms looks={v.teach} /> : null;
  if (!v.plain) return <div className="stack" style={{ gap: 6 }}>{box}<Speech who={v.from} text={v.report} incident /></div>;
  const other = rawFirst ? flip || missed : flip;
  return (
    <div className="stack" style={{ gap: 6 }}>
      {box}
      {rawFirst ? <Speech who={v.from} text={v.report} incident /> : <Speech who={v.from} text={v.plain} narrate incident />}
      {other
        ? (rawFirst ? <p className="narration" style={{ margin: 0 }}><Gloss text={v.plain} /></p> : <p className="small" style={{ margin: 0 }}><b>The original report: </b><Gloss text={v.report} /></p>)
        : <button type="button" className="linkbtn" style={{ alignSelf: 'flex-start' }} onClick={() => setFlip(true)}>{rawFirst ? 'Say it plainly' : 'See the original report'}</button>}
    </div>
  );
}

/** Above the diagram after an answer: which picture it shows. */
function SimTabs<K extends string>({ tabs, at, set }: { tabs: [K, string][]; at: K; set: (k: K) => void }) {
  return (
    <div className="simtabs" role="group" aria-label="What the diagram shows">
      {tabs.map(([k, label]) => <button key={k} type="button" aria-pressed={at === k} onClick={() => set(k)}>{label}</button>)}
    </div>
  );
}

/** After an answer: what each option nobody picked would have done. Open by itself after a miss, closed after a hit. */
function WhyNot({ options, picked, correct, also, open }: { options: Choice[]; picked: string; correct: string; also?: string | null; open?: boolean }) {
  // Options the player already ran (the first pick, a second pick) are not explained twice.
  const rest = options.filter(o => o.id !== picked && o.id !== correct && o.id !== also);
  if (!rest.length) return null;
  return (
    <details className="whynot" open={open}>
      <summary>Why not the {rest.length === 1 ? 'other one' : `other ${rest.length}`}?</summary>
      {rest.map(o => <p key={o.id}><strong>{o.label}.</strong> <Gloss text={o.consequence} /></p>)}
    </details>
  );
}

/** The same, for a pick two case: every option neither picked nor right. */
function WhyNotTwo({ options, seen, open }: { options: Choice[]; seen: string[]; open?: boolean }) {
  const rest = options.filter(o => !seen.includes(o.id));
  if (!rest.length) return null;
  return (
    <details className="whynot" open={open}>
      <summary>Why not the {rest.length === 1 ? 'other one' : `other ${rest.length}`}?</summary>
      {rest.map(o => <p key={o.id}><strong>{o.label}.</strong> <Gloss text={o.consequence} /></p>)}
    </details>
  );
}

// ---------- Try it, then see it ----------

/**
 * The first try. A miss is expected and shows what that pick does, under a neutral heading, then offers one change.
 * Only the first pick counts. `first` resumes a pick already run (from the save); `onRun` reports the first run.
 */
export function AttemptBeat({ a, qkey, onDone, runLabel = 'Run it', title, first, onRun }: { a: Attempt; qkey: string; onDone: (correct: boolean) => void; runLabel?: string; title?: string; first?: string; onRun?: (id: string, correct: boolean) => void }) {
  const { announce } = useMotion();
  const [pick, setPick] = useState<string | null>(first ?? null);
  const [ran, setRan] = useState(!!first);
  const [showRight, setShowRight] = useState(false);
  // A warm up (sort, order, spot) comes first on its own; the ask and the options follow once the player moves on.
  const warmUp = hasPlay(a.play) && picksByOptions(a.play);
  const [warmed, setWarmed] = useState(!!first);
  const asking = !warmUp || warmed || ran;
  // After a miss the player may change the pick once, among the rest. Only the first run counts.
  const [retry, setRetry] = useState(false);
  // Once the options re-enable for a second pick, focus the first one: the Change my pick button is gone by then.
  useEffect(() => {
    if (retry) document.querySelector<HTMLButtonElement>('.opts .opt:not([disabled])')?.focus();
  }, [retry]);
  const [pick2, setPick2] = useState<string | null>(null);
  const [ran2, setRan2] = useState(false);
  const chosen = a.options.find(o => o.id === pick);
  const chosen2 = a.options.find(o => o.id === pick2);
  const right = a.options.find(o => o.id === a.correct)!;
  const runner = a.options.find(o => o.id === a.runnerUp)!;
  const correct = pick === a.correct;
  const correct2 = pick2 === a.correct;
  const run = () => {
    if (!pick) return;
    setRan(true);
    onRun?.(pick, pick === a.correct);
    announce(pick === a.correct ? `It works. ${chosen!.consequence}` : `Here is what happens. ${chosen!.consequence}`);
  };
  const run2 = () => {
    if (!pick2) return;
    setRan2(true);
    if (pick2 !== a.correct) setShowRight(true);
    announce(pick2 === a.correct ? `That one works. ${chosen2!.consequence}` : `Here is what that does. ${chosen2!.consequence} The best pick is ${right.label}.`);
  };
  const ordered = orderFor(qkey, a.options);
  const picking = !ran || (retry && !ran2);
  useKeys({
    ...Object.fromEntries(ordered.map((o, i) => [String.fromCharCode(97 + i), () => { if (!ran) { setPick(o.id); announce(`${String.fromCharCode(65 + i)} picked`); } else if (retry && !ran2 && o.id !== pick) { setPick2(o.id); announce(`${String.fromCharCode(65 + i)} picked`); } }])),
    enter: () => { if (!ran && pick) run(); else if (retry && !ran2 && pick2) run2(); },
  }, picking && asking && !(hasPlay(a.play) && !ran && !picksByOptions(a.play)));
  // After a run the diagram can go back to the start, so the player can compare against the numbers they were given.
  const [atStart, setAtStart] = useState(false);
  useEffect(() => setAtStart(false), [ran2, showRight]);
  const now = !ran ? a.before : ran2 ? (correct2 ? chosen2!.sim : right.sim) : showRight ? right.sim : chosen!.sim;
  const sim = ran && atStart ? a.before : now;
  const shownOpt = !ran ? null : ran2 ? (correct2 ? chosen2 : right) : showRight ? right : chosen;
  const nowLabel = ran2 ? (correct2 ? 'Your second pick' : 'The best pick') : showRight ? 'The best pick' : correct ? 'After your pick' : 'Your pick';
  const stage = useRevealStage(`${ran}-${ran2}-${showRight}-${atStart}`, ran);
  // Terms this level is the first to show: named before the pick, pictured (what goes in, what comes out) after it.
  const fresh = useMemo(() => newLooks(qkey), [qkey]);
  const coachWhy = chosen && <CoachWhy facts={[a.setup, `${chosen.label}: ${chosen.consequence}`, `${right.label}: ${right.consequence}`, a.why]} situation={`${a.setup} ${a.ask}`} picked={chosen.label} right={right.label} />;
  return (
    <div className="play">
      <div className="stage" ref={stage}>
        {ran && <SimTabs at={atStart ? 'before' : 'now'} set={k => setAtStart(k === 'before')} tabs={[['before', 'Before'], ['now', nowLabel]]} />}
        {ran && !atStart && a.story && shownOpt?.motion && <DataMotion key={shownOpt.id} story={a.story} motion={shownOpt.motion} />}
        <Diagram sim={sim} frames={[a.before, ...a.options.map(o => o.sim)]} label={`Tycho on Google Cloud. ${sim.log ?? ''}`} version={`${ran}-${ran2}-${showRight}-${atStart}`} />
      </div>
      <div className="card stack">
        {title && <span className="kicker">{title}</span>}
        {!ran && tryLooks(qkey).length > 0 && <NewTerms looks={tryLooks(qkey)} />}
        <p className="lead"><Gloss text={a.setup} /></p>
        {asking && <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)' }}><Gloss text={a.ask} /></p>}
        {asking && <Nudge key={qkey} text={a.nudge} hidden={ran} />}
        {retry
          ? <Options qkey={qkey} options={a.options} pick={pick2} setPick={setPick2} committed={ran2} correct={a.correct} shownWrongAnswer={ran2 && !correct2} ruledOut={[pick!]} soft />
          : hasPlay(a.play) && !ran
            ? <>
                <PlayInput play={a.play} options={a.options} pick={pick} setPick={setPick} qkey={qkey} correct={a.correct} />
                {picksByOptions(a.play) && (warmed
                  ? <Options qkey={qkey} options={a.options} pick={pick} setPick={setPick} committed={false} correct={a.correct} shownWrongAnswer={false} soft />
                  : <button type="button" className="btn btn-primary btn-wide" onClick={() => setWarmed(true)}>Next: make your pick</button>)}
              </>
            : <Options qkey={qkey} options={a.options} pick={pick} setPick={setPick} committed={ran} correct={a.correct} shownWrongAnswer={ran && !correct && showRight} soft />}
        {!ran && asking && (
          <>
            <span className="small">A guess is fine.</span>
            <button type="button" className="btn btn-primary btn-wide" disabled={!pick} onClick={run}>{runLabel}</button>
          </>
        )}
        {ran && correct && (
          <>
            <div className="panel panel-good"><b>It works</b><Gloss text={chosen!.consequence} /><span style={{ display: 'block', marginTop: 8 }}><strong>Why not “{runner.label}”:</strong> <Gloss text={a.why} /></span></div>
            <WhyNot options={a.options} picked={pick!} correct={a.correct} />
            {fresh.length > 0 && <LookCard looks={fresh} open />}
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(true)}>Continue</button>
          </>
        )}
        {ran && !correct && (
          <>
            <div className="panel panel-info" role="status"><b>Here is what happens</b><Gloss text={chosen!.consequence} /></div>
            {retry && !ran2 ? (
              <>
                <span className="small">Pick again from the other 2.</span>
                <button type="button" className="btn btn-primary btn-wide" disabled={!pick2} onClick={run2}>Run it again</button>
              </>
            ) : retry && ran2 && correct2 ? (
              <>
                <div className="panel panel-good"><b>That one works</b><Gloss text={chosen2!.consequence} /><span style={{ display: 'block', marginTop: 8 }}><Gloss text={a.why} /></span></div>
                <WhyNot options={a.options} picked={pick!} correct={a.correct} open />
                {coachWhy}
                {fresh.length > 0 && <LookCard looks={fresh} open />}
                <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(false)}>Continue</button>
              </>
            ) : !showRight ? (
              <div className="row">
                <button type="button" className="btn btn-primary" autoFocus onClick={() => { setRetry(true); announce('Pick again from the other 2.'); }}>Change my pick</button>
                <button type="button" className="btn btn-quiet" onClick={() => { setShowRight(true); announce(`${right.label}. ${right.consequence}`); }}>Show me the best pick</button>
              </div>
            ) : (
              <>
                {ran2 && <div className="panel panel-info"><b>Here is what that does</b><Gloss text={chosen2!.consequence} /></div>}
                <div className="panel panel-good"><b>The best pick: {right.label}</b><Gloss text={right.consequence} /><span style={{ display: 'block', marginTop: 8 }}><Gloss text={a.why} /></span></div>
                <WhyNot options={a.options} picked={pick!} correct={a.correct} also={ran2 ? pick2 : null} open />
                {coachWhy}
                {fresh.length > 0 && <LookCard looks={fresh} open />}
                <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(false)}>Continue</button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ---------- Find the clue ----------

const owners: Owner[] = ['job', 'quality', 'speed', 'cost', 'risk'];
/** The "whose concern" step after the sort. Off: the exam never asks whose concern a phrase is. The step stays for a launch that turns it on. */
export const OWNER_STEP = false;
const ownerName = (o: Owner) => (o === 'job' ? 'the ticket' : cast[o].name);

/**
 * Find the clue, as a sorting grid. Every phrase gets a place: it points to the answer, or it is just background.
 * Check opens once every row is sorted. From the second unit, a second step asks whose concern each deciding phrase is.
 * Nothing is taken away for a wrong sort; the result says why, one short line a phrase.
 */
/** One nudge on how to sort, varied by case so it does not read the same every time. */
const CLUE_HINTS = [
  'Picture each detail being different. If the answer to the decision would change with it, it decides it.',
  'Ask of each phrase: if this were not true, would we pick something else?',
  'Swap the number or fact in your head. Does a different option win now?',
  'A detail can be true and still not matter here. Keep only what moves the decision.',
  'Imagine the opposite of each phrase. If the answer flips, it decides it.',
  'Some details only set the scene. Others rule options in or out. Which is which?',
];
function clueHint(key: string): string {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return CLUE_HINTS[h % CLUE_HINTS.length];
}

export function ClueBeat({ clue, askOwners, saved, onSave, onDone, practice, practicing, practiceIntro = [] }: { clue: Clue; /** One line per business the practice case is the first to name. */ practiceIntro?: string[]; askOwners: boolean; saved?: ClueSave; onSave?: (c: ClueSave) => void; /** A fresh case of the same pattern, offered after the check. */ practice?: Clue; /** This is the practice case itself: no score, a different last button. */ practicing?: boolean; onDone: (right: number, total: number) => void }) {
  const { announce } = useMotion();
  // Every phrase starts as background, so the player taps only the ones that change the choice.
  const [sorts, setSorts] = useState<ClueSave['sorts']>(() => ({ ...Object.fromEntries(clue.phrases.map(p => [p.id, 'detail' as const])), ...saved?.sorts }));
  const [own, setOwn] = useState<ClueSave['owners']>(saved?.owners ?? {});
  const [step, setStep] = useState<ClueStep>(saved?.step ?? 'sort');
  const save = useRef(onSave);
  save.current = onSave;
  useEffect(() => { save.current?.({ sorts, owners: own, step }); }, [sorts, own, step]);
  // Phrases in the order they appear in the request, whatever order the content lists them in.
  const at = (id: string) => { const i = clue.scenario.indexOf(`[[${id}]]`); return i < 0 ? Infinity : i; };
  const inOrder = [...clue.phrases].sort((a, b) => at(a.id) - at(b.id));
  const deciders = inOrder.filter(decides);
  const withOwners = OWNER_STEP && askOwners && deciders.length > 0;
  const marked = clue.phrases.filter(p => sorts[p.id] === 'decides').length;
  const owned = deciders.filter(p => own[p.id]).length;
  const sc = clueScore(clue, { sorts, owners: own }, withOwners);
  const head = useRef<HTMLDivElement>(null);
  useEffect(() => { if (step !== 'sort') head.current?.focus(); }, [step]);
  // The practice case opens below the clue, full width; each new try starts it fresh.
  const [drill, setDrill] = useState(false);
  const [drilled, setDrilled] = useState<[number, number] | null>(null);
  const [round, setRound] = useState(0);
  const drillRef = useRef<HTMLElement>(null);
  useEffect(() => { if (drill) drillRef.current?.scrollIntoView({ block: 'start' }); }, [drill]);

  const checkSorts = () => {
    setStep(withOwners ? 'sorted' : 'done');
    announce(`${sc.sortRight} of ${clue.phrases.length} phrases sorted the same way as the team.`);
  };
  const checkOwners = () => {
    setStep('done');
    announce(`${sc.ownerRight} of ${deciders.length} given the right owner. ${clue.verdict}`);
  };

  // The decision in plain words, from the clue's question: "What are we deciding? Which columns…" → "Which columns…".
  const decision = clue.question?.replace(/^What are we deciding\?\s*/i, '').trim() || 'What we build.';
  const parts = clue.scenario.split(/(\[\[\w+\]\])/g);
  const markOf = (id: string) => {
    if (step === 'sort') return undefined;
    const p = clue.phrases.find(x => x.id === id)!;
    return decides(p) ? 'right' : undefined;
  };
  const sortLine = (p: (typeof clue.phrases)[number]) => {
    const same = sortOk(p, sorts[p.id]);
    return (
      <li key={p.id} className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
        <span style={{ marginTop: 2 }}>{same ? <Check ok={true} /> : <Check ok={false} />}</span>
        <span style={{ fontSize: 15, lineHeight: '22px' }}>
          <strong>“{p.text}”</strong> <b>{p.either ? 'Could go either way.' : decides(p) ? 'Decides it.' : 'Background: it does not decide this.'}</b> <Gloss text={p.why} />
          {!same && <span className="small" style={{ display: 'block' }}>You said {sorts[p.id] === 'decides' ? 'it decides it' : 'background'}.</span>}
        </span>
      </li>
    );
  };
  const ownerLine = (p: (typeof clue.phrases)[number]) => {
    const ok = ownerOk(p, own[p.id]);
    return (
      <li key={p.id} className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
        <span style={{ marginTop: 2 }}>{ok ? <Check ok={true} /> : <Check ok={false} />}</span>
        <span style={{ fontSize: 15, lineHeight: '22px' }}>
          <strong>“{p.text}”</strong> is a concern for {ownerName(p.owner!)}: {cast[p.owner!].concern}.{p.alt ? ` ${ownerName(p.alt).replace(/^the/, 'The')} counts too.` : ''}
          {!ok && own[p.id] && <span className="small" style={{ display: 'block' }}>You gave it to {ownerName(own[p.id])}.</span>}
        </span>
      </li>
    );
  };

  return (
    <>
    <div className="play">
      <div className="stage stack">
        <div className="card stack">
          <span className="kicker">The request</span>
          <p className="scenario">
            {parts.map((t, i) => {
              const m = /^\[\[(\w+)\]\]$/.exec(t);
              if (!m) return <span key={i}>{t}</span>;
              const p = clue.phrases.find(x => x.id === m[1])!;
              return <span key={i} className="phrase" data-static="" data-state={markOf(p.id)}>{p.text}</span>;
            })}
          </p>
        </div>
      </div>
      <div className="card stack">
        {step === 'sort' && (
          <>
            <div style={{ margin: 0, padding: '12px 14px', borderRadius: 14, border: '1.5px solid var(--ink)' }}>
              <span className="kicker" style={{ color: 'var(--ink)' }}>The decision</span>
              <p className="lead" style={{ color: 'var(--ink)', fontWeight: 800, margin: '4px 0 0' }}><Gloss text={decision} /></p>
            </div>
            <p className="lead" style={{ color: 'var(--ink)', margin: 0 }}>Which phrases in the request decide this? Tap them. The rest is background.</p>
            <p className="small" style={{ margin: 0 }}>{clueHint(clue.scenario)}</p>
            
            <div className="sortgrid" role="group" aria-label="Phrases that decide it">
              {inOrder.map(p => {
                const yes = sorts[p.id] === 'decides';
                return (
                  <button key={p.id} type="button" aria-pressed={yes} onClick={() => setSorts(x => ({ ...x, [p.id]: yes ? 'detail' : 'decides' }))}
                    style={{ display: 'flex', gap: 10, alignItems: 'flex-start', textAlign: 'left', width: '100%', minHeight: 48, padding: '10px 12px', borderRadius: 14, border: `1.5px solid ${yes ? 'var(--ink)' : 'var(--line)'}`, background: yes ? '#F3F5F8' : 'var(--card)', color: 'var(--ink)', font: 'inherit', fontSize: 15, lineHeight: '22px', fontWeight: 650, cursor: 'pointer' }}>
                    <span aria-hidden style={{ flex: 'none', width: 20, height: 20, marginTop: 1, borderRadius: 5, border: `2px solid ${yes ? 'var(--ink)' : 'var(--line-strong)'}`, background: yes ? 'var(--ink)' : 'transparent', color: '#fff', fontSize: 13, lineHeight: '16px', textAlign: 'center', fontWeight: 800 }}>{yes ? '✓' : ''}</span>
                    <span>“{p.text}”<span className="small" style={{ display: 'block' }}>{yes ? 'Decides it' : 'Background'}</span></span>
                  </button>
                );
              })}
            </div>
            <span className="small" role="status" style={{ fontWeight: 650 }}>{marked} of {clue.phrases.length} marked as deciding it</span>
            <button type="button" className="btn btn-primary btn-wide" disabled={!allSorted(clue, sorts)} onClick={checkSorts}>Check</button>
          </>
        )}
        {step !== 'sort' && (
          <>
            <p className="small" style={{ margin: 0 }}><b>The decision:</b> {decision}</p>
            <div ref={head} tabIndex={-1} className={`panel ${sc.sortRight === clue.phrases.length ? 'panel-good' : 'panel-info'}`}>
              <b>{sc.sortRight} of {clue.phrases.length} sorted the same way as the team</b>
              {step === 'done' && !withOwners && clue.verdict}
            </div>
            <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 10 }}>{inOrder.map(sortLine)}</ul>
          </>
        )}
        {step === 'sorted' && (
          <>
            <p className="lead" style={{ color: 'var(--ink)', fontWeight: 800, marginTop: 8 }}>Each phrase that decides it matters to someone. Whose?</p>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => setStep('owners')}>Next: whose concern</button>
          </>
        )}
        {step === 'owners' && (
          <>
            <p className="lead" style={{ color: 'var(--ink)', fontWeight: 800, marginTop: 8 }}>Each phrase that decides it matters to someone. Pick whose.</p>
            {deciders.map(p => (
              <div key={p.id} className="stack" style={{ gap: 8, paddingTop: 4 }}>
                <span style={{ fontWeight: 800 }}>“{p.text}” is a concern for</span>
                <div className="owners" role="radiogroup" aria-label={`Whose concern is ${p.text}`}>
                  {owners.map(o => (
                    <button key={o} type="button" role="radio" className="owner" aria-checked={own[p.id] === o} onClick={() => setOwn(s => ({ ...s, [p.id]: o }))}>
                      <Avatar who={o} size={24} /><span className="owner-text"><b>{cast[o].name}</b><span>{o === 'job' ? cast[o].concern : `${cast[o].role}: ${cast[o].concern}`}</span></span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <span className="small" role="status" style={{ fontWeight: 650 }}>{owned} of {deciders.length} given an owner</span>
            <button type="button" className="btn btn-primary btn-wide" disabled={owned < deciders.length} onClick={checkOwners}>Check</button>
          </>
        )}
        {step === 'done' && withOwners && (
          <>
            <div className={`panel ${sc.ownerRight === deciders.length ? 'panel-good' : 'panel-info'}`} style={{ marginTop: 8 }}>
              <b>{sc.ownerRight} of {deciders.length} given the same owner as the team</b>
              {clue.verdict}
            </div>
            <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 10 }}>{deciders.map(ownerLine)}</ul>
          </>
        )}
        {step === 'done' && practice && !practicing && !drill && (
          <div className="stack" style={{ gap: 4 }}>
            <button type="button" className="btn btn-quiet" style={{ alignSelf: 'flex-start' }} onClick={() => setDrill(true)}>{drilled ? 'Try the similar one again' : 'Try a similar one'}</button>
            <span className="small">{drilled ? `Practice: ${drilled[0]} of ${drilled[1]} right. It does not count toward your score.` : 'A new case with different phrases, the same kind of decision. It does not count toward your score.'}</span>
          </div>
        )}
        {step === 'done' && <button type="button" className={practicing ? 'btn btn-quiet btn-wide' : 'btn btn-primary btn-wide'} autoFocus={!practicing} onClick={() => onDone(sc.right, sc.total)}>{practicing ? 'Close the practice case' : 'Continue'}</button>}
      </div>
    </div>
    {drill && practice && (
      <section ref={drillRef} className="practice stack" aria-label="Practice case">
        <span className="kicker">Practice case, not scored</span>
        {practiceIntro.map(t => <p key={t} className="small" style={{ margin: 0 }}><b>New team: </b>{t}</p>)}
        <ClueBeat key={round} clue={practice} askOwners={askOwners} practicing onDone={(r, t) => { setDrilled([r, t]); setDrill(false); setRound(n => n + 1); }} />
      </section>
    )}
    </>
  );
}



const NO_SIM: Sim = { nodes: [], edges: [] };

/**
 * Find the clue as one pick, one decision per screen: "Which ONE detail ...?" over the request, then up to 2
 * what-if flips, each on its own screen. Only phrases that do not decide sit beside the one that does, so one
 * option is defensible. A miss shows why the pick does not decide it and why the right one does.
 */
export function OneClueBeat({ clue, onDone }: { clue: Clue; onDone: (right: number, total: number) => void }) {
  const one = clue.one!;
  const flips = one.flips ?? [];
  const total = 1 + flips.length;
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [committed, setCommitted] = useState(false);
  const [right, setRight] = useState(0);
  const head = useRef<HTMLDivElement>(null);
  useEffect(() => { if (committed) head.current?.focus(); }, [committed]);
  const ph = (id: string) => clue.phrases.find(p => p.id === id)!;
  const flip = at > 0 ? flips[at - 1] : null;
  const options: Choice[] = flip
    ? flip.options.map((t, i) => ({ id: String(i), label: t, consequence: '', sim: NO_SIM }))
    : one.offer.map(id => ({ id, label: `“${ph(id).text}”`, consequence: '', sim: NO_SIM }));
  const correct = flip ? String(flip.right) : one.pick;
  const ok = pick === correct;
  const check = () => { setCommitted(true); if (ok) setRight(r => r + 1); };
  const nextStep = () => {
    if (at < flips.length) { setAt(at + 1); setPick(null); setCommitted(false); window.scrollTo({ top: 0 }); }
    else onDone(right, total);
  };
  const parts = clue.scenario.split(/(\[\[\w+\]\])/g);
  return (
    <div className="play">
      <div className="stage stack">
        <div className="card stack">
          <span className="kicker">The request</span>
          <p className="scenario">
            {parts.map((t, i) => {
              const m = /^\[\[(\w+)\]\]$/.exec(t);
              if (!m) return <span key={i}>{t}</span>;
              const p = ph(m[1]);
              if (!one.offer.includes(p.id)) return <span key={i}>{p.text}</span>;
              return <span key={i} className="phrase" data-static="" data-state={committed && !flip && p.id === one.pick ? 'right' : undefined}>{p.text}</span>;
            })}
          </p>
        </div>
      </div>
      <div className="card stack">
        {total > 1 && <span className="small" style={{ fontWeight: 700 }}>{flip ? `Step ${at + 1} of ${total}: one detail changes` : `Step 1 of ${total}`}</span>}
        <p className="lead" style={{ color: 'var(--ink)', fontWeight: 800, margin: 0 }}><Gloss text={flip ? flip.ask : one.ask} /></p>
        <Options qkey={`one-${clue.verdict}-${at}`} options={options} pick={pick} setPick={setPick} committed={committed} correct={correct} shownWrongAnswer={committed} />
        {!committed && <button type="button" className="btn btn-primary btn-wide" disabled={!pick} onClick={check}>Check</button>}
        {committed && (
          <div ref={head} tabIndex={-1} className={`panel ${ok ? 'panel-good' : 'panel-info'}`}>
            <b>{ok ? 'Right.' : 'Not this one.'}</b>
            {flip ? <Gloss text={flip.why} /> : (
              <>
                {!ok && pick && <span style={{ display: 'block' }}>“{ph(pick).text}”: <Gloss text={ph(pick).why} /></span>}
                <span style={{ display: 'block' }}>“{ph(one.pick).text}”: <Gloss text={ph(one.pick).why} /></span>
                <span style={{ display: 'block', marginTop: 4 }}><Gloss text={clue.verdict} /></span>
              </>
            )}
          </div>
        )}
        {committed && <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={nextStep}>{at < flips.length ? 'Next: what if' : 'Continue'}</button>}
      </div>
    </div>
  );
}
