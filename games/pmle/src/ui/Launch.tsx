import { NewTerms } from './Look';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeOrder, LaunchEvent, LaunchSpec, Owner, Picks, Unit, Verdict } from '../engine/types';
import { againstPar, broken, complete, impact, eventMonth, eventVerdict, slotOrder, isPar, needed, normalize, ownersOf, parWhy, per, sameDesign, space, swaps, usd, withChange, type Score } from '../engine/launch';
import type { LaunchRecord } from '../engine/game';
import { Diagram } from './Diagram';
import { Artefacts } from './Artefacts';
import { Avatar, cast, Check, RoleFirst, roleFirst } from './Cast';
import { useMotion } from './motion';
import { GridShareDialog, ShareDialog } from './Share';
import { firstLaunch, type GridRow } from '../engine/share';
import { Speech } from './Beats';
import { useFling } from './fling';
import { choose, throwsLocked } from './builder';

/** reveal: par is found, so every dot may name its parts. Before that only the player's own dot does, so the chart never hands over par. */
function Chart({ spec, mine, reveal, labelsOnly }: { spec: LaunchSpec; mine: Picks; reveal: boolean; labelsOnly?: boolean }) {
  const sp = useMemo(() => space(spec), [spec]);
  const lanes = spec.lanes;
  const W = 680, H = 300, L = 150, R = 28, T = 30, B = 34;
  const maxBill = Math.max(...sp.all.map(d => d.v.bill)) + 20;
  const lh = (H - T - B) / lanes.length;
  const x = (b: number) => L + (b / maxBill) * (W - L - R);
  const stacks = new Map<string, number>();
  const dots = sp.all
    .slice()
    .sort((a, b) => Number(a.all) - Number(b.all) || Number(a.works) - Number(b.works))
    .map(d => {
      const lane = lanes.findIndex(l => l.test(d.v));
      // Stacks never cross the budget line: a design under budget spreads left, one over it spreads right.
      const under = d.v.bill <= spec.budget;
      const key = `${lane}-${under}-${Math.round(x(d.v.bill) / 13)}`;
      const k = stacks.get(key) ?? 0;
      stacks.set(key, k + 1);
      const spread = x(d.v.bill) + (under ? -1 : 1) * Math.floor(k / 4) * 11;
      const cx = under ? Math.max(L + 6, Math.min(spread, x(spec.budget) - 6)) : Math.max(spread, x(spec.budget) + 6);
      return { d, cx, cy: T + lane * lh + lh - 12 - (k % 4) * 12, k, mine: sameDesign(d.p, normalize(spec, mine)) };
    });
  const me = dots.find(d => d.mine);
  const names = lanes.map((l, i) => (
    <text key={l.id} x={L - 10} y={T + i * lh + lh / 2 + 4 - (twoLines(l.label).length - 1) * 8} textAnchor="end" fontSize={13} fontWeight={650} fill="#3C4350">
      {twoLines(l.label).map((t, j) => <tspan key={j} x={L - 10} dy={j ? 16 : 0}>{t}</tspan>)}
    </text>
  ));
  // On a phone the chart scrolls sideways; this copy of the row names stays frozen over its left edge, like a frozen
  // column in a sheet. It covers the rows and the bill axis below them, so the budget label above stays in view.
  if (labelsOnly) return <svg className="chartnames" viewBox={`0 0 ${L} ${H}`} aria-hidden="true"><rect y={T - 2} width={L - 4} height={H - T + 2} fill="#FFFFFF" /><line x1={L - 4} x2={L - 4} y1={T - 2} y2={H} stroke="#C9CFD8" strokeWidth={1.5} />{names}</svg>;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="group"
      aria-label={`Every one of the ${sp.all.length} designs by bill and ${spec.laneAxis}. ${sp.best.length} pass every check; par, the best buy of them, costs ${usd(sp.par)}. Yours is ringed.`}>
      {lanes.map((l, i) => (
        <g key={l.id}>
          <line x1={L} x2={W - R} y1={T + (i + 1) * lh} y2={T + (i + 1) * lh} stroke="#E4E8EE" />
          {/* Lane names wrap to two lines inside the gutter, so none is clipped at any width. On a phone the pinned copy shows them. */}
          <g className="lanenames">{names[i]}</g>
        </g>
      ))}
      {ticks(maxBill).map(v => (
        <text key={v} x={v ? x(v) : x(v) - 2} y={H - 10} textAnchor={v ? 'middle' : 'start'} fontSize={13} fill="#5A6270">${v >= 1000 ? `${v / 1000}k` : v}</text>
      ))}
      {dots.map((o, i) => {
        // A hover tip on every dot: its bill and how it did. Passing designs are few, so each one is a tab stop.
        const parts = o.mine || reveal ? spec.columns.map(c => c.options.find(x => x.id === o.d.p[c.key])?.short).filter(Boolean).join(', ') + '. ' : '';
        const text = `${parts}${usd(o.d.v.bill)}${spec.oneOff ? '' : ' a month'}: ${o.d.all ? (isPar(sp, o.d) ? 'par, the best buy that passes every check' : 'passes every check') : o.d.works ? 'works, but fails the budget or a check' : 'late or broken'}${o.mine ? '. Yours' : ''}`;
        const tip = <title>{text}</title>;
        return o.d.all ? <circle key={i} cx={o.cx} cy={o.cy} r={isPar(sp, o.d) ? 7 : 5} fill="#22915A" tabIndex={0} role="img" aria-label={text} className="dotfocus">{tip}</circle>
          // Shape, not only color: passing designs are solid, working ones hollow, broken ones small.
          : o.d.works ? <circle key={i} cx={o.cx} cy={o.cy} r={4.5} fill="#FFFFFF" stroke="#2F6FEB" strokeWidth={2}>{tip}</circle>
          : <circle key={i} cx={o.cx} cy={o.cy} r={3} fill="#868D99">{tip}</circle>;
      })}
      <line data-budget="true" x1={x(spec.budget)} x2={x(spec.budget)} y1={T - 4} y2={H - B} stroke="#334155" strokeWidth={1.5} strokeDasharray="4 4" />
      {/* The budget label sits above the lanes, clear of every dot. */}
      <text x={x(spec.budget)} y={T - 10} textAnchor={x(spec.budget) > W - 90 ? 'end' : 'middle'} fontSize={12} fontWeight={700} fill="#334155">Oskar's budget {usd(spec.budget)}</text>
      {me && <circle data-mine="true" cx={me.cx} cy={me.cy} r={10} fill="none" stroke="#16181D" strokeWidth={3} />}
    </svg>
  );
}

/** The chart's answer in 1 sentence, then how to read it, so nobody has to decode the dots to learn the point. */
function ChartLead({ spec, picks }: { spec: LaunchSpec; picks: Picks }) {
  const sp = useMemo(() => space(spec), [spec]);
  const mine = sp.all.find(d => sameDesign(d.p, normalize(spec, picks)));
  const yours = !mine ? '' : mine.all
    ? (isPar(sp, mine) ? ' Yours is that one.' : ` Yours passes at ${usd(mine.v.bill)}. ${againstPar(spec, sp, mine)}`)
    : ' Yours misses at least 1 check.';
  // When yours is the lowest passing bill, the line above already says what par adds; say it once.
  const why = mine && sp.cheapest && sameDesign(mine.p, sp.cheapest.p) && !isPar(sp, mine) ? null : parWhy(spec, sp);
  return (
    <>
      <p style={{ margin: 0, fontWeight: 650, color: 'var(--ink)' }}>
        {sp.all.length} ways to build it. {sp.best.length} pass every check, and par costs {usd(sp.par)} {per(spec)}.{yours}
      </p>
      {why && <p className="small" style={{ margin: 0, color: 'var(--ink)' }}>{why}</p>}
      <p className="small" style={{ margin: 0 }}>Each dot is 1 way to build it. Left is cheaper; right of the dashed line is over budget. Rows sort them by {spec.laneAxis}.</p>
    </>
  );
}

/**
 * What the design is worth to the business, from the brief's own figures: the loss before, the loss with it, the
 * saving, the cloud bill and the net. The bill alone made a model look pointless next to a $528,000 loss.
 */
export function ImpactCard({ spec, v }: { spec: LaunchSpec; v: Verdict }) {
  const m = impact(spec, v);
  const each = per(spec);
  const row = (k: string, n: string, strong = false) => (
    <tr><th scope="row">{k}</th><td className="num">{strong ? <strong>{n}</strong> : n}</td></tr>
  );
  return (
    <div className="impact stack" style={{ gap: 6 }} data-impact>
      <b>Business impact, {each}</b>
      {m ? (
        <table>
          <tbody>
            {row(`Lost to ${spec.lossWhat ?? 'what the brief prices'}, ${m.without}`, usd(m.none))}
            {row('Lost with your model', usd(m.withModel))}
            {row(m.saved >= 0 ? 'Saved by your model' : 'Lost on top, with your model', usd(Math.abs(m.saved)))}
            {row('Cloud bill', usd(m.bill))}
            {row(m.net >= 0 ? 'Net gain' : 'Net loss', usd(Math.abs(m.net)), true)}
          </tbody>
        </table>
      ) : <p className="small" style={{ margin: 0 }}>This brief puts no price on what the model saves, so the cloud bill, {usd(v.bill)} {each}, is the only money counted.</p>}
      <p className="small" style={{ margin: 0 }}>Not counted: the team that builds and runs it.</p>
    </div>
  );
}

/** The curve a threshold is read off, beside the threshold options, so it can be worked out before a launch. */
export function CurveRows({ spec, picks }: { spec: LaunchSpec; picks: Picks }) {
  const t = spec.curve?.table(picks);
  if (!spec.curve) return null;
  return t ? <Artefacts art={[t]} version={t.title} /> : <p className="small" style={{ margin: 0 }}>{spec.curve.need}</p>;
}

/** On a phone the chart scrolls sideways: when it opens, bring the ringed design to the middle, not $0. */
function ringInView(d: HTMLDetailsElement) {
  if (!d.open) return;
  const box = d.querySelector<HTMLElement>('.chartscroll'); const ring = d.querySelector('[data-mine]');
  if (!box || !ring || box.scrollWidth <= box.clientWidth) return;
  // The frozen names cover the left of the box: center the ring in the part to their right, and keep the budget line
  // in that part too when both fit.
  const frozen = d.querySelector('.chartnames')?.getBoundingClientRect().width ?? 0;
  const b = box.getBoundingClientRect();
  const at = (el: Element) => el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2 - b.left + box.scrollLeft;
  const rx = at(ring), room = b.width - frozen;
  let s = rx - frozen - room / 2;
  const line = d.querySelector('[data-budget]');
  if (line) {
    const bx = at(line);
    // The budget label is centerd on its line and about 120 px wide, so the line keeps 64 px clear on either side.
    const lo = Math.max(rx + 16, bx + 64) - b.width, hi = Math.min(rx - 16, bx - 64) - frozen;
    if (lo <= hi) s = Math.min(hi, Math.max(lo, s));
  }
  box.scrollLeft = Math.max(0, s);
}

export function LaunchScreen({ unit, record, onLaunch, onLeave, seat, change, start, onEnding, waiting = [], onUnit, onDirty, grid }: {
  unit: Unit;
  /** A change order: the same brief with one fact changed, starting from the player's own design. */
  change?: ChangeOrder;
  start?: Picks;
  record: LaunchRecord;
  onLaunch: (p: Picks) => Score;
  onLeave: () => void;
  seat: string | null;
  /** The last unit: after it passes every check, the story ends. */
  onEnding?: () => void;
  /** Bank conditions still open: the ending waits for them. */
  waiting?: Unit[];
  onUnit?: (unitId: string) => void;
  /** Says whether leaving now would lose parts picked for an unlaunched build. */
  onDirty?: (d: 'launch' | null) => void;
  /** Every launch's first try, for the share grid. */
  grid?: GridRow[];
}) {
  const spec = useMemo(() => (change ? withChange(unit.launch, change) : unit.launch), [unit, change]);
  const { reduced, announce } = useMotion();
  const sp = useMemo(() => space(spec), [spec]);
  // The design this screen opened with. Fixed at mount: a launch updates the best design, and that must not move the baseline.
  const [origin] = useState(start);
  const [picks, setPicks] = useState<Picks>(() => Object.fromEntries(spec.columns.map(c => [c.key, origin?.[c.key] ?? null])));
  const shown = useMemo(() => slotOrder(unit.id, spec.columns), [unit.id, spec]);
  const [active, setActive] = useState<string>(shown[0].key);
  const [result, setResult] = useState<Score | null>(null);
  const differs = (base: Picks | null | undefined) => spec.columns.some(c => picks[c.key] !== (base?.[c.key] ?? null));
  const changed = !result && differs(origin) && differs(record.last);
  useEffect(() => { onDirty?.(changed ? 'launch' : null); }, [changed, onDirty]);
  useEffect(() => () => onDirty?.(null), [onDirty]);
  // The last verdict stays beside each owner while the player changes parts, so nobody fixes from memory.
  const [prev, setPrev] = useState<Score | null>(null);
  const [revealed, setRevealed] = useState(0); // checks shown so far, for the load ramp
  const [share, setShare] = useState(false);
  const [shareGrid, setShareGrid] = useState(false);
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
  const [focusTo, setFocusTo] = useState<{ to: 'opts' | 'launch'; n: number; still: boolean } | null>(null);
  useEffect(() => {
    if (!focusTo) return;
    const el = focusTo.to === 'opts' ? optsRef.current?.querySelector<HTMLElement>('button:not([disabled])') : launchRef.current;
    // A tap or click leaves the page where the player put it: they scroll to Launch themselves. A keyboard pick
    // lets focus bring its target into view, so focus is never off screen.
    el?.focus({ preventScroll: focusTo.still });
  }, [focusTo]);
  const resRef = useRef<HTMLParagraphElement>(null);
  const diagRef = useRef<HTMLDivElement>(null);
  // From 1280px the diagram sits beside the parts with room to stand tall (styles.css .launchsplit).
  const [split, setSplit] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(min-width: 1280px)').matches);
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return;
    const m = matchMedia('(min-width: 1280px)');
    const on = () => setSplit(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);

  const pick = (id: string, byPointer: boolean) => {
    setAsking(false);
    const next = choose(picks, active, id);
    // The part already in the slot stays, and a launched result stays with it: only a remove takes a part out.
    if (!next) { announce(`${col.title}: ${col.options.find(o => o.id === id)!.short}, kept.`); return; }
    if (result) { setPrev(result); setResult(null); }
    setPicks(next);
    const open = needed(spec, next);
    const gap = shown.map(c => c.key).find(k => open.includes(k) && !next[k]);
    const chosen = col.options.find(o => o.id === id)!;
    const gapCol = gap ? spec.columns.find(c => c.key === gap) : null;
    announce(`${col.title}: ${chosen.short}. ${gapCol ? `Next: ${gapCol.title}.` : 'Every part is chosen. Ready to launch.'}`);
    if (gap) setActive(gap);
    // The clicked option leaves the page when the next column opens, so focus moves on with it, after the render.
    setFocusTo({ to: gap ? 'opts' : 'launch', n: Date.now(), still: byPointer });
  };

  // Take parts out: one thrown off the board or deleted from its slot, or every part at once. The column opens
  // again, so the player picks its replacement next.
  const [asking, setAsking] = useState(false);
  const slotsRef = useRef<HTMLDivElement>(null);
  const takeOut = (keys: string[], what: string) => {
    const gone = keys.filter(k => picks[k]);
    if (!gone.length) return;
    if (result) { setPrev(result); setResult(null); }
    setPicks({ ...picks, ...Object.fromEntries(gone.map(k => [k, null])) });
    const first = shown.find(c => gone.includes(c.key))!;
    setActive(first.key);
    announce(`${what}. Next: ${first.title}.`);
  };
  const removePart = (key: string) => {
    const c = spec.columns.find(x => x.key === key)!;
    takeOut([key], `${c.options.find(o => o.id === picks[key])?.short ?? c.title} removed`);
  };
  const clearAll = () => {
    setAsking(false);
    takeOut(spec.columns.map(c => c.key), 'Every part removed');
    setTimeout(() => slotsRef.current?.querySelector<HTMLButtonElement>('.slot:not([disabled])')?.focus({ preventScroll: true }), 0);
  };
  const nodeOf = (c: { key: string; node?: string }) => c.node ?? c.key;
  const placed = spec.columns.filter(c => need.includes(c.key) && picks[c.key]);
  const flingDiagram = { ids: placed.map(nodeOf), onFling: (id: string) => {
    const keys = placed.filter(c => nodeOf(c) === id).map(c => c.key);
    if (keys.length === 1) removePart(keys[0]);
    else takeOut(keys, `${keys.map(k => spec.columns.find(c => c.key === k)!.title).join(' and ')} removed`);
  } };
  const throwSlot = useFling(removePart, reduced);
  // A passed launch on screen cannot lose a part to a stray drag. Delete and Clear all still work.
  const locked = throwsLocked(result);

  const going = useRef(false);
  const [arriving, setArriving] = useState(false);
  const go = () => {
    if (going.current) return;
    const r = onLaunch(normalize(spec, picks));
    // Only scored checks can be missed: a check that does not apply to this design is not a miss.
    // The first unit names people role first, "the research scientist (Mirae)"; later units by name.
    const nm = (o: Owner) => (unit.number === 1 ? roleFirst(o) : cast[o].name);
    const missed = r.checks.filter(c => c.scored && !c.ok).map(c => nm(c.owner));
    const unscored = r.checks.filter(c => !c.scored).map(c => nm(c.owner));
    const show = () => {
      going.current = false;
      setArriving(false);
      setResult(r);
      setRevealed(0);
      announce(`${r.passed} of ${r.total} checks passed${missed.length ? `. Missed: ${missed.join(', ')}` : ''}${unscored.length ? `. Not scored yet: ${unscored.join(', ')}` : ''}. ${spec.outcome(r.v)}`);
    };
    // The build is the reward: when the diagram is off screen (a phone, a short window), bring it into view first and
    // start the build once it has arrived, so the player watches the change rather than its end.
    const el = diagRef.current, box = el?.getBoundingClientRect();
    if (el && box && (box.top < 0 || box.bottom > window.innerHeight)) {
      going.current = true;
      setArriving(true);
      el.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      setTimeout(show, reduced ? 0 : 550);
    } else show();
  };
  useEffect(() => {
    if (!result) return;
    if (revealed >= checks.length) {
      // The outcome is the best moment of the unit: bring it into view and put focus on it.
      const t = setTimeout(() => { resRef.current?.focus({ preventScroll: true }); resRef.current?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); }, 0);
      return () => clearTimeout(t);
    }
    if (reduced) { setRevealed(checks.length); return; }
    const t = setTimeout(() => setRevealed(n => n + 1), revealed === 0 ? 700 : 250);
    return () => clearTimeout(t);
  }, [result, revealed, reduced]);

  const checks = ownersOf(spec).map(o => ({ who: o, name: o === 'job' ? cast.job.name : unit.number === 1 ? RoleFirst(o) : `${cast[o].name}, ${cast[o].role}`, text: spec.checks[o]! }));
  // The first launch as judged when it was played, from the record: a later rebalance never changes it.
  const first = firstLaunch(record);
  const cheaper = result ? sp.all.filter(d => d.v.bill > result.v.bill).length : 0;
  const summary = result
    ? result.passed === result.total
      ? result.par
        ? `${usd(result.v.bill)} ${per(spec)}: par. ${sp.best.length} of ${sp.all.length} designs pass every check, and none costs less${parWhy(spec, sp) ? `, counting ${spec.lossWhat}` : ''}.`
        : `Passes every check at ${usd(result.v.bill)}. ${sp.best.length} of ${sp.all.length} designs pass, and par, the best buy, costs ${usd(sp.par)}. Find it.`
      : `${result.passed} of ${result.total} checks at ${usd(result.v.bill)} ${per(spec)}. ${sp.best.length} of ${sp.all.length} designs pass every check. Change a part and launch again.`
    : null;

  const pinned = !(result && revealed >= checks.length);
  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        {/* The X stays beside the title on a phone: the title block shrinks and wraps instead. */}
        <div className="row" style={{ gap: 8, flexWrap: 'nowrap', flex: '1 1 260px', minWidth: 0 }}>
          <button type="button" className="iconbtn" aria-label="Leave the launch" onClick={onLeave}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <div style={{ minWidth: 0 }}>
            <div className="small" style={{ fontWeight: 650 }}>{unit.title} · {change ? 'Change order' : 'Launch'}</div>
            <h1 className="h2" ref={h1} tabIndex={-1}>{change ? 'One fact changed. Fix your design.' : 'Build the whole system, from blank'}</h1>
          </div>
        </div>
        {first && <span className="chip">Best: {Math.max(record.bestPassed, first.passed)} of {first.total} checks{record.bestPassed > first.passed ? ` · ${change ? 'first try' : 'first launch'} ${first.passed}` : ''}</span>}
      </div>

      <div className="play launchplay">
        <aside className="card stack" style={{ order: 0 }}>
          <span className="kicker">{spec.kicker}</span>
          {change ? (
            <div className="check" style={{ background: 'var(--blue-surface)' }}>
              <Avatar who={change.by} size={32} />
              <div><div className="small" style={{ fontWeight: 650 }}>{cast[change.by].name}, {cast[change.by].role}</div><div style={{ fontSize: 15, lineHeight: '22px', fontWeight: 650 }}>{change.text}</div>{change.still && <div className="small" data-still style={{ marginTop: 4, color: 'var(--ink)' }}>{change.still}</div>}</div>
            </div>
          ) : <span className="chip chip-wrap" style={{ alignSelf: 'flex-start' }}>{record.tries ? `Twist: ${spec.twist}` : 'One fact here changes an answer from the levels'}</span>}
          {spec.teach?.length ? <NewTerms looks={spec.teach} /> : null}
          {spec.recap && !change && <p className="lead">{spec.recap}</p>}
          <p className="lead" style={{ color: 'var(--ink)' }}>{spec.brief}</p>
          <div className="stack" style={{ gap: 8 }}>
            {checks.map((c, i) => {
              const shown = result && revealed > i;
              const r = result?.checks[i];
              return (
                <div key={c.who} className="check" data-ok={shown && r!.scored ? String(r!.ok) : undefined}>
                  <Avatar who={c.who} size={40} mood={shown && r!.scored ? (r!.ok ? 'pleased' : 'worried') : 'calm'} />
                  <div style={{ flex: 1 }}>
                    <div className="small" style={{ fontWeight: 650 }}>{c.name}</div>
                    <div style={{ fontSize: 15, lineHeight: '22px', fontWeight: 650 }}>{c.text}</div>
                    {shown && <div className="why" style={{ animation: 'fade 250ms both' }}>{!r!.scored && <strong>Not scored. </strong>}{r!.why}</div>}
                    {!result && prev?.checks[i] && <div className="why lastwhy"><strong>Last launch, {prev.checks[i].scored ? (prev.checks[i].ok ? 'passed' : 'missed') : 'not scored'}:</strong> {prev.checks[i].why}</div>}
                  </div>
                  {shown && r!.scored && <Check ok={r!.ok} />}
                </div>
              );
            })}
          </div>
          <p className="small" style={{ margin: 0 }}>Bills come from the game's price model, scaled for Tycho. Their order is right; the dollar amounts are not quotes.</p>
        </aside>

        <div className="stack launchsplit">
          {/* On a narrow screen the diagram stays pinned while parts are picked below it; on a wide one they sit side by side. */}
          {/* The diagram stays pinned while the build plays, so a phone watches the change; it unpins once every check is read. On a wide screen the result takes a full row under both, so nothing else moves. */}
          <div ref={diagRef} className={pinned ? 'launchdiag launchpin' : 'launchdiag'} style={{ scrollMarginTop: 8 }}>
            {/* Under 1280px the pin caps its height, so the parts stay in a row and scroll sideways rather than stack and shrink. */}
            <Diagram sim={spec.sim(normalize(spec, picks), result?.v ?? null)} label={spec.diagramLabel} version={result ? `r${record.tries}` : 'build'} fling={arriving || locked ? undefined : flingDiagram} across={pinned && !split} />
          </div>
          {result && revealed >= checks.length && (
            <div className="card stack launchresult" style={{ animation: 'rise 250ms both' }}>
              <p className="h1" ref={resRef} tabIndex={-1} style={{ fontSize: 'clamp(24px, 2.2vw, 30px)', outline: 'none', scrollMarginTop: 16 }}>{spec.outcome(result.v)}</p>
              <p className="lead" style={{ color: 'var(--ink)', fontWeight: 650 }}>{summary}</p>
              <ImpactCard spec={spec} v={result.v} />
              {/* On a phone the cast sits far above, so their verdicts repeat here, one line each. */}
              <ul className="phoneverdicts" aria-hidden="true">
                {result.checks.map((r, i) => (
                  <li key={checks[i].who} data-ok={r.scored ? String(r.ok) : undefined}>{r.scored ? <Check ok={r.ok} size={18} /> : <span style={{ width: 18 }} />} <span><strong>{checks[i].name}:</strong> {r.scored ? r.why : 'not scored'}</span></li>
                ))}
              </ul>
              {!change && unit.event && <EventCard key={`ev-${record.tries}`} unit={unit} spec={spec} ev={unit.event} launched={normalize(spec, picks)} />}
              {!change && !unit.event && (
                <div className={result.passed === result.total ? 'panel panel-good' : 'panel panel-info'}>
                  <b>The twist</b>{spec.twist[0].toUpperCase() + spec.twist.slice(1)}. {result.passed === result.total ? 'Your design handled it.' : 'If a check failed, see whether this is why.'}
                </div>
              )}
              {result.passed === result.total && !change && onEnding && waiting.length > 0 && (
                <div className="panel panel-warn">
                  <b>It holds. The review is not signed yet.</b>
                  The board signs when every model holds. Still open:
                  <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>{waiting.map(u => (
                    <li key={u.id}><button type="button" className="linkbtn" style={{ minHeight: 0 }} onClick={() => onUnit?.(u.id)}>{u.title}: {u.condition}</button></li>
                  ))}</ul>
                </div>
              )}
              {result.passed === result.total && !change && unit.closing && (
                <div className="stack" style={{ gap: 10 }}>
                  {unit.condition && <span className="chip chip-wrap" data-good="true" style={{ alignSelf: 'flex-start' }}>Review condition met: {unit.condition}</span>}
                  <Speech who={unit.closing.by} text={unit.closing.text} first={unit.number === 1} />
                </div>
              )}
              <p className="small" style={{ margin: 0 }}>{origin ? `You changed ${swaps(spec, origin, picks)} of ${spec.columns.length} parts from your design. ` : ''}{result.par ? `Par: no design that passes every check costs less${parWhy(spec, sp) ? `, counting ${spec.lossWhat}` : ''}. ` : result.passed === result.total ? `Cheaper than ${cheaper} of ${sp.all.length} designs. ` : ''}{first ? `Your best: ${Math.max(record.bestPassed, first.passed)} of ${first.total} checks. ${change ? 'First try' : 'First launch'}: ${first.passed}. Every launch teaches; try parts freely.` : ''}</p>
              {result.hint && !result.par && (hintFor === result
                ? <p className="panel panel-info small" style={{ margin: 0 }}>{result.hint}</p>
                : <button type="button" className="btn btn-quiet" style={{ alignSelf: 'flex-start' }} onClick={() => setHintFor(result)}>Show a money hint</button>)}
              <div className="row">
                {result.passed === result.total && !change && onEnding && !waiting.length && <button type="button" className="btn btn-primary" onClick={onEnding}>Read the sign off</button>}
                {result.passed === result.total && !change && <button type="button" className="btn btn-quiet" onClick={() => setShare(true)}>Share this launch</button>}
                {!change && grid && <button type="button" className="btn btn-quiet" onClick={() => setShareGrid(true)}>Share your grid</button>}
                {!result.par && <button type="button" className={result.passed === result.total ? 'btn btn-quiet' : 'btn btn-primary'} onClick={() => { setPrev(result); setResult(null); setActive(shown[0].key); setTimeout(() => (document.querySelector<HTMLButtonElement>('.slots .slot[aria-pressed="true"]:not([disabled])') ?? document.querySelector<HTMLButtonElement>('.slots .slot:not([disabled])'))?.focus(), 0); }}>{result.passed === result.total ? 'Go for par' : 'Improve'}</button>}
                {/* After a pass the next unit is on the path, so that is the way on. */}
                <button type="button" className={result.passed === result.total && !(onEnding && !waiting.length) ? 'btn btn-primary' : 'btn btn-quiet'} onClick={onLeave}>Back to the path</button>
              </div>
              {/* On a phone the chart folds away, so the parts to change stay near the result. */}
              <details className="designs" open={wideScreen()} onToggle={e => ringInView(e.currentTarget)}>
              <summary className="kicker">Every design that could be built, by {spec.oneOff ? 'first month bill' : 'monthly bill'}</summary>
              <ChartLead spec={spec} picks={picks} />
              <p className="small swipehint">Swipe the chart sideways: designs over the budget sit to the right.</p>
              <div className="chartwrap">
                <div className="chartscroll" tabIndex={0} role="region" aria-label="Chart of every design, scrolls sideways"><Chart spec={spec} mine={picks} reveal={record.par || !!result?.par} /></div>
                <Chart spec={spec} mine={picks} reveal={false} labelsOnly />
              </div>
              <div className="row small" style={{ gap: 16 }}>
                <span><Dot c="#22915A" /> passes every check <span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 7, background: '#22915A', margin: '0 4px', verticalAlign: -2 }} /> par: the best buy of those, bill plus the losses the brief prices</span>
                <span><span aria-hidden="true" style={{ display: 'inline-block', width: 11, height: 11, borderRadius: 6, border: '2px solid #2F6FEB', background: '#fff', verticalAlign: -1 }} /> works, but over budget{ownersOf(spec).includes('risk') ? ` or fails ${cast.risk.name}'s check` : ''}</span>
                <span><Dot c="#868D99" /> fails a check</span>
                <span><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 7, border: '3px solid #16181D', verticalAlign: -2 }} /> yours</span>
              </div>
              </details>
            </div>
          )}
          <div className="card stack">
            <div className="slots" role="group" aria-label="Parts of the pipeline" ref={slotsRef}>
              {shown.map(c => {
                const builtIn = !need.includes(c.key);
                const o = c.options.find(x => x.id === picks[c.key]);
                const placedHere = !!o && !builtIn && !arriving;
                return (
                  <button key={c.key} type="button" className={placedHere && !locked ? 'slot flingable' : 'slot'} data-built={!!o && !builtIn} data-active={active === c.key && !builtIn} data-builtin={builtIn}
                    aria-pressed={active === c.key} disabled={builtIn} onClick={() => setActive(c.key)}
                    aria-keyshortcuts={placedHere ? 'Delete' : undefined} title={placedHere ? (locked ? 'Press Delete to remove' : 'Throw sideways or press Delete to remove') : undefined}
                    {...(placedHere ? (locked ? { onKeyDown: throwSlot(c.key).onKeyDown } : throwSlot(c.key)) : {})}>
                    <span className="k">{c.title}</span>
                    <span className="v">{builtIn ? 'Built in' : o ? o.short : 'Choose'}</span>
                  </button>
                );
              })}
            </div>
            {!unusedActive && spec.curve?.column === active && <CurveRows spec={spec} picks={picks} />}
            {!unusedActive && (
              <div className="opts" role="group" aria-label={col.title} ref={optsRef}>
                {col.options.map(o => (
                  <button key={o.id} type="button" className="opt" aria-pressed={picks[active] === o.id} onClick={e => pick(o.id, e.detail > 0)}>
                    <span style={{ flex: 1 }}>{o.name}<small>{o.desc}</small></span>
                    <span className="bill" style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>${o.cost.toLocaleString('en-US')}</span>
                  </button>
                ))}
              </div>
            )}
            {placed.length > 0 && !arriving && (
              <div className="row clearall" style={{ gap: 8 }}>
                {asking ? (
                  <>
                    <span style={{ fontWeight: 650 }}>Clear every part and start over?</span>
                    <button type="button" className="btn btn-quiet btn-small" onClick={clearAll}>Yes, clear all</button>
                    <button type="button" className="btn btn-quiet btn-small" autoFocus onClick={() => setAsking(false)}>No, keep them</button>
                  </>
                ) : (
                  <>
                    <button type="button" className="btn btn-quiet btn-small" onClick={() => setAsking(true)}>Clear all</button>
                    <span className="small">{locked ? 'Your design passed, so a drag moves nothing. Press Delete on a part to remove just that one.' : 'Throw a part sideways, or press Delete on it, to remove just that one.'}</span>
                  </>
                )}
              </div>
            )}
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span style={{ fontSize: 17 }}>{spec.oneOff ? 'First month bill' : 'Monthly bill'} <strong className="bill" style={{ fontSize: 26, marginLeft: 6 }}>{usd(result ? result.v.bill : bill)}</strong> <span className="small" style={{ marginLeft: 6 }}>budget {usd(spec.budget)}</span></span>
              <button type="button" className={result ? 'btn btn-quiet' : 'btn btn-primary'} ref={launchRef} disabled={!ready || arriving} onClick={go}>{prev || result ? 'Launch again' : 'Launch'}</button>
            </div>
          </div>

        </div>
      </div>
      {shareGrid && grid && <GridShareDialog rows={grid} onClose={() => setShareGrid(false)} />}
      {share && first && <ShareDialog unit={unit} first={first} bill={record.firstBill ?? 0} passing={sp.best.length} total={sp.all.length} par={record.parBill ?? sp.par} parHit={!!record.par} seat={seat} onClose={() => setShare(false)} />}
    </div>
  );
}

/**
 * The mid-month event: the world breaks part of the launched build. The player may swap one part for a one-off fee,
 * or keep the build and take the loss. Nothing here is saved or gates progress: it is a what if on the launched design.
 */
function EventCard({ unit, spec, ev, launched }: { unit: Unit; spec: LaunchSpec; ev: LaunchEvent; launched: Picks }) {
  const { announce } = useMotion();
  const es = useMemo(() => withChange(spec, ev), [spec, ev]);
  const hit = useMemo(() => broken(spec, ev, launched), [spec, ev, launched]);
  const keep = useMemo(() => eventMonth(spec, ev, launched), [spec, ev, launched]);
  const [col, setCol] = useState<string | null>(null);
  const [opt, setOpt] = useState<string | null>(null);
  const [ran, setRan] = useState<'keep' | 'swap' | null>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const used = needed(spec, launched);
  const swap = col && opt && opt !== launched[col] ? { key: col, id: opt } : null;
  const after = ran === 'swap' && swap ? eventMonth(spec, ev, launched, swap) : ran ? keep : null;
  const nm = (o: Owner) => (o === 'job' ? cast.job.name : `${cast[o].name}, ${cast[o].role}`);
  const money = (m: ReturnType<typeof eventMonth>) => {
    const parts = [`bill ${usd(m.score.v.bill)}`];
    if (m.fee) parts.push(`swap fee ${usd(m.fee)}`);
    if (spec.lossWhat || es.lossWhat) parts.push(`${usd(m.score.v.loss ?? 0)} lost to ${es.lossWhat ?? spec.lossWhat}`);
    return parts.length > 1 ? `${parts.join(' + ')} = ${usd(m.month)}` : usd(m.month);
  };
  const run = (how: 'keep' | 'swap') => {
    setRan(how);
    const m = how === 'swap' && swap ? eventMonth(spec, ev, launched, swap) : keep;
    announce(`${m.score.passed} of ${m.score.total} checks for the rest of the month. This month: ${money(m)}.`);
    setTimeout(() => outRef.current?.focus({ preventScroll: false }), 0);
  };
  const c = col ? spec.columns.find(x => x.key === col)! : null;
  return (
    <div className="panel panel-warn stack" style={{ gap: 10 }} data-event={ev.id}>
      <b>Mid-month event · {ev.when}</b>
      <div className="check" style={{ background: 'transparent', padding: 0 }}>
        <Avatar who={ev.by} size={32} />
        <div style={{ fontWeight: 650 }}>{ev.text}</div>
      </div>
      {hit.length
        ? <p style={{ margin: 0 }}><strong>It breaks your build.</strong> {hit.map(o => `${nm(o)}: ${keep.score.checks.find(x => x.owner === o)!.why}`).join(' ')}</p>
        : <p style={{ margin: 0 }}><strong>{(keep.score.v.loss ?? 0) > 0 && (es.lossWhat ?? spec.lossWhat) ?'Your build passes every check, but it still costs money.' : 'Your build rides it out.'}</strong> {keep.score.checks.find(x => x.owner === ev.by)?.why ?? ''}</p>}
      {!ran && (
        <>
          <p className="small" style={{ margin: 0 }}>You may swap one part. It costs {usd(ev.fee)} once: {ev.feeWhy}. Or keep the build and take what the event costs. Either way the launch counts as it is.</p>
          <div className="slots" role="group" aria-label="Part to swap">
            {slotOrder(unit.id, spec.columns).filter(x => used.includes(x.key)).map(x => (
              <button key={x.key} type="button" className="slot" aria-pressed={col === x.key} data-active={col === x.key} onClick={() => { setCol(x.key); setOpt(launched[x.key] ?? null); }}>
                <span className="k">{x.title}</span><span className="v">{x.options.find(o => o.id === launched[x.key])?.short}</span>
              </button>
            ))}
          </div>
          {c && (
            <div className="opts" role="group" aria-label={`Swap ${c.title} for`}>
              {c.options.map(o => (
                <button key={o.id} type="button" className="opt" aria-pressed={opt === o.id} onClick={() => setOpt(o.id)}>
                  <span style={{ flex: 1 }}>{o.name}{o.id === launched[c.key] ? <small>Yours now</small> : <small>{o.desc}</small>}</span>
                  <span className="bill" style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>{usd(o.cost)}</span>
                </button>
              ))}
            </div>
          )}
          <div className="row">
            <button type="button" className="btn btn-primary" disabled={!swap} onClick={() => run('swap')}>{swap ? `Swap to ${c!.options.find(o => o.id === swap.id)!.short}, ${usd(ev.fee)} fee` : 'Pick 1 part to swap'}</button>
            <button type="button" className="btn btn-quiet" onClick={() => run('keep')}>Keep my build, take the loss</button>
          </div>
        </>
      )}
      {after && (
        <div className="stack" style={{ gap: 8 }} ref={outRef} tabIndex={-1}>
          <p style={{ margin: 0, fontWeight: 650 }}>The rest of the month: {after.score.passed} of {after.score.total} checks. This month: {money(after)}.</p>
          {ran === 'swap' && <p className="small" style={{ margin: 0 }}>Keeping your build instead: {keep.score.passed} of {keep.score.total} checks, {money(keep)}.</p>}
          <p style={{ margin: 0 }} data-verdict>{eventVerdict(spec, ev, launched, after)}</p>
          <ul className="stack" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 6 }}>
            {after.score.checks.map(r => (
              <li key={r.owner} className="row" style={{ gap: 8, alignItems: 'flex-start', flexWrap: 'nowrap' }} data-ok={r.scored ? String(r.ok) : undefined}>
                {r.scored ? <Check ok={r.ok} size={18} /> : <span style={{ width: 18 }} />}
                <span><strong>{unit.number === 1 ? roleFirst(r.owner) : nm(r.owner)}:</strong> {r.scored ? r.why : 'not scored'}</span>
              </li>
            ))}
          </ul>
          <details className="designs" open={wideScreen()} onToggle={e => ringInView(e.currentTarget)}>
            <summary className="kicker">Every design under the event</summary>
            <ChartLead spec={es} picks={after.picks} />
            <div className="chartwrap">
              <div className="chartscroll" tabIndex={0} role="region" aria-label="Chart of every design under the event, scrolls sideways"><Chart spec={es} mine={after.picks} reveal={false} /></div>
              <Chart spec={es} mine={after.picks} reveal={false} labelsOnly />
            </div>
          </details>
          <div className="row">
            <button type="button" className="btn btn-quiet" onClick={() => { setRan(null); setCol(null); setOpt(null); }}>Try the event again</button>
          </div>
          <p className="small" style={{ margin: 0 }}>The event is a what if. Your launch and your path stay as they are.</p>
        </div>
      )}
    </div>
  );
}

const wideScreen = () => typeof matchMedia === 'undefined' || matchMedia('(min-width: 720px)').matches;

/** Split a lane name into at most two lines, at the break that makes the longer line shortest. */
function twoLines(label: string): string[] {
  if (label.length <= 18) return [label];
  const words = label.split(' ');
  let best = [label], worst = Infinity;
  for (let k = 1; k < words.length; k++) {
    const a = words.slice(0, k).join(' '), b = words.slice(k).join(' ');
    if (Math.max(a.length, b.length) < worst) { worst = Math.max(a.length, b.length); best = [a, b]; }
  }
  return best;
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
