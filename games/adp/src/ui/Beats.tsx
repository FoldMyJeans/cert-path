import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckMine, WhyNot } from './Coach';
import { CHECK_ORDER, type Attempt, type Choice, type Clue, type IncidentVariant, type Owner, type Sim } from '../engine/types';
import type { Confidence } from '../engine/recall';
import { orderFor } from '../engine/launch';
import { Gloss } from './Gloss';
import { define, termPattern } from '../content/glossary';
import { Diagram } from './Diagram';
import { Avatar, cast, Check } from './Cast';
import type { Mood } from '../../../../shared/cast/types';
import { useMotion } from './motion';

const clock = (ms: number) => {
  const s = Math.max(1, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function Options({ qkey, options, pick, setPick, committed, correct, shownWrongAnswer, struck }: {
  qkey: string; options: Choice[]; pick: string | null; setPick: (id: string) => void; committed: boolean; correct: string; shownWrongAnswer: boolean;
  /** Options already run and missed: marked, and not pickable again. */
  struck?: string[];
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
        const tried = !!struck?.includes(o.id) && o.id !== correct;
        let state: string | undefined;
        if (tried) state = 'wrong';
        else if (committed) {
          if (o.id === pick) state = o.id === correct ? 'right' : 'wrong';
          else if (o.id === correct && shownWrongAnswer) state = 'right';
          else state = 'dim';
        }
        return (
          <button key={o.id} type="button" className="opt" aria-pressed={pick === o.id && !tried} data-state={state} disabled={committed || tried}
            aria-label={`${String.fromCharCode(65 + i)}. ${o.label}${tried || state === 'wrong' ? ', did not work' : state === 'right' ? ', the fix' : ''}`}
            onClick={() => setPick(o.id)}>
            <span className="mark" aria-hidden="true">
              {state === 'right' ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6" /></svg>
                : pick === o.id ? <span style={{ width: 8, height: 8, borderRadius: 4, background: '#fff' }} /> : <span className="small" style={{ fontWeight: 800 }}>{String.fromCharCode(65 + i)}</span>}
            </span>
            <span>{o.label}{tried && <span className="sr">, tried, did not work</span>}</span>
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

function useKeys(map: Record<string, () => void>, on: boolean) {
  const ref = useRef(map);
  ref.current = map;
  useEffect(() => {
    if (!on) return;
    const f = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.metaKey || e.ctrlKey || e.altKey) return;
      // A focused button or link handles its own Enter and Space.
      if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof HTMLElement && e.target.closest('button, a, [role="button"]')) return;
      const fn = ref.current[e.key.toLowerCase()];
      if (fn) { e.preventDefault(); fn(); }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [on]);
}

export function Speech({ who, text, label, more, mood, bust }: { who: Owner | 'depot'; text: string; label?: string; /** Further lines from the same speaker, under one header. */ more?: string[]; mood?: Mood; /** The larger card, for story moments. */ bust?: boolean }) {
  const c = cast[who];
  return (
    <div className="speaker" data-bust={bust || undefined}>
      <Avatar who={who} size={bust ? 96 : 52} mood={mood} variant={bust ? 'bust' : 'badge'} />
      <div className="stack" style={{ gap: 8 }}>
        <div className="who">{label ?? (who === 'depot' ? 'Night log' : `${c.name}, ${c.role}`)}</div>
        <p className="bubble"><Gloss text={text} /></p>
        {more?.map((m, k) => <p key={k} className="bubble" style={{ animation: 'rise 250ms both' }}><Gloss text={m} /></p>)}
      </div>
    </div>
  );
}

// ---------- Incident: recall, auto graded, with a sure / not sure tap before the reveal ----------

export function IncidentBeat({ v, why, onDone, practice, fresh }: { v: IncidentVariant; why: string; onDone: (correct: boolean, conf: Confidence) => void; /** A new case inside a level: not scored, so a miss only teaches. */ practice?: boolean; /** A recall case on new ground, met for the first time: a miss is not a lapse. */ fresh?: boolean }) {
  const { announce } = useMotion();
  const [pick, setPick] = useState<string | null>(null);
  const [conf, setConf] = useState<Confidence | null>(null);
  const t0 = useRef(Date.now());
  const [took, setTook] = useState(0);
  const committed = conf !== null;
  const correct = pick === v.correct;
  const chosen = v.options.find(o => o.id === pick);
  const right = v.options.find(o => o.id === v.correct)!;
  const [showRight, setShowRight] = useState(false);

  const commit = (c: Confidence) => {
    if (!pick) return;
    setConf(c);
    setTook(Date.now() - t0.current);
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
        <Diagram sim={sim} frames={[v.before, ...v.options.map(o => o.sim)]} label={`Tycho Bikes. ${sim.log ?? ''}`} version={`${committed}-${showRight}`} />
      </div>
      <div className="card stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="chip" style={practice ? { background: 'var(--blue-surface)', borderColor: '#C7D7F8', color: 'var(--blue-text)' } : { background: 'var(--red-surface)', borderColor: '#F5C7C2', color: 'var(--red-text)' }}>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 4, background: practice ? 'var(--blue)' : 'var(--red)' }} /> {practice ? 'New case' : fresh ? 'Incident, new ground' : 'Incident'}
          </span>
          <span className="small">{why}</span>
        </div>
        <Speech who={v.from} text={v.report} />
        <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)' }}><Gloss text={v.ask} /></p>
        <Options qkey={v.id} options={v.options} pick={pick} setPick={setPick} committed={committed} correct={v.correct} shownWrongAnswer={committed && !correct} />
        {!committed && (
          <div className="stack" style={{ gap: 8 }}>
            {practice ? (
              <button type="button" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={!pick} onClick={() => commit('unsure')}>Check</button>
            ) : (
              <>
                <span className="small">How sure are you? You answer first, then see it.</span>
                <div className="row">
                  <button type="button" className="btn btn-primary" disabled={!pick} onClick={() => commit('sure')}>Sure</button>
                  <button type="button" className="btn btn-quiet" disabled={!pick} onClick={() => commit('unsure')}>Not sure</button>
                </div>
              </>
            )}
          </div>
        )}
        {committed && (
          <div className="stack">
            {correct ? (
              <div className="panel panel-good"><b>Resolved in {clock(took)}</b><Gloss text={`${chosen!.consequence} ${v.why}`} /></div>
            ) : (
              <div className="panel panel-warn">
                <b>{conf === 'sure' ? 'Sure, and not this one. Worth a second look.' : 'Not this one'}</b>
                <Gloss text={chosen!.consequence} />
                <span style={{ display: 'block', marginTop: 8 }}><strong>The fix:</strong> {right.label}. <Gloss text={v.why} /></span>
                {!showRight && <button type="button" className="linkbtn" onClick={() => setShowRight(true)}>Show the fix on the diagram</button>}
              </div>
            )}
            {!correct && <WhyNot id={v.id} situation={`${v.report} ${v.ask}`} picked={chosen!.label} right={right.label}
              facts={[chosen!.consequence, v.why]} />}
            <p className="small" style={{ margin: 0 }}>{practice ? 'Not scored. Same idea, new case: it shows how far the idea reaches.' : fresh && !correct ? 'Same idea, new ground. A first miss here does not count as forgetting; it comes back sooner.' : correct ? (conf === 'sure' ? 'This comes back later, spaced further out.' : 'Right, but unsure. It comes back a little sooner.') : 'It comes back soon, in new wording.'}</p>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(correct, conf!)}>Continue</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Try it, then see it ----------

export function AttemptBeat({ a, qkey, onDone, runLabel = 'Run it', title }: { a: Attempt; qkey: string; onDone: (correct: boolean) => void; runLabel?: string; title?: string }) {
  const { announce } = useMotion();
  const [pick, setPick] = useState<string | null>(null);
  // Every option the player has run, in order. Only the first run is scored; after a miss they choose again.
  const [tries, setTries] = useState<string[]>([]);
  const ran = tries.length > 0;
  const last = a.options.find(o => o.id === tries[tries.length - 1]);
  const solved = last?.id === a.correct;
  const firstRight = tries[0] === a.correct;
  const right = a.options.find(o => o.id === a.correct)!;
  const runner = a.options.find(o => o.id === a.runnerUp)!;
  const first = a.options.find(o => o.id === tries[0]);
  const left = a.options.filter(o => !tries.includes(o.id));
  const canRun = !!pick && !tries.includes(pick) && !solved;
  // Say it back: once it works, the player puts the reason in their own words before the game shows its own.
  const [said, setSaid] = useState('');
  const [shown, setShown] = useState(false);
  const runOne = (id: string) => {
    const o = a.options.find(x => x.id === id)!;
    setPick(id);
    setTries(t => [...t, id]);
    announce(id === a.correct ? `It works. ${o.consequence}` : `Not quite. ${o.consequence}`);
  };
  const run = () => { if (canRun) runOne(pick!); };
  const ordered = orderFor(qkey, a.options);
  useKeys({
    ...Object.fromEntries(ordered.map((o, i) => [String.fromCharCode(97 + i), () => !solved && !tries.includes(o.id) && setPick(o.id)])),
    enter: () => run(),
  }, true);
  const sim = last ? last.sim : a.before;
  const stage = useRevealStage(`${tries.length}`, ran);
  return (
    <div className="play">
      <div className="stage" ref={stage}>
        <Diagram sim={sim} frames={[a.before, ...a.options.map(o => o.sim)]} label={`Tycho Bikes. ${sim.log ?? ''}`} version={`run-${tries.length}`} />
      </div>
      <div className="card stack">
        {title && <span className="kicker">{title}</span>}
        <p className="lead"><Gloss text={a.setup} /></p>
        <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)' }}><Gloss text={a.ask} /></p>
        <Options qkey={qkey} options={a.options} pick={pick} setPick={setPick} committed={solved} correct={a.correct} shownWrongAnswer={false} struck={tries} />
        {!ran && (
          <>
            <span className="small">Your first run is the one that counts. You see what it does either way.</span>
            <button type="button" className="btn btn-primary btn-wide" disabled={!pick} onClick={run}>{runLabel}</button>
          </>
        )}
        {solved && (
          <div className="panel panel-good"><b>{firstRight ? 'It works' : 'That one works'}</b><Gloss text={last!.consequence} /></div>
        )}
        {solved && !shown && (
          <div className="stack sayit" style={{ gap: 8 }}>
            <label htmlFor={`say-${qkey}`} style={{ fontWeight: 800, color: 'var(--ink)' }}>Before you see why: why did it work? One line, your words.</label>
            <textarea id={`say-${qkey}`} rows={2} value={said} autoFocus maxLength={240} onChange={ev => setSaid(ev.target.value)}
              onKeyDown={ev => { ev.stopPropagation(); if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); setShown(true); } }} />
            <span className="small">Not scored. Saying it first makes it stick.</span>
            <button type="button" className="btn btn-primary btn-wide" onClick={() => setShown(true)}>{said.trim() ? 'Compare with mine' : 'Skip, show me'}</button>
          </div>
        )}
        {solved && shown && (
          <>
            {said.trim() && <div className="panel panel-info"><b>You said</b>{said.trim()}</div>}
            <div className="panel panel-good" role="status"><b>{firstRight ? `Why, and why not “${runner.label}”` : 'Why'}</b><Gloss text={a.why} /></div>
            {said.trim() && <CheckMine id={qkey} task={`${a.setup} ${a.ask} Why does “${right.label}” work?`} answer={said.trim()}
              facts={[right.consequence, a.why]} />}
            {!firstRight && first && <WhyNot id={qkey} situation={`${a.setup} ${a.ask}`} picked={first.label} right={right.label}
              facts={[first.consequence, right.consequence, a.why]} />}
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(firstRight)}>Continue</button>
          </>
        )}
        {ran && !solved && (
          <>
            <div className="panel panel-warn" role="status"><b>Not quite</b><Gloss text={last!.consequence} /></div>
            {left.length > 1 ? (
              <>
                <span className="small">Pick another and run it. Your first run is the one that was scored.</span>
                <button type="button" className="btn btn-primary btn-wide" disabled={!canRun} onClick={run}>Run it again</button>
              </>
            ) : (
              <button type="button" className="btn btn-ink btn-wide" autoFocus onClick={() => runOne(right.id)}>Run the last one</button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ---------- Find the clue ----------

const concern = (o: Owner) => cast[o].concern;
const ownerName = (o: Owner) => cast[o].name;

export function ClueBeat({ clue, met, onDone }: { clue: Clue; met?: Owner[]; onDone: (right: number, total: number) => void }) {
  // Only the people the player has met so far, plus anyone this clue needs.
  const owners = CHECK_ORDER.filter(o => !met || met.includes(o) || clue.phrases.some(p => p.owner === o || p.alt === o));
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
  const score = Math.max(0, found - extra);
  const check = () => {
    setChecked(true);
    announce(`${found} of ${need} found${extra ? `, ${extra} extra` : ''}. ${clue.verdict}`);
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
            <span className="small">{sel.length ? `${sel.length} picked. Tap one again to drop it.` : 'Some phrases are just detail.'}</span>
            {sel.map(id => {
              const p = clue.phrases.find(x => x.id === id)!;
              return (
                <div key={id} className="stack" style={{ gap: 8, paddingTop: 4 }}>
                  <span style={{ fontWeight: 800 }}>“{p.text}” is a concern for</span>
                  <div className="owners" role="group" aria-label={`Whose concern is ${p.text}`}>
                    {owners.map(o => (
                      <button key={o} type="button" className="owner" aria-pressed={own[id] === o} aria-label={`${cast[o].name}: ${concern(o)}`} onClick={() => setOwn(s => ({ ...s, [id]: o }))}>
                        <Avatar who={o} size={24} /><span className="owner-text"><b>{cast[o].name}</b><span>{concern(o)}</span></span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            {sel.length > 0 && !ready && (() => { const waiting = sel.find(id => !own[id])!; return <span className="small" role="status">To check, say whose concern “{phrase(waiting).text}” is.</span>; })()}
            <button type="button" className="btn btn-primary btn-wide" disabled={!ready} onClick={check}>Check</button>
            {!sel.length && <span className="small">{owners.map(o => `${cast[o].name}: ${cast[o].concern}.`).join(' ')}</span>}
          </>
        ) : (
          <>
            <div className={`panel ${found === need && !extra ? 'panel-good' : 'panel-warn'}`}>
              <b>{found} of {need} found{extra ? `, ${extra} that ${extra > 1 ? 'were' : 'was'} just detail` : ''}{found ? (ownersRight === found ? ', every owner right' : `, ${ownersRight} with the right owner`) : ''}</b>
              {found > 0 && ownersRight < found && <span className="small" style={{ display: 'block' }}>Owners are practice: they do not change your score.</span>}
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
                      <strong>“{p.text}”</strong> {ok ? `decides it. ${ownerName(p.owner!)}'s concern: ${concern(p.owner!)}${p.alt ? ` (or ${ownerName(p.alt)}'s)` : ''}` : 'is just detail'}{picked && !ok ? ', you picked it' : ''}{!picked && ok ? ', you missed it' : ''}{picked && ok && !ownerOk(p.id) ? `, you said ${ownerName(own[p.id])}` : ''}. {p.why}
                    </span>
                  </li>
                );
              })}
            </ul>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(score, need)}>Continue</button>
          </>
        )}
      </div>
    </div>
  );
}
