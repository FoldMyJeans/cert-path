import { CoachWhy } from './Coach';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Attempt, Choice, Clue, IncidentVariant, Owner, Sim } from '../engine/types';
import { answerKey, isRight, rightIds } from '../engine/types';
import type { Confidence } from '../engine/recall';
import { orderFor } from '../engine/launch';
import { Gloss } from './Gloss';
import { define, termPattern } from '../content/glossary';
import { Diagram } from './Diagram';
import { Avatar, cast, Check } from './Cast';
import { useMotion } from './motion';

const clock = (ms: number) => {
  const s = Math.max(1, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function Options({ qkey, options, pick, setPick, committed, correct, shownWrongAnswer, ruledOut = [], two = false }: {
  /** pick is one id, or for a pick two case the ids joined by +. correct likewise. */
  qkey: string; options: Choice[]; pick: string | null; setPick: (id: string) => void; committed: boolean; correct: string; shownWrongAnswer: boolean;
  /** Options already run and missed: shown as wrong and not pickable again. */
  ruledOut?: string[];
  /** A pick two case: a tap toggles an option, and at most two stay picked. setPick gets the joined key. */
  two?: boolean;
}) {
  const picks = pick ? pick.split('+') : [];
  const rights = correct ? correct.split('+') : [];
  const { announce } = useMotion();
  const toggle = (id: string) => {
    if (!two) return setPick(id);
    // A third pick is refused out loud, never swapped in silently.
    if (!picks.includes(id) && picks.length >= 2) return announce('Two are picked already. Unpick one first.');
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
    <div className="opts" role="group" aria-label={two ? 'Options: pick two' : 'Options'}>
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
        return (
          <button key={o.id} type="button" className="opt" aria-pressed={on} data-state={state} disabled={committed || out}
            onClick={() => toggle(o.id)}>
            <span className="mark" aria-hidden="true" data-two={two || undefined}>
              {state === 'right' ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6" /></svg>
                : on ? <span style={{ width: 8, height: 8, borderRadius: 4, background: '#fff' }} /> : <span className="small" style={{ fontWeight: 800 }}>{String.fromCharCode(65 + i)}</span>}
            </span>
            <span>{o.label}{out && <span className="sr"> Already run: missed.</span>}{!out && state === 'right' && <span className="sr">{on ? ' Your pick, right.' : ' Right answer.'}</span>}{!out && state === 'wrong' && <span className="sr"> Your pick, wrong.</span>}</span>
          </button>
        );
      })}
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
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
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

export function Speech({ who, text, label }: { who: Owner | 'ops'; text: string; label?: string }) {
  const c = cast[who];
  return (
    <div className="speaker">
      <Avatar who={who} size={52} />
      <div>
        <div className="who">{label ?? (who === 'ops' ? 'Incident report' : `${c.name}, ${c.role}`)}</div>
        <p className="bubble" data-long={text.split(/\s+/).length > 40 || undefined}><Gloss text={text} /></p>
      </div>
    </div>
  );
}

// ---------- Incident: recall, auto graded, with a sure / not sure tap before the reveal ----------

export function IncidentBeat({ v, why, after, onDone }: { v: IncidentVariant; why: string; /** Shown in place of why once answered, e.g. which level the idea came from. */ after?: string; onDone: (correct: boolean, conf: Confidence) => void }) {
  const { announce } = useMotion();
  const [pick, setPick] = useState<string | null>(null);
  const [conf, setConf] = useState<Confidence | null>(null);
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
  const [showRight, setShowRight] = useState(false);

  const commit = (c: Confidence) => {
    if (!ready) return;
    setConf(c);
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
    if (!had && ids.length >= 2) { announce(`Two are picked already. Press a picked letter to unpick it first.`); return; }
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
        {two && !committed && <span className="chip" role="status" style={{ alignSelf: 'flex-start' }}>Pick two. {ids.length} of 2 picked{ids.length === 2 ? '. Unpick one to change' : ''}</span>}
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
                {!showRight && <button type="button" className="linkbtn" onClick={() => setShowRight(true)}>Show the fix on the diagram</button>}
              </div>
            )}
            {two
              ? <WhyNotTwo options={v.options} seen={[...ids, ...rightIds(v)]} />
              : <WhyNot options={v.options} picked={pick!} correct={v.correct} />}
            {!correct && <CoachWhy facts={[v.report, `${chosen!.label}: ${chosen!.consequence}`, ...rightAll.map(o => `${o.label}: ${o.consequence}`), v.why]} situation={`${v.report} ${v.ask}`} picked={pickedOpts.map(o => o.label).join(' and ')} right={fixLabel} />}
            <p className="small" style={{ margin: 0 }}>{correct ? (conf === 'sure' ? 'This comes back later, spaced further out.' : 'Right, but unsure. It comes back a little sooner.') : 'It comes back soon, in new wording.'}</p>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(correct, conf!)}>Continue</button>
          </div>
        )}
      </div>
    </div>
  );
}

/** After an answer: what each option nobody picked would have done. Closed by default, so it costs nothing to skip. */
function WhyNot({ options, picked, correct, also }: { options: Choice[]; picked: string; correct: string; also?: string | null }) {
  // Options the player already ran (the first pick, a second pick) are not explained twice.
  const rest = options.filter(o => o.id !== picked && o.id !== correct && o.id !== also);
  if (!rest.length) return null;
  return (
    <details className="whynot">
      <summary>Why not the {rest.length === 1 ? 'other one' : `other ${rest.length}`}?</summary>
      {rest.map(o => <p key={o.id}><strong>{o.label}.</strong> <Gloss text={o.consequence} /></p>)}
    </details>
  );
}

/** The same, for a pick two case: every option neither picked nor right. */
function WhyNotTwo({ options, seen }: { options: Choice[]; seen: string[] }) {
  const rest = options.filter(o => !seen.includes(o.id));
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
  // After a miss the player decides again: a second pick among the rest. Only the first run counts.
  const [retry, setRetry] = useState(false);
  // Once the options re-enable for a second pick, focus the first one: the Try another button is gone by then.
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
    announce(pick === a.correct ? `It works. ${chosen!.consequence}` : `Not quite. ${chosen!.consequence}`);
  };
  const run2 = () => {
    if (!pick2) return;
    setRan2(true);
    if (pick2 !== a.correct) setShowRight(true);
    announce(pick2 === a.correct ? `Fixed. ${chosen2!.consequence}` : `Not this one either. ${chosen2!.consequence} The fix is ${right.label}.`);
  };
  const ordered = orderFor(qkey, a.options);
  const picking = !ran || (retry && !ran2);
  useKeys({
    ...Object.fromEntries(ordered.map((o, i) => [String.fromCharCode(97 + i), () => { if (!ran) { setPick(o.id); announce(`${String.fromCharCode(65 + i)} picked`); } else if (retry && !ran2 && o.id !== pick) { setPick2(o.id); announce(`${String.fromCharCode(65 + i)} picked`); } }])),
    enter: () => { if (!ran && pick) run(); else if (retry && !ran2 && pick2) run2(); },
  }, picking);
  const sim = !ran ? a.before : ran2 ? (correct2 ? chosen2!.sim : right.sim) : showRight ? right.sim : chosen!.sim;
  const stage = useRevealStage(`${ran}-${ran2}-${showRight}`, ran);
  return (
    <div className="play">
      <div className="stage" ref={stage}>
        <Diagram sim={sim} frames={[a.before, ...a.options.map(o => o.sim)]} label={`Tycho on Google Cloud. ${sim.log ?? ''}`} version={`${ran}-${ran2}-${showRight}`} />
      </div>
      <div className="card stack">
        {title && <span className="kicker">{title}</span>}
        <p className="lead"><Gloss text={a.setup} /></p>
        <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)' }}><Gloss text={a.ask} /></p>
        {retry
          ? <Options qkey={qkey} options={a.options} pick={pick2} setPick={setPick2} committed={ran2} correct={a.correct} shownWrongAnswer={ran2 && !correct2} ruledOut={[pick!]} />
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
            <WhyNot options={a.options} picked={pick!} correct={a.correct} />
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(true)}>Continue</button>
          </>
        )}
        {ran && !correct && (
          <>
            <div className="panel panel-warn"><b>Not quite</b><Gloss text={chosen!.consequence} /></div>
            {retry && !ran2 ? (
              <>
                <span className="small">Pick again from the other two. Your first run still counts; this one is for you.</span>
                <button type="button" className="btn btn-primary btn-wide" disabled={!pick2} onClick={run2}>Run it again</button>
              </>
            ) : retry && ran2 && correct2 ? (
              <>
                <div className="panel panel-good"><b>Fixed on the second run</b><Gloss text={chosen2!.consequence} /><span style={{ display: 'block', marginTop: 8 }}><Gloss text={a.why} /></span></div>
                <WhyNot options={a.options} picked={pick!} correct={a.correct} />
                <CoachWhy facts={[a.setup, `${chosen!.label}: ${chosen!.consequence}`, `${right.label}: ${right.consequence}`, a.why]} situation={`${a.setup} ${a.ask}`} picked={chosen!.label} right={right.label} />
                <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(false)}>Continue</button>
              </>
            ) : !showRight ? (
              <div className="row">
                <button type="button" className="btn btn-primary" autoFocus onClick={() => { setRetry(true); announce('Pick again from the other two.'); }}>Try another</button>
                <button type="button" className="btn btn-quiet" onClick={() => { setShowRight(true); announce(`${right.label}. ${right.consequence}`); }}>Show me the fix</button>
              </div>
            ) : (
              <>
                {ran2 && <div className="panel panel-warn"><b>Not this one either</b><Gloss text={chosen2!.consequence} /></div>}
                <div className="panel panel-good"><b>The fix: {right.label}</b><Gloss text={right.consequence} /><span style={{ display: 'block', marginTop: 8 }}><Gloss text={a.why} /></span></div>
                <WhyNot options={a.options} picked={pick!} correct={a.correct} also={ran2 ? pick2 : null} />
                <CoachWhy facts={[a.setup, `${chosen!.label}: ${chosen!.consequence}`, `${right.label}: ${right.consequence}`, a.why]} situation={`${a.setup} ${a.ask}`} picked={chosen!.label} right={right.label} />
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
const concern = (o: Owner) => cast[o].concern;
const ownerName = (o: Owner) => (o === 'job' ? 'the ticket' : cast[o].name);
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function ClueBeat({ clue, onDone }: { clue: Clue; onDone: (right: number, total: number) => void }) {
  const { announce } = useMotion();
  const deciders = clue.phrases.filter(p => p.owner);
  const need = deciders.length;
  const [sel, setSel] = useState<string[]>([]);
  const [own, setOwn] = useState<Record<string, Owner>>({});
  const [checked, setChecked] = useState(false);
  const toggle = (id: string) => {
    if (checked) return;
    setSel(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  };
  const ready = sel.length > 0 && sel.every(id => own[id]);
  const phrase = (id: string) => clue.phrases.find(p => p.id === id)!;
  const ownerOk = (id: string) => { const p = phrase(id); return !!p.owner && (own[id] === p.owner || own[id] === p.alt); };
  const found = sel.filter(id => phrase(id).owner).length;
  const extra = sel.length - found;
  const ownersRight = sel.filter(ownerOk).length;
  // Two points per deciding phrase: one for finding it, one for naming whose concern it is. A detail picked costs one.
  const total = need * 2;
  const score = Math.max(0, found + ownersRight - extra);
  const check = () => {
    setChecked(true);
    announce(`${score} of ${total} points. ${found} of ${need} found, ${ownersRight} with the right owner${extra ? `, ${extra} extra` : ''}. ${clue.verdict}`);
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
              if (!m) return <span key={i}>{t}</span>;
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
            <span className="small">{sel.length ? `${sel.length} picked. Tap one again to drop it.` : 'Some phrases are just detail.'} Each phrase that decides it scores a point, and the right owner one more. Each extra pick takes one away.</span>
            {sel.map(id => {
              const p = clue.phrases.find(x => x.id === id)!;
              return (
                <div key={id} className="stack" style={{ gap: 8, paddingTop: 4 }}>
                  <span style={{ fontWeight: 800 }}>“{p.text}” is a concern for</span>
                  <div className="owners" role="group" aria-label={`Whose concern is ${p.text}`}>
                    {owners.map(o => (
                      <button key={o} type="button" className="owner" aria-pressed={own[id] === o} onClick={() => setOwn(s => ({ ...s, [id]: o }))}>
                        <Avatar who={o} size={24} /><span className="owner-text"><b>{cast[o].name}</b><span>{concern(o)}</span></span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            <button type="button" className="btn btn-primary btn-wide" disabled={!ready} onClick={check}>Check</button>
            {!sel.length && <span className="small">The ticket: what it must predict. Mirae: how often it is right. Tobi: how fast it answers. Oskar: what it costs. Yara: who it could harm.</span>}
          </>
        ) : (
          <>
            <div className={`panel ${score === total ? 'panel-good' : 'panel-warn'}`}>
              <b>{score} of {total} points: {found} of {need} found, {ownersRight} with the right owner{extra ? `, minus ${extra} for ${extra > 1 ? 'picks that were' : 'a pick that was'} just detail` : ''}</b>
              {clue.verdict}
            </div>
            <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 10 }}>
              {clue.phrases.map(p => {
                const picked = sel.includes(p.id);
                const ok = !!p.owner;
                return (
                  <li key={p.id} className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                    <span style={{ marginTop: 2 }}>{ok !== picked ? <Check ok={false} /> : ok ? <Check ok={true} /> : <span aria-hidden="true" style={{ display: 'inline-block', width: 20, height: 20, position: 'relative' }}><span style={{ position: 'absolute', left: 6, top: 6, width: 8, height: 8, borderRadius: 4, border: '2px solid var(--dash)' }} /></span>}</span>
                    <span style={{ fontSize: 15, lineHeight: '22px' }}>
                      <strong>“{p.text}”</strong> {ok ? `decides it. It belongs to ${ownerName(p.owner!)}: ${concern(p.owner!)}.${p.alt ? ` ${cap(ownerName(p.alt))} counts too: ${concern(p.alt)}.` : ''}` : 'is just detail.'} <b>{ok ? (picked ? (ownerOk(p.id) ? 'You found it.' : `You found it, and gave it to ${ownerName(own[p.id])}.`) : 'You missed it.') : picked ? 'You picked it: minus one.' : ''}</b> {p.why}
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
