import { useEffect, useMemo, useRef, useState } from 'react';
import type { LaunchSpec, Picks, Sim, Unit } from '../engine/types';
import { complete, needed, normalise, sameDesign, score, space, type Score } from '../engine/launch';
import type { LaunchRecord } from '../engine/game';
import { Diagram } from './Diagram';
import { Avatar, Check } from './Cast';
import { useMotion } from './motion';
import { ShareDialog } from './Share';

function pipeSim(spec: LaunchSpec, p: Picks, result: Score | null): Sim {
  const off = new Set(spec.unused(p));
  const opt = (k: string) => (off.has(k) ? undefined : spec.columns.find(c => c.key === k)!.options.find(o => o.id === p[k]));
  const v = result?.v;
  const okTone = (ok: boolean | undefined) => (v ? (ok ? 'good' : 'bad') : undefined);
  const viaPubSub = p.in === 'pubsub';
  const shared = viaPubSub && p.access === 'shared';
  const workOpt = opt('work');
  const workers = opt('workers');
  const writeOff = off.has('write');
  const workerWord: Record<string, string> = { auto: 'autoscaling', fixed2: '2 workers', fixed6: '6 workers' };
  const workMeter = workOpt ? (workers ? `${workerWord[workers.id] ?? workers.short}, $${workers.cost}` : workOpt.id === 'stream' ? 'pick workers' : `$${workOpt.cost} a month`) : 'not built';
  const nodes: Sim['nodes'] = [
    { id: 'trucks', label: 'Trucks', meter: '400, 3x at rush hour' },
    { id: 'in', label: opt('in')?.short ?? 'Messages in', meter: opt('in') ? `$${opt('in')!.cost} a month` : 'not built', dashed: !opt('in') },
    ...(viaPubSub ? [] : [{ id: 'pings', label: 'Pub/Sub pings', meter: 'already running' }]),
    { id: 'billing', label: 'Billing', meter: v && shared ? 'half the pings' : 'every ping', tone: v ? (shared ? 'bad' as const : 'good' as const) : undefined },
    { id: 'work', label: off.has('work') ? 'Nothing' : workOpt?.id === 'stream' ? 'Streaming job' : workOpt?.short ?? 'Work on it', meter: off.has('work') ? 'no job' : workMeter, dashed: !off.has('work') && !workOpt, tone: off.has('work') ? 'idle' : undefined },
    { id: 'write', label: writeOff ? 'Built in' : opt('write')?.short ?? 'Write', meter: writeOff ? (p.in === 'direct' ? 'rows land raw' : 'the subscription writes') : opt('write') ? `$${opt('write')!.cost} a month` : 'not built', dashed: !writeOff && !opt('write'), tone: writeOff ? 'idle' : undefined },
    { id: 'map', label: 'Live map', meter: v ? (v.job ? (v.fast ? `on time, ${v.lag}` : `late, ${v.lag}`) : 'empty') : 'waiting', tone: okTone(v?.job && v?.fast) },
  ];
  const flow = (on: boolean) => (v ? (on ? 2 : 0) : 0);
  const src = viaPubSub ? 'in' : 'pings';
  const readLabel = viaPubSub && !off.has('access') ? (p.access === 'shared' ? 'billing-sub' : p.access === 'sub' ? 'map-sub' : p.access ? 'own sub' : undefined) : undefined;
  return {
    nodes,
    edges: [
      { from: 'trucks', to: 'in', flow: flow(true), tone: v ? 'good' : 'idle' },
      ...(viaPubSub ? [] : [{ from: 'trucks', to: 'pings', flow: flow(true), tone: v ? 'good' as const : 'idle' as const }]),
      { from: src, to: 'billing', flow: flow(true), tone: v ? (shared ? 'bad' : 'good') : 'idle' },
      { from: 'in', to: 'work', flow: flow(!!v && p.in !== 'direct'), tone: v ? (p.in === 'direct' || (p.work === 'bqsub' && p.in === 'gcs') || (p.work === 'batch' && p.in === 'pubsub') || shared ? 'bad' : 'good') : 'idle', label: readLabel },
      { from: 'work', to: 'write', flow: flow(!!v?.job), tone: v ? (v.job ? 'good' : 'bad') : 'idle' },
      { from: 'write', to: 'map', flow: flow(!!v?.job), tone: okTone(v?.job && v?.fast) ?? 'idle', label: v ? v.lag : undefined },
    ],
  };
}

const lanes = [
  { id: 'ontime', label: 'On time', test: (s: number) => s <= 10 },
  { id: 'rush', label: 'Late at rush hour', test: (s: number) => s > 10 && s < 3600 },
  { id: 'late', label: 'Up to 1 h late', test: (s: number) => s >= 3600 && Number.isFinite(s) },
  { id: 'never', label: 'Never arrives', test: (s: number) => !Number.isFinite(s) },
];

function Chart({ spec, mine }: { spec: LaunchSpec; mine: Picks }) {
  const sp = useMemo(() => space(spec), [spec]);
  const W = 680, H = 290, L = 140, R = 16, T = 12, B = 34;
  const maxBill = Math.max(...sp.all.map(d => d.v.bill)) + 20;
  const lh = (H - T - B) / lanes.length;
  const x = (b: number) => L + (b / maxBill) * (W - L - R);
  const stacks = new Map<string, number>();
  const dots = sp.all
    .slice()
    .sort((a, b) => Number(a.all4) - Number(b.all4) || Number(a.works) - Number(b.works))
    .map(d => {
      const lane = lanes.findIndex(l => l.test(d.v.lagSeconds));
      const key = `${lane}-${Math.round(x(d.v.bill) / 13)}`;
      const k = stacks.get(key) ?? 0;
      stacks.set(key, k + 1);
      return { d, cx: x(d.v.bill) + Math.floor(k / 4) * 11, cy: T + lane * lh + lh - 12 - (k % 4) * 12, k, mine: sameDesign(d.p, normalise(spec, mine)) };
    });
  const me = dots.find(d => d.mine);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img"
      aria-label={`Every one of the ${sp.all.length} designs by monthly bill and how late the map is. ${sp.best.length} pass all four checks; the cheapest of them, par, costs $${sp.par}. Yours is ringed.`}>
      {lanes.map((l, i) => (
        <g key={l.id}>
          <line x1={L} x2={W - R} y1={T + (i + 1) * lh} y2={T + (i + 1) * lh} stroke="#E4E8EE" />
          <text x={L - 10} y={T + i * lh + lh / 2 + 4} textAnchor="end" fontSize={13} fontWeight={650} fill="#3C4350">{l.label}</text>
        </g>
      ))}
      {[0, 100, 200, 300, 400, 500, 600].filter(v => v < maxBill).map(v => (
        <text key={v} x={x(v)} y={H - 10} textAnchor="middle" fontSize={13} fill="#5A6270">${v}</text>
      ))}
      {dots.map((o, i) => (
        <circle key={i} cx={o.cx} cy={o.cy} r={o.d.all4 && o.d.v.bill === sp.par ? 7 : 5} fill={o.d.all4 ? '#22915A' : o.d.works ? '#8FB4F5' : '#D5DAE1'} />
      ))}
      <line x1={x(spec.budget)} x2={x(spec.budget)} y1={T} y2={H - B} stroke="#9D2E6B" strokeWidth={1.5} strokeDasharray="4 4" />
      <text x={x(spec.budget) - 6} y={H - B - 6} textAnchor="end" fontSize={12} fontWeight={700} fill="#9D2E6B">Priya's budget</text>
      {me && <circle cx={me.cx} cy={me.cy} r={10} fill="none" stroke="#16181D" strokeWidth={3} />}
    </svg>
  );
}

export function LaunchScreen({ unit, record, onLaunch, onLeave, seat }: {
  unit: Unit;
  record: LaunchRecord;
  onLaunch: (p: Picks) => Score;
  onLeave: () => void;
  seat: string | null;
}) {
  const spec = unit.launch;
  const { reduced, announce } = useMotion();
  const sp = useMemo(() => space(spec), [spec]);
  const [picks, setPicks] = useState<Picks>(() => Object.fromEntries(spec.columns.map(c => [c.key, null])));
  const [active, setActive] = useState<string>(spec.columns[0].key);
  const [result, setResult] = useState<Score | null>(null);
  const [revealed, setRevealed] = useState(0); // checks shown so far, for the load ramp
  const [share, setShare] = useState(false);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); }, []);

  const need = needed(spec, picks);
  const ready = complete(spec, picks);
  const bill = need.reduce((s, k) => s + (spec.columns.find(c => c.key === k)!.options.find(o => o.id === picks[k])?.cost ?? 0), 0);
  const col = spec.columns.find(c => c.key === active)!;
  const unusedActive = !need.includes(active);

  const pick = (id: string) => {
    if (result) setResult(null);
    const next = { ...picks, [active]: id };
    setPicks(next);
    const gap = needed(spec, next).find(k => !next[k]);
    if (gap) setActive(gap);
  };

  const go = () => {
    const r = onLaunch(normalise(spec, picks));
    setResult(r);
    setRevealed(0);
    const missed = ['the job', 'Dana', 'Priya', 'Theo'].filter((_, i) => !r.marks[i]);
    announce(`${r.passed} of 4 checks passed${missed.length ? `. Missed: ${missed.join(', ')}` : ''}. Live map is ${r.v.job && r.v.fast ? 'green' : 'not on time'}.`);
  };
  useEffect(() => {
    if (!result) return;
    if (reduced) { setRevealed(4); return; }
    if (revealed >= 4) return;
    const t = setTimeout(() => setRevealed(n => n + 1), revealed === 0 ? 700 : 250);
    return () => clearTimeout(t);
  }, [result, revealed, reduced]);

  const checks = [
    { who: 'job' as const, name: 'The job', text: spec.checks.job },
    { who: 'dana' as const, name: 'Dana, CEO', text: spec.checks.dana },
    { who: 'priya' as const, name: 'Priya, CFO', text: spec.checks.priya },
    { who: 'theo' as const, name: 'Theo, Security', text: spec.checks.theo },
  ];
  const first = record.first ? score(spec, sp, record.first) : null;
  const cheaper = result ? sp.all.filter(d => d.v.bill > result.v.bill).length : 0;
  const summary = result
    ? result.passed === 4
      ? result.par
        ? `$${result.v.bill} a month: par. ${sp.best.length} of ${sp.all.length} designs pass all four, and none costs less.`
        : `Passes all four at $${result.v.bill}. ${sp.best.length} of ${sp.all.length} designs pass, and one costs $${sp.par}. That is par: find it.`
      : `${result.passed} of 4 checks at $${result.v.bill} a month. ${sp.best.length} of ${sp.all.length} designs pass all four. Change a part and launch again.`
    : null;

  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className="iconbtn" aria-label="Leave the launch" onClick={onLeave}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <div>
            <div className="small" style={{ fontWeight: 650 }}>{unit.title} · Launch</div>
            <h1 className="h2" ref={h1} tabIndex={-1}>Build the whole pipeline, from blank</h1>
          </div>
        </div>
        {first && <span className="chip">First launch: {first.passed} of 4</span>}
      </div>

      <div className="play" style={{ gridTemplateColumns: 'clamp(300px, 28vw, 380px) minmax(0, 1fr)' }}>
        <aside className="card stack" style={{ order: 0 }}>
          <span className="kicker">New brief · Ottero Freight</span>
          <span className="chip" style={{ alignSelf: 'flex-start' }}>Twist: billing already reads billing-sub, and rush hour triples the load</span>
          <p className="lead" style={{ color: 'var(--ink)' }}>{spec.brief}</p>
          <div className="stack" style={{ gap: 8 }}>
            {checks.map((c, i) => {
              const shown = result && revealed > i;
              return (
                <div key={c.who} className="check" data-ok={shown ? String(result!.marks[i]) : undefined}>
                  <Avatar who={c.who} size={32} />
                  <div style={{ flex: 1 }}>
                    <div className="small" style={{ fontWeight: 650 }}>{c.name}</div>
                    <div style={{ fontSize: 15, lineHeight: '22px', fontWeight: 650 }}>{c.text}</div>
                    {shown && <div className="why" style={{ animation: 'fade 250ms both' }}>{result!.whys[i]}</div>}
                  </div>
                  {shown && <Check ok={result!.marks[i]} />}
                </div>
              );
            })}
          </div>
          <p className="small" style={{ margin: 0 }}>Bills come from the game's price model, scaled for Ottero. Their order is right; the dollar amounts are not quotes.</p>
        </aside>

        <div className="stack">
          <Diagram sim={pipeSim(spec, picks, result)} label="Ottero Freight's pipeline. Dashed parts are not built yet." version={result ? `r${record.tries}` : 'build'} />
          <div className="card stack">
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
              <div className="opts" role="group" aria-label={col.title}>
                {col.options.map(o => (
                  <button key={o.id} type="button" className="opt" aria-pressed={picks[active] === o.id} onClick={() => pick(o.id)}>
                    <span style={{ flex: 1 }}>{o.name}<small>{o.desc}</small></span>
                    <span className="bill" style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>{o.cost ? `$${o.cost}` : '$0'}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span style={{ fontSize: 17 }}>Monthly bill <strong className="bill" style={{ fontSize: 26, marginLeft: 6 }}>${bill}</strong></span>
              <button type="button" className="btn btn-primary" disabled={!ready} onClick={go}>{record.tries ? 'Launch again' : 'Launch'}</button>
            </div>
          </div>

          {result && revealed >= 4 && (
            <div className="card stack" style={{ animation: 'rise 250ms both' }}>
              <span className="kicker">Every design that could be built, by monthly bill</span>
              <p className="h2">{summary}</p>
              <Chart spec={spec} mine={picks} />
              <div className="row small" style={{ gap: 16 }}>
                <span><Dot c="#22915A" /> passes all four (largest: par)</span>
                <span><Dot c="#8FB4F5" /> works, but over budget or grants too much</span>
                <span><Dot c="#D5DAE1" /> late or broken</span>
                <span><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 7, border: '3px solid #16181D', verticalAlign: -2 }} /> yours</span>
              </div>
              <p className="small" style={{ margin: 0 }}>Cheaper than {cheaper} of {sp.all.length} designs. Your score stays your first launch{first ? `: ${first.passed} of 4` : ''}.</p>
              <div className="row">
                {result.passed === 4 && <button type="button" className="btn btn-primary" onClick={() => setShare(true)}>Share</button>}
                {!result.par && <button type="button" className={result.passed === 4 ? 'btn btn-quiet' : 'btn btn-primary'} onClick={() => { setResult(null); setActive(spec.columns[0].key); }}>{result.passed === 4 ? 'Go for par' : 'Improve'}</button>}
                <button type="button" className="btn btn-quiet" onClick={onLeave}>Back to the path</button>
              </div>
            </div>
          )}
        </div>
      </div>
      {share && first && <ShareDialog unit={unit} first={first} bill={record.firstBill ?? 0} passing={sp.best.length} total={sp.all.length} par={sp.par} seat={seat} onClose={() => setShare(false)} />}
    </div>
  );
}

const Dot = ({ c }: { c: string }) => <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: c, marginRight: 4 }} />;
