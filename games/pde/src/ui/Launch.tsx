import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeOrder, LaunchSpec, Picks, Sim, Unit } from '../engine/types';
import { complete, missedIdeas, needed, normalise, per, place, sameDesign, score, space, swaps, usd, withChange, type Score } from '../engine/launch';
import type { LaunchRecord } from '../engine/game';
import { Diagram } from './Diagram';
import { Avatar, cast, Check } from './Cast';
import { useMotion } from './motion';
import { ShareDialog } from './Share';
import { Speech } from './Beats';

/** Priya is scored once the job works; Theo once there is something to judge. */
const scored = (r: Score, i: number) => (i === 2 ? r.costScored : i === 3 ? r.safeScored : true);

/** Names only the checks that were scored and missed: "Missed: Dana and Theo." */
function failNote(r: Score) {
  const names = ['the job', 'Dana', 'Priya', 'Theo'].filter((_, i) => !r.marks[i] && scored(r, i));
  if (!names.length) return '';
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return `Missed: ${list}.`;
}

function Chart({ spec, mine }: { spec: LaunchSpec; mine: Picks }) {
  const sp = useMemo(() => space(spec), [spec]);
  const lanes = spec.lanes;
  const W = 680, H = 298, L = 132, R = 28, T = 24, B = 34;
  const maxBill = Math.max(...sp.all.map(d => d.v.bill)) + 20;
  const lh = (H - T - B) / lanes.length;
  const x = (b: number) => L + (b / maxBill) * (W - L - R);
  const stacks = new Map<string, number>();
  const dots = sp.all
    .slice()
    .sort((a, b) => Number(a.all4) - Number(b.all4) || Number(a.works) - Number(b.works))
    .map(d => {
      const lane = lanes.findIndex(l => l.test(d.v));
      const key = `${lane}-${Math.round(x(d.v.bill) / 13)}`;
      const k = stacks.get(key) ?? 0;
      stacks.set(key, k + 1);
      return { d, cx: x(d.v.bill) + Math.floor(k / 4) * 11, cy: T + lane * lh + lh - 12 - (k % 4) * 12, k, mine: sameDesign(d.p, normalise(spec, mine)) };
    });
  const me = dots.find(d => d.mine);
  const parDot = dots.find(d => d.d.all4 && d.d.v.bill === sp.par);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img"
      aria-label={`Every one of the ${sp.all.length} designs by bill and ${spec.laneAxis}. ${sp.best.length} pass all four checks; the cheapest of them, par, costs ${usd(sp.par)}. Yours is ringed.`}>
      {lanes.map((l, i) => (
        <g key={l.id}>
          <line x1={L} x2={W - R} y1={T + (i + 1) * lh} y2={T + (i + 1) * lh} stroke="#E4E8EE" />
          <text x={L - 10} y={T + i * lh + lh / 2 + 4} textAnchor="end" fontSize={13} fontWeight={650} fill="#3C4350">{l.label}</text>
        </g>
      ))}
      {ticks(maxBill).map(v => (
        <text key={v} x={x(v)} y={H - 10} textAnchor="middle" fontSize={13} fill="#5A6270">${v >= 1000 ? `${v / 1000}k` : v}</text>
      ))}
      {dots.map((o, i) => (
        o.d.all4 ? <circle key={i} cx={o.cx} cy={o.cy} r={o.d.v.bill === sp.par ? 7 : 5} fill="#22915A" />
          // Shape, not only colour: passing designs are solid, working ones hollow, broken ones small.
          : o.d.works ? <circle key={i} cx={o.cx} cy={o.cy} r={4.5} fill="#FFFFFF" stroke="#2F6FEB" strokeWidth={2} />
          : <circle key={i} cx={o.cx} cy={o.cy} r={3} fill="#77808C" />
      ))}
      {parDot && <text x={parDot.cx} y={parDot.cy - 13} textAnchor="middle" fontSize={12} fontWeight={750} fill="#1B7A4B">Par</text>}
      <line x1={x(spec.budget)} x2={x(spec.budget)} y1={T} y2={H - B} stroke="#9D2E6B" strokeWidth={1.5} strokeDasharray="4 4" />
      {/* Above the plot, where no dot can sit under it. */}
      <text x={Math.min(x(spec.budget), W - 48)} y={T - 8} textAnchor="middle" fontSize={12} fontWeight={700} fill="#9D2E6B">Priya's budget</text>
      {me && <circle cx={me.cx} cy={me.cy} r={10} fill="none" stroke="#16181D" strokeWidth={3} />}
    </svg>
  );
}

export function LaunchScreen({ unit, record, onLaunch, onLeave, seat, change, start, base, onEnding, waiting = [], onUnit, spare }: {
  unit: Unit;
  /** A change order: the same brief with one fact changed, starting from the player's own design. */
  change?: ChangeOrder;
  start?: Picks;
  /** The passed design a change order starts from: "you changed N parts" counts against this, not the last try. */
  base?: Picks;
  record: LaunchRecord;
  onLaunch: (p: Picks) => Score;
  onLeave: () => void;
  seat: string | null;
  /** The last unit: after it passes all four, the story ends. */
  onEnding?: () => void;
  /** Bank conditions still open: the ending waits for them. */
  waiting?: Unit[];
  onUnit?: (unitId: string) => void;
  /** Days to spare before the bank's lease ends (the story clock). */
  spare?: number;
}) {
  const spec = useMemo(() => (change ? withChange(unit.launch, change) : unit.launch), [unit, change]);
  const { reduced, announce } = useMotion();
  const sp = useMemo(() => space(spec), [spec]);
  const [picks, setPicks] = useState<Picks>(() => Object.fromEntries(spec.columns.map(c => [c.key, start?.[c.key] ?? null])));
  const [active, setActive] = useState<string>(spec.columns[0].key);
  const [result, setResult] = useState<Score | null>(null);
  // The result card shows the last fully revealed launch, so Launch again never blanks it mid reveal.
  const [card, setCard] = useState<Score | null>(null);
  const [revealed, setRevealed] = useState(0); // checks shown so far, for the load ramp
  const [share, setShare] = useState(false);
  const [hintFor, setHintFor] = useState<Score | null>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); }, []);

  const need = needed(spec, picks);
  const ready = complete(spec, picks);
  const bill = need.reduce((s, k) => s + (spec.columns.find(c => c.key === k)!.options.find(o => o.id === picks[k])?.cost ?? 0), 0);
  const col = spec.columns.find(c => c.key === active)!;
  const unusedActive = !need.includes(active);
  const optsRef = useRef<HTMLDivElement>(null);
  const launchRef = useRef<HTMLButtonElement>(null);
  const resRef = useRef<HTMLHeadingElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // One frame for every design that could be built, so the map keeps one layout from the first pick to the last.
  const frames = useMemo(() => {
    const seen = new Set<string>();
    return sp.all.map(d => spec.sim(d.p, null)).filter(f => {
      const k = f.nodes.map(n => n.id).sort().join() + '|' + f.edges.map(e => `${e.from}>${e.to}`).sort().join();
      return seen.has(k) ? false : (seen.add(k), true);
    });
  }, [spec, sp]);
  const [stick, setStick] = useState(false);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const fit = () => setStick(el.offsetHeight < window.innerHeight * 0.5);
    fit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    window.addEventListener('resize', fit);
    return () => { ro?.disconnect(); window.removeEventListener('resize', fit); };
  }, []);
  // While the map is pinned, the page scrolls as if its top were below the map, so a focused slot, option or
  // Launch button never sits under it (WCAG 2.4.11).
  useEffect(() => {
    const el = stageRef.current, root = document.documentElement;
    if (!el || !stick || card) { root.style.scrollPaddingTop = ''; return; }
    const pad = () => { root.style.scrollPaddingTop = `${el.offsetHeight + 16}px`; };
    pad();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(pad) : null;
    ro?.observe(el);
    return () => { ro?.disconnect(); root.style.scrollPaddingTop = ''; };
  }, [stick, card]);

  /** Focus an element and bring it fully into view, below the pinned map. */
  const show = (el: HTMLElement | null | undefined) => {
    if (!el) return;
    const st = stageRef.current;
    if (st?.dataset.stick === 'true') document.documentElement.style.scrollPaddingTop = `${st.offsetHeight + 16}px`;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest' });
  };
  const pick = (id: string) => {
    if (result) setResult(null);
    setCard(null);
    const next = place(picks, active, id);
    setPicks(next);
    const gap = needed(spec, next).find(k => !next[k]);
    const chosen = col.options.find(o => o.id === id)!;
    const gapCol = gap ? spec.columns.find(c => c.key === gap) : null;
    announce(`${col.title}: ${chosen.short}. ${gapCol ? `Next: ${gapCol.title}.` : 'Every part is chosen. Ready to launch.'}`);
    if (gap) setActive(gap);
    // The clicked option leaves the page when the next column opens, so focus moves on with it.
    setTimeout(() => show(gap ? optsRef.current?.querySelector<HTMLElement>('button') : launchRef.current), 0);
  };

  const go = () => {
    const r = onLaunch(normalise(spec, picks));
    setResult(r);
    setRevealed(0);
    const missed = ['the job', 'Dana', 'Priya', 'Theo'].filter((_, i) => !r.marks[i] && scored(r, i));
    // The outcome is read when focus reaches the result headline, so it is not announced twice.
    announce(`${r.passed} of 4 checks passed${missed.length ? `. Missed: ${missed.join(', ')}` : ''}.`);
  };
  useEffect(() => {
    if (!result) return;
    if (revealed >= 4) { setCard(result); return; }
    if (reduced) { setRevealed(4); return; }
    const t = setTimeout(() => setRevealed(n => n + 1), revealed === 0 ? 700 : 250);
    return () => clearTimeout(t);
  }, [result, revealed, reduced]);

  // The outcome is the best moment of the unit: once its card is on the page, bring it into view and put focus on it.
  useEffect(() => {
    if (!card) return;
    resRef.current?.focus({ preventScroll: true });
    // At once, and to the top: on a phone the result is taller than the screen, and a smooth scroll can stall
    // in a background tab and leave the player looking at the options again.
    resRef.current?.scrollIntoView({ block: 'start' });
  }, [card]);

  const checks = [
    { who: 'job' as const, name: 'The job', text: spec.checks.job },
    { who: 'dana' as const, name: 'Dana, CEO', text: spec.checks.dana },
    { who: 'priya' as const, name: 'Priya, CFO', text: spec.checks.priya },
    { who: 'theo' as const, name: 'Theo, Security', text: spec.checks.theo },
  ];
  const first = record.first ? score(spec, sp, record.first) : null;
  // A failed first launch sends the ideas behind its wrong slots back on call (game.ts launch).
  const backOnCall = !change && record.first && first && first.passed < 4
    ? missedIdeas(spec, sp, record.first).map(id => unit.levels.find(l => l.idea.id === id)?.title).filter((t): t is string => !!t).map(t => `“${t}”`) : [];
  const cheaper = result ? sp.all.filter(d => d.v.bill > result.v.bill).length : 0;
  const summary = result
    ? result.passed === 4
      ? result.par
        ? `${usd(result.v.bill)} ${per(spec)}: par. ${sp.best.length} of ${sp.all.length} designs ${sp.best.length === 1 ? 'passes' : 'pass'} all four, and none costs less.`
        : change && sameDesign(normalise(spec, picks), normalise(spec, (base ?? start) ?? {}))
          ? `Your old design still passes, at ${usd(result.v.bill)}. The new fact makes a cheaper design possible: par is now ${usd(sp.par)}. Reach the new par to close this order.`
          : `Passes all four at ${usd(result.v.bill)}. ${sp.best.length} of ${sp.all.length} designs pass, and one costs ${usd(sp.par)}. That is par: find it.${change ? ' Reach it to close this order.' : ''}`
      : `${result.passed} of 4 checks at ${usd(result.v.bill)} ${per(spec)}. ${failNote(result)} Change a part and launch again.`
    : null;

  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className="iconbtn" aria-label="Leave the launch" onClick={onLeave}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <div>
            <div className="small" style={{ fontWeight: 650 }}>{unit.title} · {change ? 'Change order' : 'Launch'}</div>
            <h1 className="h2" ref={h1} tabIndex={-1}>{change ? 'One fact changed. Find the new par.' : 'Build the whole pipeline, from blank'}</h1>
          </div>
        </div>
        {first && <span className="chip">{change ? 'First try' : 'First launch'}: {first.passed} of 4{change && first.passed === 4 ? (first.par ? ', par' : ', not par') : ''}{record.bestPassed > first.passed ? ` · Best: ${record.bestPassed} of 4` : ''}{change && record.par && !first.par ? ' · Par found' : ''}</span>}
      </div>

      <div className="play launchplay">
        {/* While you build, the map spans the screen above the brief and the options, and stays in view while you pick
            when it is short enough to (under half the screen). Every pick lands where you can see it. */}
        <div className="launchstage" ref={stageRef} data-stick={stick && !card ? 'true' : undefined}>
          <Diagram sim={result ? spec.sim(normalise(spec, picks), result.v) : building(spec.sim(normalise(spec, picks), null))} frames={frames} fit label={spec.diagramLabel} version={result ? `r${record.tries}` : 'build'} />
        </div>
        <aside className="card stack launchbrief">
          <span className="kicker">{spec.kicker}</span>
          {change ? (
            <div className="check" style={{ background: 'var(--blue-surface)' }}>
              <Avatar who={change.by} size={32} />
              <div><div className="small" style={{ fontWeight: 650 }}>{cast[change.by].name}, {cast[change.by].role}</div><div style={{ fontSize: 15, lineHeight: '22px', fontWeight: 650 }}>{change.text}</div></div>
            </div>
          ) : <span className="chip" style={{ alignSelf: 'flex-start' }}>{record.tries ? `Twist: ${spec.twist}` : 'One fact here changes an answer from the levels'}</span>}
          <p className="lead" style={{ color: 'var(--ink)' }}>{spec.brief}</p>
          <div className="stack" style={{ gap: 8 }}>
            {checks.map((c, i) => {
              const shown = result && revealed > i;
              return (
                <div key={c.who} className="check" data-ok={shown && scored(result!, i) ? String(result!.marks[i]) : undefined}>
                  <Avatar who={c.who} size={40} mood={shown && scored(result!, i) ? (result!.marks[i] ? 'pleased' : 'worried') : 'calm'} />
                  <div style={{ flex: 1 }}>
                    <div className="small" style={{ fontWeight: 650 }}>{c.name}</div>
                    <div style={{ fontSize: 15, lineHeight: '22px', fontWeight: 650 }}>{c.text}</div>
                    {shown && <div className="why" style={{ animation: 'fade 250ms both' }}>{result!.whys[i]}</div>}
                  </div>
                  {shown && (scored(result!, i) ? <Check ok={result!.marks[i]} /> : <span className="small" style={{ fontWeight: 650 }}>Not scored</span>)}
                </div>
              );
            })}
          </div>
          <p className="small" style={{ margin: 0 }}>Bills come from the game's price model, scaled for Tycho. Their order is right; the dollar amounts are not quotes.</p>
        </aside>

        <div className="stack launchmain">
          {card && (
            <div className="card stack" style={{ animation: 'rise 250ms both' }}>
              <h2 className="h1" ref={resRef} tabIndex={-1} style={{ fontSize: 'clamp(24px, 2.2vw, 30px)', outline: 'none', margin: 0, scrollMarginTop: 16 }}>{spec.outcome(card.v)}</h2>
              <p className="lead" style={{ color: 'var(--ink)', fontWeight: 650 }}>{summary}</p>
              {!change && (
                <div className={card.passed === 4 ? 'panel panel-good' : 'panel panel-info'}>
                  <b>The twist</b>{spec.twist[0].toUpperCase() + spec.twist.slice(1)}. {card.passed === 4 ? 'Your design handled it.' : 'If a check failed, see whether this is why.'}
                </div>
              )}
              {!change && record.tries === 1 && card.passed < 4 && spare !== undefined && (
                <div className="panel panel-warn"><b>That cost a week</b>A failed first launch means a week of rework, and the bank's lease still ends 31 January. {spare ? `${spare} days to spare.` : 'No days to spare now.'} Launch again as often as you like: the calendar only counts the first try.{backOnCall.length ? ` ${backOnCall.length > 1 ? 'These levels come' : 'This level comes'} back on call: ${backOnCall.length > 1 ? `${backOnCall.slice(0, -1).join(', ')} and ${backOnCall[backOnCall.length - 1]}` : backOnCall[0]}.` : ''}</div>
              )}
              {card.passed === 4 && !change && onEnding && waiting.length > 0 && (
                <div className="panel panel-warn">
                  <b>The move works. The bank has not signed yet.</b>
                  It signs when all four conditions hold. Still open:
                  <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>{waiting.map(u => (
                    <li key={u.id}><button type="button" className="linkbtn" style={{ minHeight: 0 }} onClick={() => onUnit?.(u.id)}>{u.title}: {u.condition}</button></li>
                  ))}</ul>
                </div>
              )}
              {card.passed === 4 && !change && unit.closing && (
                <div className="stack" style={{ gap: 10 }}>
                  {unit.condition && <span className="chip" data-good="true" style={{ alignSelf: 'flex-start' }}>Bank condition met: {unit.condition}</span>}
                  <Speech who={unit.closing.by} text={unit.closing.text} mood="pleased" />
                </div>
              )}
              <span className="kicker">Every design that could be built, by {spec.oneOff ? 'first-month bill' : 'monthly bill'}</span>
              <div className="chartscroll"><Chart spec={spec} mine={picks} /></div>
              <div className="row small" style={{ gap: 16 }}>
                <span><Dot c="#22915A" /> passes all four <span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 7, background: '#22915A', margin: '0 4px', verticalAlign: -2 }} /> par: the cheapest of those</span>
                <span><span aria-hidden="true" style={{ display: 'inline-block', width: 11, height: 11, borderRadius: 6, border: '2px solid #2F6FEB', background: '#fff', verticalAlign: -1 }} /> works, but over budget or breaks Theo's rule</span>
                <span><Dot c="#77808C" /> late or broken</span>
                <span><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 7, border: '3px solid #16181D', verticalAlign: -2 }} /> yours</span>
              </div>
              <p className="small" style={{ margin: 0 }}>{(base ?? start) ? `You changed ${swaps(spec, (base ?? start)!, picks)} of ${spec.columns.length} parts from your design. ` : ''}{card.par ? 'Par: no design that passes all four costs less. ' : card.passed === 4 ? `Cheaper than ${cheaper} of ${sp.all.length} designs. ` : ''}Your score stays your {change ? 'first try' : 'first launch'}{first ? `: ${first.passed} of 4` : ''}{record.bestPassed > (first?.passed ?? 0) ? `. Your best: ${record.bestPassed} of 4` : ''}.</p>
              {card.hint && !card.par && (hintFor === card
                ? <p className="panel panel-info small" style={{ margin: 0 }}>{card.hint}</p>
                : <button type="button" className="btn btn-quiet" style={{ alignSelf: 'flex-start' }} onClick={() => setHintFor(card)}>Show a money hint</button>)}
              <div className="row">
                {card.passed === 4 && !change && onEnding && !waiting.length && <button type="button" className="btn btn-primary" onClick={onEnding}>Read the sign off</button>}
                {card.passed === 4 && !change && <button type="button" className={onEnding && !waiting.length ? 'btn btn-quiet' : 'btn btn-primary'} onClick={() => setShare(true)}>Share</button>}
                {!card.par && <button type="button" className={card.passed === 4 ? 'btn btn-quiet' : 'btn btn-primary'} onClick={() => { setResult(null); setCard(null); setActive(spec.columns[0].key); setTimeout(() => show(document.querySelector<HTMLElement>('.slot:not([disabled])')), 0); }}>{card.passed === 4 ? 'Go for par' : 'Improve'}</button>}
                <button type="button" className="btn btn-quiet" onClick={onLeave}>Back to the path</button>
              </div>
            </div>
          )}
          <div className="card stack">
            {!card && <MapStrip sim={spec.sim(normalise(spec, picks), null)} />}
            <div className="slots" role="group" aria-label="Parts of the pipeline">
              {spec.columns.map(c => {
                const builtIn = !need.includes(c.key);
                const o = c.options.find(x => x.id === picks[c.key]);
                return (
                  <button key={c.key} type="button" className="slot" data-built={!!o && !builtIn} data-active={active === c.key && !builtIn} data-builtin={builtIn}
                    aria-pressed={active === c.key} disabled={builtIn} onClick={() => setActive(c.key)}>
                    <span className="k">{c.title}</span>
                    <span className="v">{builtIn ? 'Built in' : o ? o.short : 'Choose'}</span>
                  </button>
                );
              })}
            </div>
            {!unusedActive && (
              <div className="opts" role="group" aria-label={col.title} ref={optsRef}>
                {col.options.map(o => (
                  <button key={o.id} type="button" className="opt" aria-pressed={picks[active] === o.id} onClick={() => pick(o.id)}>
                    <span style={{ flex: 1 }}>{o.name}<small>{o.desc}</small></span>
                    <span className="bill" style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>{o.price ?? `$${o.cost.toLocaleString('en-US')}`}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span style={{ fontSize: 17 }}>{spec.oneOff ? 'First-month bill' : 'Monthly bill'} <strong className="bill" style={{ fontSize: 26, marginLeft: 6 }}>{usd(result ? result.v.bill : bill)}</strong></span>
              <button type="button" className={result ? 'btn btn-quiet' : 'btn btn-primary'} ref={launchRef} disabled={!ready} onClick={go}>{record.tries ? 'Launch again' : 'Launch'}</button>
            </div>
          </div>

        </div>
      </div>
      {share && first && <ShareDialog unit={unit} first={first} bill={record.firstBill ?? 0} passing={sp.best.length} total={sp.all.length} par={sp.par} parHit={!!record.par} seat={seat} onClose={() => setShare(false)} />}
    </div>
  );
}

/**
 * While you build, data already runs between parts you have built: one packet on each link whose two ends exist.
 * The build answers each pick on the map; Launch then shows whether the whole design holds.
 */
/**
 * On a phone the map is too tall to pin, so while you pick, a strip of its parts stays in view at the top of the
 * picking card: dashed until built, filled once built. The slots carry the same state for screen readers.
 */
function MapStrip({ sim }: { sim: Sim }) {
  return (
    <div className="mapstrip" aria-hidden="true">
      {sim.nodes.map(n => <span key={n.id} className="sn" data-dashed={n.dashed || undefined}>{n.label}</span>)}
    </div>
  );
}

function building(sim: Sim): Sim {
  const built = new Set(sim.nodes.filter(n => !n.dashed && n.tone !== 'idle').map(n => n.id));
  return { ...sim, edges: sim.edges.map(e => ((e.flow ?? 0) > 0 || !built.has(e.from) || !built.has(e.to) ? e : { ...e, flow: 1, tone: undefined })) };
}

/** Round dollar ticks, about five across the chart. */
function ticks(max: number): number[] {
  const raw = max / 5;
  const step = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000].find(x => x >= raw) ?? 10000;
  const out: number[] = [];
  for (let v = 0; v < max; v += step) out.push(v);
  return out;
}

const Dot = ({ c }: { c: string }) => <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: c, marginRight: 4 }} />;
