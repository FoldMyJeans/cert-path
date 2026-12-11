import { useEffect, useMemo, useRef, useState } from 'react';
import type { Attempt, Choice, Clue, IncidentVariant, Owner, Sim } from '../engine/types';
import type { Confidence } from '../engine/recall';
import { orderFor } from '../engine/launch';
import { Gloss } from './Gloss';
import { define, termPattern } from '../content/glossary';
import { Diagram } from './Diagram';
import { Avatar, cast, Check } from './Cast';
import { useMotion } from './motion';
import { CoachWhy } from './Coach';

export function Options({ qkey, options, pick, setPick, committed, correct, shownWrongAnswer, tried = [] }: {
  qkey: string; options: Choice[]; pick: string | null; setPick: (id: string) => void; committed: boolean; correct: string; shownWrongAnswer: boolean;
  /** Options already run and wrong: shown as wrong and locked while the player picks again. */
  tried?: string[];
}) {
  const ordered = useMemo(() => orderFor(qkey, options), [qkey, options]);
  // Option labels are buttons, so terms in them cannot be tapped in place. List them once below instead.
  const terms = useMemo(() => {
    const seen = new Map<string, string>();
    for (const o of ordered) for (const m of o.label.matchAll(termPattern)) if (define(m[0]) && !seen.has(m[0].toLowerCase())) seen.set(m[0].toLowerCase(), m[0]);
    return [...seen.values()];
  }, [ordered]);
  return (
    <div className="opts" role="group" aria-label="Options">
      {ordered.map((o, i) => {
        let state: string | undefined;
        const wasTried = tried.includes(o.id);
        if (committed) {
          if (o.id === pick) state = o.id === correct ? 'right' : 'wrong';
          else if (wasTried) state = 'wrong';
          else if (o.id === correct && shownWrongAnswer) state = 'right';
          else state = 'dim';
        } else if (wasTried) state = 'wrong';
        return (
          <button key={o.id} type="button" className="opt" aria-pressed={pick === o.id} data-state={state} disabled={committed || wasTried}
            onClick={() => setPick(o.id)}>
            <span className="mark" aria-hidden="true">
              {state === 'right' ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6" /></svg>
                : pick === o.id ? <span style={{ width: 8, height: 8, borderRadius: 4, background: '#fff' }} /> : <span className="small" style={{ fontWeight: 800 }}>{String.fromCharCode(65 + i)}</span>}
            </span>
            <span>{o.label}</span>
          </button>
        );
      })}
      {!committed && terms.length > 0 && <p className="small" style={{ margin: '2px 4px 0' }}>Terms: <Gloss text={terms.join(', ')} /></p>}
      {!committed && <p className="small keyhint" aria-hidden="true">Keys: {ordered.slice(0, -1).map((_, i) => String.fromCharCode(65 + i)).join(', ')} or {String.fromCharCode(64 + ordered.length)} to pick, Enter to go on.</p>}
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
      if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof HTMLElement && e.target.closest('button, a, [role="button"]')) return;
      const fn = ref.current[e.key.toLowerCase()];
      if (fn) { e.preventDefault(); fn(); }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [on]);
}

export function Speech({ who, text, label, mood }: { who: Owner | 'ops'; text: string; label?: string; mood?: 'calm' | 'pleased' | 'worried' }) {
  const c = cast[who];
  return (
    <div className="speaker">
      <Avatar who={who} size={52} mood={mood} />
      <div>
        <div className="who">{label ?? (who === 'ops' ? 'Incident report' : `${c.name}, ${c.role}`)}</div>
        <p className="bubble"><Gloss text={text} /></p>
      </div>
    </div>
  );
}

// ---------- Incident: recall, auto graded, with a sure / not sure tap before the reveal ----------

/** Why this incident is here, in one line. */
export function whyNow(k: { fresh?: boolean; gap?: boolean; today?: boolean; due?: boolean; final?: boolean }): string {
  if (k.fresh) return 'New at Tycho: an idea you know meets something you have not seen yet.';
  if (k.gap) return 'Back from last time: the new thing you met before, in the same setting.';
  if (k.final) return 'Final review. Weakest ideas come last.';
  if (k.today) return 'You met this earlier today. One more look now helps it stick.';
  return k.due ? 'Something you fixed before broke again. Due today.' : 'Something you fixed before. Sooner than you would expect, on purpose.';
}

export function IncidentBeat({ v, why, after, today, fresh, gap, onDone }: { v: IncidentVariant; why: string; /** Shown in place of why once answered, e.g. which level the idea came from. */ after?: string; /** Learned today: a right answer does not push it out. */ today?: boolean; /** Brings in something never taught: a miss does not count. */ fresh?: boolean; /** A new thing on its own clock: the idea's schedule is left alone. */ gap?: boolean; onDone: (correct: boolean, conf: Confidence) => void }) {
  const { announce } = useMotion();
  const [pick, setPick] = useState<string | null>(null);
  const [conf, setConf] = useState<Confidence | null>(null);
  const committed = conf !== null;
  const correct = pick === v.correct;
  const chosen = v.options.find(o => o.id === pick);
  const right = v.options.find(o => o.id === v.correct)!;
  const [showRight, setShowRight] = useState(false);

  const commit = (c: Confidence) => {
    if (!pick) return;
    setConf(c);
    const ok = pick === v.correct;
    announce(ok ? `Resolved. ${chosen!.consequence}` : `Not this one. ${chosen!.consequence} The fix is: ${right.label}.`);
  };
  const ordered = orderFor(v.id, v.options);
  useKeys({
    ...Object.fromEntries(ordered.map((o, i) => [String.fromCharCode(97 + i), () => !committed && setPick(o.id)])),
    s: () => !committed && commit('sure'),
    n: () => !committed && commit('unsure'),
  }, true);

  const sim: Sim = !committed ? v.before : showRight ? right.sim : chosen!.sim;
  const stage = useRevealStage(`${committed}-${showRight}`, committed);
  return (
    <div className="play">
      <div className="stage" ref={stage}>
        <Diagram sim={sim} frames={[v.before, ...v.options.map(o => o.sim)]} label={`Tycho on Google Cloud. ${sim.log ?? ''}`} version={`${committed}-${showRight}`} />
      </div>
      <div className="card stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="chip" style={{ background: 'var(--red-surface)', borderColor: '#F5C7C2', color: 'var(--red-text)' }}>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--red)' }} /> Incident
          </span>
          <span className="small">{committed && after ? after : why}</span>
        </div>
        <Speech who={v.from} text={v.report} />
        <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)' }}><Gloss text={v.ask} /></p>
        <Options qkey={v.id} options={v.options} pick={pick} setPick={setPick} committed={committed} correct={v.correct} shownWrongAnswer={committed && !correct} />
        {!committed && (
          <div className="stack" style={{ gap: 8 }}>
            <span className="small">How sure are you? You answer first, then see it.</span>
            <div className="row">
              <button type="button" className="btn btn-primary" disabled={!pick} onClick={() => commit('sure')}>Sure</button>
              <button type="button" className="btn btn-quiet" disabled={!pick} onClick={() => commit('unsure')}>Not sure</button>
            </div>
          </div>
        )}
        {committed && (
          <div className="stack">
            {correct ? (
              <div className="panel panel-good"><b>Resolved</b><Gloss text={`${chosen!.consequence} ${v.why}`} /></div>
            ) : (
              <div className="panel panel-warn">
                <b>{conf === 'sure' ? 'Sure, and not this one. Worth a second look.' : 'Not this one'}</b>
                <Gloss text={chosen!.consequence} />
                <span style={{ display: 'block', marginTop: 8 }}><strong>The fix:</strong> {right.label}. <Gloss text={v.why} /></span>
                {!showRight && <button type="button" className="linkbtn" onClick={() => setShowRight(true)}>Show the fix on the diagram</button>}
              </div>
            )}
            <WhyNot options={v.options} skip={[pick!, v.correct]} />
            <p className="small" style={{ margin: 0 }}>{correct ? (gap ? 'Right. The idea keeps its own schedule; the next new thing comes in a few days.' : today ? 'You learned this today, so a right answer now does not push it further out. It still comes back on its first review day.' : conf === 'sure' ? 'This comes back later, spaced further out.' : 'Right, but unsure. It comes back a little sooner.') : fresh || gap ? 'New to you, so this miss does not count against the idea. It comes back in a few days, until you get it once.' : 'It comes back soon, in new wording.'}</p>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(correct, conf!)}>Continue</button>
          </div>
        )}
      </div>
    </div>
  );
}

/** After an answer: what each option nobody picked would have done. Closed by default, so it costs nothing to skip. */
function WhyNot({ options, skip }: { options: Choice[]; skip: string[] }) {
  const rest = options.filter(o => !skip.includes(o.id));
  if (!rest.length) return null;
  return (
    <details className="whynot">
      <summary>Why not the {rest.length === 1 ? 'other one' : `other ${rest.length}`}?</summary>
      {rest.map(o => <p key={o.id}><strong>{o.label}.</strong> <Gloss text={o.consequence} /></p>)}
    </details>
  );
}

// ---------- Try it, then see it ----------

export function AttemptBeat({ a, qkey, onDone, runLabel = 'Run it', title }: { a: Attempt; qkey: string; onDone: (correct: boolean) => void; runLabel?: string; title?: string }) {
  const { announce } = useMotion();
  const [pick, setPick] = useState<string | null>(null);
  const [ran, setRan] = useState(false);
  const [showRight, setShowRight] = useState(false);
  // After a miss: one more pick from what is left, before the answer is shown. Only the first run is graded.
  const [retrying, setRetrying] = useState(false);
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
    announce(pick === a.correct ? `It works. ${chosen!.consequence}` : `Not this one. ${chosen!.consequence}`);
  };
  const run2 = () => {
    if (!pick2) return;
    setRan2(true);
    announce(pick2 === a.correct ? `It works. ${chosen2!.consequence}` : `Not that one either. ${chosen2!.consequence} The fix: ${right.label}. ${right.consequence}`);
  };
  const ordered = orderFor(qkey, a.options);
  const picking2 = retrying && !ran2;
  useKeys({
    ...Object.fromEntries(ordered.map((o, i) => [String.fromCharCode(97 + i), () => {
      if (!ran) setPick(o.id);
      else if (picking2 && o.id !== pick) setPick2(o.id);
    }])),
    enter: () => { if (!ran && pick) run(); else if (picking2 && pick2) run2(); },
  }, true);
  const sim = !ran ? a.before : showRight ? right.sim : ran2 ? chosen2!.sim : chosen!.sim;
  const version = `${ran}-${showRight}-${ran2}`;
  const stage = useRevealStage(version, ran);
  return (
    <div className="play">
      <div className="stage" ref={stage}>
        <Diagram sim={sim} frames={[a.before, ...a.options.map(o => o.sim)]} label={`Tycho on Google Cloud. ${sim.log ?? ''}`} version={version} />
      </div>
      <div className="card stack">
        {title && <span className="kicker">{title}</span>}
        <p className="lead"><Gloss text={a.setup} /></p>
        <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)' }}><Gloss text={a.ask} /></p>
        {retrying
          ? <Options qkey={qkey} options={a.options} pick={pick2} setPick={setPick2} committed={ran2} correct={a.correct} shownWrongAnswer={ran2 && !correct2} tried={[pick!]} />
          : <Options qkey={qkey} options={a.options} pick={pick} setPick={setPick} committed={ran} correct={a.correct} shownWrongAnswer={ran && !correct && showRight} />}
        {!ran && (
          <>
            <span className="small">Your first run is the one that counts. You see what it does either way.</span>
            <button type="button" className="btn btn-primary btn-wide" disabled={!pick} onClick={run}>{runLabel}</button>
          </>
        )}
        {ran && correct && (
          <>
            <div className="panel panel-good"><b>It works</b><Gloss text={chosen!.consequence} /><span style={{ display: 'block', marginTop: 8 }}><strong>Why not “{runner.label}”:</strong> <Gloss text={a.why} /></span></div>
            <WhyNot options={a.options} skip={[pick!, a.runnerUp]} />
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(true)}>Continue</button>
          </>
        )}
        {ran && !correct && (
          <>
            <div className="panel panel-warn"><b>{showRight || ran2 ? 'Your first pick' : 'Not this one'}</b><Gloss text={chosen!.consequence} /></div>
            {!retrying && !showRight && (
              <div className="row">
                <button type="button" className="btn btn-ink" autoFocus onClick={() => { setRetrying(true); announce('Pick again from the options left. This run does not change your score.'); setTimeout(() => document.querySelector<HTMLElement>('.opts .opt:not([disabled])')?.focus(), 0); }}>Pick again</button>
                <button type="button" className="btn btn-quiet" onClick={() => { setShowRight(true); announce(`${right.label}. ${right.consequence}`); }}>Show me the fix</button>
              </div>
            )}
            {picking2 && (
              <>
                <span className="small">Pick again from what is left. Your score keeps the first run; this one is for you.</span>
                <button type="button" className="btn btn-primary btn-wide" disabled={!pick2} onClick={run2}>Run it again</button>
              </>
            )}
            {ran2 && correct2 && (
              <>
                <div className="panel panel-good"><b>It works</b><Gloss text={chosen2!.consequence} /><span style={{ display: 'block', marginTop: 8 }}><strong>Why not “{runner.label}”:</strong> <Gloss text={a.why} /></span></div>
                <WhyNot options={a.options} skip={[pick!, pick2!, a.runnerUp]} />
                <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(false)}>Continue</button>
              </>
            )}
            {(showRight || (ran2 && !correct2)) && (
              <>
                {ran2 && <div className="panel panel-warn"><b>Not that one either</b><Gloss text={chosen2!.consequence} /></div>}
                <div className="panel panel-good"><b>The fix: {right.label}</b><Gloss text={right.consequence} /><span style={{ display: 'block', marginTop: 8 }}><Gloss text={a.why} /></span></div>
                <WhyNot options={a.options} skip={[pick!, a.correct, ...(pick2 ? [pick2] : [])]} />
                <CoachWhy facts={[a.setup, ...a.options.map(o => `${o.label}: ${o.consequence}`), a.why]} situation={a.ask} picked={(chosen2 ?? chosen)!.label} right={right.label} />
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

const owners: Owner[] = ['job', 'dana', 'priya', 'theo'];
const concern: Record<Owner, string> = { job: 'what it must do', dana: 'how fast', priya: 'what it costs', theo: 'who can touch what' };
const ownerName = (o: Owner) => (o === 'job' ? 'the job' : cast[o].name);

export function ClueBeat({ clue, onDone }: { clue: Clue; onDone: (right: number, total: number) => void }) {
  const { announce } = useMotion();
  const deciders = clue.phrases.filter(p => p.owner);
  const need = deciders.length;
  const [sel, setSel] = useState<string[]>([]);
  const [own, setOwn] = useState<Record<string, Owner>>({});
  const [checked, setChecked] = useState(false);
  const toggle = (id: string) => {
    if (checked) return;
    const on = !sel.includes(id);
    setSel(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
    // The owner choice appears in the side panel: say so, so a screen reader user knows where to go next.
    announce(on ? `Picked “${phrase(id).text}”. Choose whose concern it is, below the instructions.` : `Dropped “${phrase(id).text}”.`);
  };
  const ready = sel.length > 0 && sel.every(id => own[id]);
  const phrase = (id: string) => clue.phrases.find(p => p.id === id)!;
  const ownerOk = (id: string) => { const p = phrase(id); return !!p.owner && (own[id] === p.owner || own[id] === p.alt); };
  const found = sel.filter(id => phrase(id).owner).length;
  const extra = sel.length - found;
  const ownersRight = sel.filter(ownerOk).length;
  // A point for each deciding phrase found and a point for naming its owner; each detail picked costs one.
  const total = need * 2;
  const score = Math.max(0, found + ownersRight - extra);
  const check = () => {
    setChecked(true);
    announce(`${score} of ${total} points. ${found} of ${need} found, ${ownersRight} ${ownersRight === 1 ? 'owner' : 'owners'} right${extra ? `, ${extra} detail picked` : ''}. ${clue.verdict}`);
  };

  const parts = clue.scenario.split(/(\[\[\w+\]\])/g);
  const stateOf = (id: string) => {
    if (!checked) return undefined;
    const p = clue.phrases.find(x => x.id === id)!;
    if (sel.includes(id)) return p.owner ? 'right' : 'wrong';
    return p.owner ? 'missed' : undefined;
  };
  return (
    <div className="play">
      <div className="stage stack">
        <div className="card stack">
          <span className="kicker">Find the clue</span>
          <p className="scenario">
            {parts.map((t, i) => {
              const m = /^\[\[(\w+)\]\]$/.exec(t);
              if (!m) return <Gloss key={i} text={t} />;
              const p = clue.phrases.find(x => x.id === m[1])!;
              return (
                <button key={i} type="button" className="phrase" aria-pressed={sel.includes(p.id)} data-state={stateOf(p.id)} onClick={() => toggle(p.id)}>{p.text}</button>
              );
            })}
          </p>
        </div>
      </div>
      <div className="card stack">
        {!checked ? (
          <>
            <p className="lead" style={{ color: 'var(--ink)', fontWeight: 800 }}>Tap every phrase that decides the design, and only those. Then say whose concern each one is.</p>
            <span className="small">{sel.length ? `${sel.length} picked. Tap one again to drop it.` : 'Some phrases are just detail.'} A point for each phrase that decides it, and a point for each owner you name right. Each extra pick takes one away.</span>
            {sel.map(id => {
              const p = clue.phrases.find(x => x.id === id)!;
              return (
                <div key={id} className="stack" style={{ gap: 8, paddingTop: 4 }}>
                  <span style={{ fontWeight: 800 }}>“{p.text}” is a concern for</span>
                  <div className="owners" role="group" aria-label={`Whose concern is ${p.text}`}>
                    {owners.map(o => (
                      <button key={o} type="button" className="owner" aria-pressed={own[id] === o} onClick={() => setOwn(s => ({ ...s, [id]: o }))}>
                        <Avatar who={o} size={24} /><span className="owner-text"><b>{o === 'job' ? 'The job' : cast[o].name}</b><span>{concern[o]}</span></span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            <button type="button" className="btn btn-primary btn-wide" disabled={!ready} aria-describedby="check-why" onClick={check}>Check</button>
            {!ready && <span className="small" id="check-why">{sel.length ? `Name whose concern ${sel.length === 1 ? 'it is' : 'each one is'}, then check.` : 'Tap a phrase that decides it to begin.'}</span>}
            {!sel.length && <span className="small">The job: what the result must be. Dana: how fast. Priya: what it costs. Theo: who can touch what.</span>}
          </>
        ) : (
          <>
            <div className={`panel ${score === total ? 'panel-good' : 'panel-warn'}`}>
              <b>{score} of {total} points.</b>
              <span style={{ display: 'block' }}>You found {found} of the {need} phrases that decide it{found ? (ownersRight === found ? ', and named every owner' : `, and named the owner of ${ownersRight}`) : ''}.{extra ? ` ${extra} ${extra > 1 ? 'picks do' : 'pick does'} not decide it, minus ${extra}.` : ''}</span>
              <Gloss text={clue.verdict} />
            </div>
            <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 10 }}>
              {clue.phrases.map(p => {
                const picked = sel.includes(p.id);
                const ok = !!p.owner;
                return (
                  <li key={p.id} className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                    <span style={{ marginTop: 2 }}>{ok !== picked ? <Check ok={false} /> : ok ? <Check ok={true} /> : <span aria-hidden="true" style={{ display: 'inline-block', width: 20, height: 20, position: 'relative' }}><span style={{ position: 'absolute', left: 6, top: 6, width: 8, height: 8, borderRadius: 4, border: '2px solid var(--dash)' }} /></span>}</span>
                    <span style={{ fontSize: 15, lineHeight: '22px' }}>
                      <strong>“{p.text}”</strong> {ok ? `decides it: ${concern[p.owner!]}, so ${ownerName(p.owner!)}${p.alt ? ` or ${ownerName(p.alt)}` : ''}.` : p.id === 'lure' ? 'sounds like it decides it, but it does not here.' : 'is only detail.'}{picked && !ok ? ' You picked it.' : ''}{!picked && ok ? ' You missed it.' : ''}{picked && ok && !ownerOk(p.id) ? ` You said ${ownerName(own[p.id])}.` : ''} <Gloss text={p.why} />
                    </span>
                  </li>
                );
              })}
            </ul>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(score, total)}>Continue</button>
          </>
        )}
      </div>
    </div>
  );
}
