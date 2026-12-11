import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeOrder, LaunchSpec, Picks, Unit } from '../engine/types';
import { complete, needed, normalise, ownersOf, per, place, sameDesign, score, space, swaps, usd, withChange, type Score } from '../engine/launch';
import type { LaunchRecord } from '../engine/game';
import { Diagram } from './Diagram';
import { Avatar, cast, Check } from './Cast';
import { useMotion } from './motion';
import { ShareDialog } from './Share';

function Chart({ spec, mine }: { spec: LaunchSpec; mine: Picks }) {
  const sp = useMemo(() => space(spec), [spec]);
  const lanes = spec.lanes;
  // Lane labels sit above each lane, so no label is ever cut by a margin, whatever its length.
  // The budget label has its own band on top, clear of every dot.
  const W = 680, L = 16, R = 16, T = 26, B = 34, lh = 76;
  const H = T + B + lanes.length * lh;
  const maxBill = Math.max(...sp.all.map(d => d.v.bill)) + 20;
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
      // A full stack grows sideways: rightwards, or leftwards when it would run past the edge.
      const col = Math.floor(k / 4) * 11, bx = x(d.v.bill);
      return { d, cx: bx + col > W - R - 6 ? bx - col : bx + col, cy: T + lane * lh + lh - 12 - (k % 4) * 12, k, mine: sameDesign(d.p, normalise(spec, mine)) };
    });
  const me = dots.find(d => d.mine);
  // The dots land left to right, cheapest first, and your ring last (docs/motion.md, launch dot strip).
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img"
      aria-label={`Every one of the ${sp.all.length} designs by bill and ${spec.laneAxis}. ${sp.best.length} pass every check; the cheapest of them, par, costs ${usd(sp.par)}. Yours is ringed.`}>
      <line x1={x(spec.budget)} x2={x(spec.budget)} y1={T - 6} y2={H - B} stroke="#6E3A93" strokeWidth={1.5} strokeDasharray="4 4" />
      {lanes.map((l, i) => (
        <g key={l.id}>
          <line x1={L} x2={W - R} y1={T + (i + 1) * lh} y2={T + (i + 1) * lh} stroke="#E4E8EE" />
          <text x={L} y={T + i * lh + 15} fontSize={13} fontWeight={650} fill="#3C4350" stroke="#fff" strokeWidth={4} paintOrder="stroke">{l.label}</text>
        </g>
      ))}
      {ticks(maxBill).map(v => (
        <text key={v} x={x(v)} y={H - 10} textAnchor="middle" fontSize={13} fill="#5A6270">${v >= 1000 ? `${v / 1000}k` : v}</text>
      ))}
      {dots.map((o, i) => (
        <circle key={i} className="dot" style={{ animationDelay: `${Math.round(((o.cx - L) / (W - L - R)) * 500)}ms` }} cx={o.cx} cy={o.cy} r={o.d.all4 && o.d.v.bill === sp.par ? 7 : 5} fill={o.d.all4 ? '#22915A' : o.d.works ? '#8FB4F5' : '#D5DAE1'} />
      ))}
      <text x={x(spec.budget) + (x(spec.budget) > W / 2 ? -6 : 6)} y={14} textAnchor={x(spec.budget) > W / 2 ? 'end' : 'start'} fontSize={12} fontWeight={700} fill="#6E3A93">Bea's budget</text>
      {me && <circle className="ring" cx={me.cx} cy={me.cy} r={10} fill="none" stroke="#16181D" strokeWidth={3} />}
    </svg>
  );
}

export function LaunchScreen({ unit, record, onLaunch, onLeave, change, start }: {
  unit: Unit;
  /** A change order: the same brief with one fact changed, starting from the player's own design. */
  change?: ChangeOrder;
  start?: Picks;
  record: LaunchRecord;
  onLaunch: (p: Picks) => Score;
  onLeave: () => void;
}) {
  const spec = useMemo(() => (change ? withChange(unit.launch, change) : unit.launch), [unit, change]);
  const { reduced, announce } = useMotion();
  const sp = useMemo(() => space(spec), [spec]);
  const total = ownersOf(spec).length;
  const every = everyOf(total);
  // The unit's own start parts only seed a fresh launch, never a change order or a design the player already made.
  const seed = change || start ? start : spec.start;
  // The design the player came in with, kept as it was: after a launch, record.last is the new design.
  const [from] = useState(start);
  const [picks, setPicks] = useState<Picks>(() => Object.fromEntries(spec.columns.map(c => [c.key, seed?.[c.key] ?? null])));
  const [active, setActive] = useState<string>(() => spec.columns.find(c => !seed?.[c.key])?.key ?? spec.columns[0].key);
  const [result, setResult] = useState<Score | null>(null);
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

  const pick = (id: string) => {
    if (result) setResult(null);
    const next = place(picks, active, id);
    setPicks(next);
    const gap = needed(spec, next).find(k => !next[k]);
    if (gap) setActive(gap);
  };

  const go = () => {
    const r = onLaunch(normalise(spec, picks));
    setResult(r);
    setRevealed(0);
    const missed = r.owners.filter((_, i) => !r.marks[i]).map(o => cast[o].name);
    announce(`${r.passed} of ${r.total} checks passed${missed.length ? `. Missed: ${missed.join(', ')}` : ''}. ${spec.outcome(r.v)}`);
  };
  useEffect(() => {
    if (!result) return;
    if (reduced) { setRevealed(total); return; }
    if (revealed >= total) return;
    const t = setTimeout(() => setRevealed(n => n + 1), revealed === 0 ? 700 : 250);
    return () => clearTimeout(t);
  }, [result, revealed, reduced]);

  const checks = ownersOf(spec).map(o => ({ who: o, name: `${cast[o].name}, ${cast[o].role}`, text: spec.checks[o]! }));
  const first = record.first ? score(spec, sp, record.first) : null;
  const cheaper = result ? sp.all.filter(d => d.v.bill > result.v.bill).length : 0;
  const summary = result
    ? result.passed === total
      ? result.par
        ? `${usd(result.v.bill)} ${per(spec)}: par. ${sp.best.length} of ${sp.all.length} designs pass ${every}, and none costs less.`
        : `Passes ${every} at ${usd(result.v.bill)}. ${sp.best.length} of ${sp.all.length} designs pass, and one costs ${usd(sp.par)}. That is par: find it.`
      : `${result.passed} of ${total} checks at ${usd(result.v.bill)} ${per(spec)}. ${sp.best.length} of ${sp.all.length} designs pass ${every}. Change a part and launch again.`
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
            <h1 className="h2" ref={h1} tabIndex={-1}>{change ? 'One fact changed. Fix your design.' : 'Pick one part for each step.'}</h1>
          </div>
        </div>
        {first && <span className="chip">{change ? 'First try' : 'First launch'}: {first.passed} of {total}{record.bestPassed > first.passed ? ` · Best: ${record.bestPassed} of ${total}` : ''}</span>}
      </div>

      <div className="play launchplay">
        <aside className="card stack" style={{ order: 0 }}>
          <span className="kicker">{spec.kicker}</span>
          {change ? (
            <div className="check" style={{ background: 'var(--blue-surface)' }}>
              <Avatar who={change.by} size={40} mood="worried" />
              <div><div className="small" style={{ fontWeight: 650 }}>{cast[change.by].name}, {cast[change.by].role}</div><div style={{ fontSize: 15, lineHeight: '22px', fontWeight: 650 }}>{change.text}</div></div>
            </div>
          ) : <span className="chip" style={{ alignSelf: 'flex-start' }}>Twist: {spec.twist}</span>}
          <p className="lead" style={{ color: 'var(--ink)' }}>{spec.brief}</p>
          <div className="stack" style={{ gap: 8 }}>
            {checks.map((c, i) => {
              const shown = result && revealed > i;
              return (
                <div key={c.who} className="check" data-ok={shown && (c.who !== 'bea' || result!.costScored) ? String(result!.marks[i]) : undefined}>
                  <Avatar who={c.who} size={40} mood={shown && (c.who !== 'bea' || result!.costScored) ? (result!.marks[i] ? 'pleased' : 'worried') : 'calm'} />
                  <div style={{ flex: 1 }}>
                    <div className="small" style={{ fontWeight: 650 }}>{c.name}</div>
                    <div style={{ fontSize: 15, lineHeight: '22px', fontWeight: 650 }}>{c.text}</div>
                    {shown && (() => {
                      // A failing mark lists every reason; two or more read as a list, not one long paragraph.
                      const parts = result!.marks[i] || c.who === 'bea' ? [] : result!.whys[i].split(/(?<=\.)\s+(?=[A-Z])/);
                      return parts.length > 1
                        ? <ul className="why whys" style={{ animation: 'fade 250ms both' }}>{parts.map((p, k) => <li key={k}>{p}</li>)}</ul>
                        : <div className="why" style={{ animation: 'fade 250ms both' }}>{result!.whys[i]}</div>;
                    })()}
                  </div>
                  {shown && (c.who !== 'bea' || result!.costScored ? <Check ok={result!.marks[i]} /> : <span className="small" style={{ fontWeight: 650 }}>Not scored</span>)}
                </div>
              );
            })}
          </div>
          <p className="small" style={{ margin: 0 }}>Bills come from the game's price model, scaled for Tycho. Their order is right; the dollar amounts are not quotes.</p>
        </aside>

        <div className="stack">
          <div className="launchdiag"><Diagram sim={spec.sim(normalise(spec, picks), result?.v ?? null)} label={`${spec.diagramLabel.replace(/ Dashed parts are not picked yet\.$/, '')} ${spec.columns.map(c => `${c.title}: ${c.options.find(o => o.id === picks[c.key])?.short ?? 'not picked yet'}`).join('. ')}.`} version={result ? `r${record.tries}` : 'build'} /></div>
          <div className="card stack">
            <div className="slots" role="group" aria-label="Parts of the pipeline">
              {spec.columns.map(c => {
                const builtIn = !need.includes(c.key);
                const o = c.options.find(x => x.id === picks[c.key]);
                return (
                  <button key={c.key} type="button" className="slot" data-built={!!o && !builtIn} data-active={active === c.key && !builtIn} data-builtin={builtIn}
                    aria-pressed={active === c.key} disabled={builtIn} onClick={() => setActive(c.key)}
                    aria-label={`${c.title}: ${builtIn ? 'built in' : o ? o.short : 'not chosen yet'}${!change && !record.tries && spec.start?.[c.key] && spec.start[c.key] === picks[c.key] ? ', already in place' : ''}`}>
                    <span className="k">{c.title}</span>
                    <span className="v">{builtIn ? 'Built in' : o ? o.short : 'Choose'}</span>
                    {!change && !record.tries && spec.start?.[c.key] && spec.start[c.key] === picks[c.key] && <span className="sr">, already in place</span>}
                  </button>
                );
              })}
            </div>
            {!unusedActive && (<>
              {!change && !result && spec.asks?.[active] && <div className="panel panel-info"><b>Ask yourself</b>{spec.asks[active]}</div>}
              <div className="opts" role="group" aria-label={col.title}>
                {col.options.map(o => (
                  <button key={o.id} type="button" className="opt" aria-pressed={picks[active] === o.id} onClick={() => pick(o.id)}
                    aria-label={`${o.name}, ${usd(o.cost)}`} aria-describedby={`opt-${active}-${o.id}`}>
                    <span style={{ flex: 1 }}>{o.name}<small id={`opt-${active}-${o.id}`}>{o.desc}</small></span>
                    <span className="bill" style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>${o.cost.toLocaleString('en-US')}</span>
                  </button>
                ))}
              </div>
            </>)}
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span style={{ fontSize: 17 }}>{spec.oneOff ? 'First-month bill' : 'Monthly bill'} <strong className="bill" style={{ fontSize: 26, marginLeft: 6 }}>{usd(result ? result.v.bill : bill)}</strong></span>
              <button type="button" className="btn btn-primary" disabled={!ready} onClick={go}>{record.tries ? 'Launch again' : 'Launch'}</button>
            </div>
          </div>

          {result && revealed >= total && (
            <div className="card stack" style={{ animation: 'rise 250ms both' }}>
              <span className="kicker">Every design that could be built, by {spec.oneOff ? 'first-month bill' : 'monthly bill'}</span>
              <p className="h2">{summary}</p>
              <div className="chartscroll"><Chart spec={spec} mine={picks} /></div>
              <div className="row small" style={{ gap: 16 }}>
                <span><Dot c="#22915A" /> passes {every} <span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 7, background: '#22915A', margin: '0 4px', verticalAlign: -2 }} /> par: the cheapest of those</span>
                <span><Dot c="#8FB4F5" /> right and on time, but misses another check</span>
                <span><Dot c="#D5DAE1" /> wrong or late</span>
                <span><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 7, border: '3px solid #16181D', verticalAlign: -2 }} /> yours</span>
              </div>
              <p className="small" style={{ margin: 0 }}>{from ? `You changed ${swaps(spec, from, picks)} of ${spec.columns.length} parts from your design. ` : ''}{result.par ? `Par: no design that passes ${every} costs less. ` : result.passed === total ? `Cheaper than ${cheaper} of ${sp.all.length} designs. ` : ''}Your score stays your {change ? 'first try' : 'first launch'}{first ? `: ${first.passed} of ${total}` : ''}{record.bestPassed > (first?.passed ?? 0) ? `. Your best: ${record.bestPassed} of ${total}` : ''}.</p>
              {result.hint && !result.par && (hintFor === result
                ? <p className="panel panel-info small" style={{ margin: 0 }}>{result.hint}</p>
                : <button type="button" className="btn btn-quiet" style={{ alignSelf: 'flex-start' }} onClick={() => setHintFor(result)}>Show a money hint</button>)}
              <div className="row">
                {/* The next step leads; sharing is there, never first. */}
                {!result.par && <button type="button" className="btn btn-primary" onClick={() => { setResult(null); setActive(spec.columns[0].key); }}>{result.passed === total ? 'Go for par' : 'Improve'}</button>}
                <button type="button" className={result.par ? 'btn btn-primary' : 'btn btn-quiet'} onClick={onLeave}>Back to the path</button>
                {result.passed === total && !change && <button type="button" className="btn btn-quiet" onClick={() => setShare(true)}>Share</button>}
              </div>
            </div>
          )}
        </div>
      </div>
      {share && first && <ShareDialog unit={unit} first={first} bill={record.firstBill ?? 0} passing={sp.best.length} total={sp.all.length} par={sp.par} parHit={!!record.par} onClose={() => setShare(false)} />}
    </div>
  );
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

/** "all four", said the way the checks are counted on this launch. */
export const everyOf = (n: number) => (n === 5 ? 'all five' : n === 4 ? 'all four' : n === 3 ? 'all three' : n === 2 ? 'both' : 'every check');
