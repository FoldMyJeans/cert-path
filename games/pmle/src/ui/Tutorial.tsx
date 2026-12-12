import { useEffect, useMemo, useRef, useState } from 'react';
import { Artefacts } from './Artefacts';
import { Gloss } from './Gloss';
import { TychoMap } from './TychoMap';
import { useMotion } from './motion';
import { bestLine, guessParcels, lineRule, machineRounds, newParcels, right, trainParcels, wigglyRule, wigglyZones, type Parcel } from '../content/tour';
import { story } from '../content/story';
import { course } from '../content/course';

// The map shown before the first ticket: one plain line per unit, in the order the player meets them.
const AHEAD: Record<string, string> = {
  lowcode: 'Your first models, built with a few lines of SQL or a ready made Google model.',
  data: 'Getting the data right: cleaning it, splitting it and keeping track of experiments.',
  train: 'Training bigger models on more data, faster, and for less.',
  serve: 'Putting models where people use them, quickly and at the right cost.',
  pipeline: 'Making retraining and releases run by themselves, safely.',
  monitor: 'Watching live models for drift and unfair results, and fixing them.',
};

// "How a model learns": about three minutes, before level 1. The player makes a gut call first,
// then draws a rule, then watches the machine draw one, then falls into overfitting before it has a name.
// Every count on screen is computed from the parcels in content/tour.ts.
// Words: "parcels" throughout; "row" only once the machine's table is on screen. Terms are named after the moment they describe.

type Step = 'guess' | 'rule' | 'machine' | 'trap' | 'tycho' | 'memo';
const steps: [Step, string][] = [['guess', 'A gut call'], ['rule', 'Your rule'], ['machine', 'The machine'], ['trap', 'Which rule ships'], ['tycho', 'Who you build for'], ['memo', 'Your job']];

const W = 640, H = 172, L = 24, R = 24;
const AXIS = 122;
const X = (km: number) => L + (km / 50) * (W - L - R);
const KM = (x: number) => Math.max(0, Math.min(50, Math.round(((x - L) / (W - L - R)) * 50)));

/** Up to three rows of dots: a parcel takes the first row where it touches no other. */
function rowsOf(rows: Parcel[]): number[] {
  const row: number[] = [];
  rows.forEach((p, j) => {
    const free = (r: number) => !rows.slice(0, j).some((q, k) => row[k] === r && Math.abs(X(q.km) - X(p.km)) < 34);
    row[j] = [j % 2, 1 - (j % 2), 2].find(free) ?? j % 2;
  });
  return row;
}

/** A tick when the rule called the parcel right, a cross when it called it wrong. */
function Mark({ ok, x, y }: { ok: boolean; x: number; y: number }) {
  return ok
    ? <path d={`M${x - 5} ${y} l4 4 l7 -9`} fill="none" stroke="#17733A" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    : <path d={`M${x - 4} ${y - 5} l9 9 M${x + 5} ${y - 5} l-9 9`} fill="none" stroke="#16181D" strokeWidth={2.4} strokeLinecap="round" />;
}

/**
 * Parcels on a distance line. Late ones are squares, on time ones are circles: shape, not only color.
 * With onCut the line itself is the control: drag it, or focus it and use the arrow keys.
 */
function Line({ rows, cut, zones, rule, sides, onCut, label }: {
  rows: Parcel[]; cut?: number; zones?: [number, number][]; rule?: (p: Parcel) => boolean; sides?: boolean;
  onCut?: (km: number) => void; label: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState(false);
  const row = rowsOf(rows);
  const toKm = (clientX: number) => {
    const b = svg.current!.getBoundingClientRect();
    return KM(((clientX - b.left) / b.width) * W);
  };
  const key = (ev: React.KeyboardEvent) => {
    if (!onCut || cut === undefined) return;
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5 }[ev.key];
    if (step !== undefined) { ev.preventDefault(); onCut(Math.max(0, Math.min(50, cut + step))); }
    if (ev.key === 'Home') { ev.preventDefault(); onCut(0); }
    if (ev.key === 'End') { ev.preventDefault(); onCut(50); }
  };
  const lx = cut === undefined ? 0 : X(cut);
  const roomLeft = lx - L, roomRight = W - R - lx;
  return (
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role={onCut ? 'slider' : 'img'} aria-label={label}
      tabIndex={onCut ? 0 : undefined} aria-valuemin={onCut ? 0 : undefined} aria-valuemax={onCut ? 50 : undefined} aria-valuenow={onCut ? cut : undefined}
      aria-valuetext={onCut ? `${cut} km` : undefined} onKeyDown={onCut ? key : undefined}
      onPointerDown={onCut ? ev => { (ev.target as Element).setPointerCapture?.(ev.pointerId); setDrag(true); onCut(toKm(ev.clientX)); } : undefined}
      onPointerMove={onCut ? ev => { if (drag) onCut(toKm(ev.clientX)); } : undefined}
      onPointerUp={onCut ? () => setDrag(false) : undefined}
      className={onCut ? 'tourline' : undefined}
      style={{ width: '100%', height: 'auto', display: 'block', touchAction: onCut ? 'none' : undefined, cursor: onCut ? (drag ? 'grabbing' : 'ew-resize') : undefined, outlineOffset: 4 }}>
      {sides && cut !== undefined && <rect x={lx} y={24} width={X(50) - lx} height={AXIS - 24} fill="#FFF4F2" />}
      {zones?.map(([a, b], i) => <rect key={i} x={X(a)} y={24} width={X(b) - X(a)} height={AXIS - 24} fill="#FFF4F2" stroke="#E0483B" strokeDasharray="4 3" />)}
      {zones && <text x={X(zones[0][0])} y={18} fontSize={12} fontWeight={700} fill="#B3261E">intern&apos;s rule: late inside the dashed zones</text>}
      <line x1={L} x2={W - R} y1={AXIS} y2={AXIS} stroke="#C9CFD8" strokeWidth={2} />
      {[0, 10, 20, 30, 40, 50].map(k => <g key={k}><line x1={X(k)} x2={X(k)} y1={AXIS} y2={AXIS + 6} stroke="#C9CFD8" /><text x={X(k)} y={AXIS + 22} textAnchor="middle" fontSize={13} fill="#5A6270">{k} km</text></g>)}
      <text x={W - R} y={H - 4} textAnchor="end" fontSize={12} fill="#5A6270">distance from the depot</text>
      {cut !== undefined && <>
        {onCut && <rect x={lx - 14} y={6} width={28} height={AXIS} fill="transparent" />}
        <line x1={lx} x2={lx} y1={6} y2={AXIS + 6} stroke="#16181D" strokeWidth={onCut ? 4 : 3} />
        {onCut && <rect x={lx - 9} y={AXIS / 2 - 14} width={18} height={28} rx={5} fill="#16181D" />}
        {sides ? <>
          {roomLeft > 60 && <text x={lx - 8} y={18} textAnchor="end" fontSize={13} fontWeight={800} fill="#17733A">{roomLeft > 170 ? '← we call these on time' : '← on time'}</text>}
          {roomRight > 50 && <text x={lx + 8} y={18} fontSize={13} fontWeight={800} fill="#B3261E">{roomRight > 150 ? 'we call these late →' : 'late →'}</text>}
        </> : <text x={lx + 6} y={zones ? 36 : 18} fontSize={12} fontWeight={800} fill="#16181D">your line: late past {cut} km</text>}
      </>}
      {rows.map((p, i) => {
        const y = AXIS - 18 - row[i] * 30;
        const c = p.late ? '#B3261E' : '#17733A';
        return (
          <g key={p.id}>
            <g transform={`translate(${X(p.km)} ${y})`}>
              {p.late ? <rect x={-9} y={-9} width={18} height={18} rx={3} fill={c} /> : <circle r={9} fill="#fff" stroke={c} strokeWidth={3} />}
            </g>
            {rule && <Mark ok={rule(p) === p.late} x={X(p.km) + 17} y={y} />}
          </g>
        );
      })}
    </svg>
  );
}

function Legend({ marks = true }: { marks?: boolean }) {
  return (
    <p className="small row" style={{ gap: 16, margin: '6px 0 0' }}>
      <span><svg width="14" height="14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="2" fill="#B3261E" /></svg> arrived late</span>
      <span><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="#fff" stroke="#17733A" strokeWidth="2.5" /></svg> arrived on time</span>
      {marks && <span><svg width="16" height="14" aria-hidden="true"><path d="M3 7 l4 4 l7 -9" fill="none" stroke="#17733A" strokeWidth="2.4" strokeLinecap="round" /></svg> called right</span>}
      {marks && <span><svg width="14" height="14" aria-hidden="true"><path d="M2 2 l10 10 M12 2 l-10 10" fill="none" stroke="#16181D" strokeWidth="2.2" strokeLinecap="round" /></svg> called wrong</span>}
    </p>
  );
}

/** Each parcel, by distance, and whether each rule called it right. */
function Scores({ rows, rules }: { rows: Parcel[]; rules: [string, (p: Parcel) => boolean][] }) {
  const sorted = [...rows].sort((a, b) => a.km - b.km);
  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="small" style={{ borderCollapse: 'collapse', width: '100%', textAlign: 'center' }}>
        <thead>
          <tr><th scope="col" style={{ textAlign: 'left' }}>Parcel</th>{sorted.map(p => <th key={p.id} scope="col">{p.km} km<br />{p.late ? 'late' : 'on time'}</th>)}<th scope="col">Called right</th></tr>
        </thead>
        <tbody>
          {rules.map(([name, rule]) => (
            <tr key={name}>
              <th scope="row" style={{ textAlign: 'left' }}>{name}</th>
              {sorted.map(p => { const ok = rule(p) === p.late; return <td key={p.id} aria-label={ok ? 'right' : 'wrong'} style={{ color: ok ? '#17733A' : '#16181D', fontWeight: 800 }}>{ok ? '✓' : '✗'}</td>; })}
              <td style={{ fontWeight: 800 }}>{right(rule, rows)} of {rows.length}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** "What you just saw": each term points back to a moment on this screen. Terms are tappable. */
function Saw({ lines }: { lines: string[] }) {
  return (
    <div className="panel panel-plain">
      <b>What you just saw</b>
      {lines.map(t => <span key={t} style={{ display: 'block' }}><Gloss text={t} /></span>)}
    </div>
  );
}

export function Tutorial({ onDone: done, onSkip: skip }: { onDone: () => void; onSkip: () => void }) {
  const forget = () => { try { sessionStorage.removeItem('tycho.pmle.tour'); sessionStorage.removeItem('tycho.pmle.tour.cut'); } catch { /* nothing kept */ } };
  const onDone = () => { forget(); done(); };
  const onSkip = () => { forget(); skip(); };
  const { announce, reduced } = useMotion();
  // A reload keeps the step reached, for this tab only; each step stands on its own.
  const [step, setStep] = useState<Step>(() => {
    try { const k = sessionStorage.getItem('tycho.pmle.tour') as Step | null; return k && steps.some(([s]) => s === k) ? k : 'guess'; } catch { return 'guess'; }
  });
  useEffect(() => { try { sessionStorage.setItem('tycho.pmle.tour', step); } catch { /* private mode: the tour starts over */ } }, [step]);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, [step]);
  const idx = steps.findIndex(([s]) => s === step);
  const next = () => setStep(steps[idx + 1][0]);

  // Step 1: a gut call, from distance alone
  const [gi, setGi] = useState(0);
  const [guesses, setGuesses] = useState<boolean[]>([]);
  const shown = guessParcels[gi];
  const answered = guesses.length > gi;
  const hits = guesses.filter((g, i) => g === guessParcels[i].late).length;
  const guess = (late: boolean) => {
    if (answered) return;
    const ok = late === shown.late;
    setGuesses(g => [...g, late]);
    announce(`It arrived ${shown.late ? 'late' : 'on time'}. ${hits + (ok ? 1 : 0)} of ${gi + 1} called right so far.`);
  };

  // Step 2: your rule. The line is the one control.
  const best = useMemo(() => bestLine(trainParcels), []);
  // The line survives a reload too, so a later step still uses the player's own line.
  const [cut, setCutRaw] = useState(() => { try { const c = Number(sessionStorage.getItem('tycho.pmle.tour.cut')); return c > 0 ? c : 44; } catch { return 44; } });
  // A line restored after a reload counts as moved, so the next button shows at once.
  const [moved, setMoved] = useState(() => { try { return !!sessionStorage.getItem('tycho.pmle.tour.cut'); } catch { return false; } });
  const setCut = (c: number) => { setCutRaw(c); setMoved(true); };
  useEffect(() => { if (moved) try { sessionStorage.setItem('tycho.pmle.tour.cut', String(cut)); } catch { /* the line starts over */ } }, [cut, moved]);
  const mine = right(lineRule(cut), trainParcels);
  const atBest = mine === best.score;
  // One hint, once, after about 8 seconds with no movement and no target reached.
  const [hint, setHint] = useState(false);
  const hinted = useRef(false);
  useEffect(() => {
    if (step !== 'rule' || atBest || hinted.current) return;
    const t = setTimeout(() => { hinted.current = true; setHint(true); }, 8000);
    return () => clearTimeout(t);
  }, [step, cut, atBest]);
  const wasBest = useRef(false);
  useEffect(() => {
    if (step === 'rule' && moved && atBest && !wasBest.current) announce(`${best.score} of 8 parcels called right. You hit the target.`);
    wasBest.current = atBest;
  }, [atBest, moved, step]);

  // Step 3: the machine
  const machine = useMemo(() => machineRounds(), []);
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (step !== 'machine') return;
    if (reduced) { setRound(machine.wrong.length); return; }
    setRound(1);
    const t = setInterval(() => setRound(r => (r >= machine.wrong.length ? r : r + 1)), 500);
    return () => clearInterval(t);
  }, [step, reduced, machine.wrong.length]);
  const trained = round >= machine.wrong.length;
  const first = machine.wrong[0], last = machine.wrong[machine.wrong.length - 1];
  const shipRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (step === 'machine' && trained) announce(`Training done. It gets ${last}% of past parcels wrong, down from ${first}%.`); }, [trained, step]);
  // Once training finishes the button appears: move focus to it, since the heading focus came earlier.
  useEffect(() => { if (step === 'machine' && trained) shipRef.current?.focus(); }, [trained, step]);

  // Step 4: the trap
  const yourCut = atBest ? cut : best.cuts[0];
  const [ship, setShip] = useState<'line' | 'wiggly' | null>(null);
  const [revealed, setRevealed] = useState(false);
  const lineTrain = right(lineRule(yourCut), trainParcels), wigTrain = right(wigglyRule, trainParcels);
  const lineNew = right(lineRule(yourCut), newParcels), wigNew = right(wigglyRule, newParcels);
  const both: [string, (p: Parcel) => boolean][] = [['Your line', lineRule(yourCut)], ['The intern\'s rule', wigglyRule]];

  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="small" style={{ fontWeight: 650 }}>How a model learns · {idx + 1} of {steps.length}</div>
          <h1 className="h2" ref={h1} tabIndex={-1}>{steps[idx][1]}</h1>
        </div>
        <div className="row">
          <div className="beats" aria-hidden="true">{steps.map(([s], i) => <span key={s} className="beat" data-on={i < idx ? 'done' : i === idx ? 'now' : 'later'}><i /></span>)}</div>
          {step !== 'memo' && <button type="button" className="linkbtn" onClick={onSkip}>Skip the tour</button>}
        </div>
      </div>

      {step === 'guess' && (
        <div className="stack" style={{ gap: 16 }}>
          <div className="stack" style={{ gap: 6 }}>
            <p className="lead" style={{ color: 'var(--ink)', fontWeight: 650, margin: 0 }}>Tycho&apos;s delivery team wants to warn customers whose parcel will arrive late, before the van leaves.</p>
            {gi === 0 && !answered && <p style={{ margin: 0 }}>All you have is how far each parcel travels. Make a gut call. It is fine to be wrong: the point is to see how far a guess gets you.</p>}
          </div>
          <div className="play">
            <div className="stage card stack" style={{ alignItems: 'center', textAlign: 'center', gap: 10 }}>
              <span className="kicker">Parcel {gi + 1} of {guessParcels.length}</span>
              <div><div className="small">Distance from the depot</div><div className="h1" style={{ fontSize: 48 }}>{shown.km} km</div></div>
              {answered && (
                <div className={`panel ${guesses[gi] === shown.late ? 'panel-good' : 'panel-plain'}`} style={{ alignSelf: 'stretch' }}>
                  <b>It arrived {shown.late ? 'late' : 'on time'}</b>{guesses[gi] === shown.late ? 'You called it.' : `You said ${guesses[gi] ? 'late' : 'on time'}. Now you know a little more.`}
                </div>
              )}
              <p className="lead" aria-live="off" style={{ fontWeight: 800, color: 'var(--ink)' }}>Called right so far: {hits} of {guesses.length}</p>
            </div>
            <div className="card stack">
              {!answered && <p style={{ margin: 0, fontWeight: 650, color: 'var(--ink)' }}>Will this parcel arrive late?</p>}
              {!answered ? (
                <div className="row">
                  <button type="button" className="btn btn-primary" autoFocus={gi > 0} onClick={() => guess(true)}>Late</button>
                  <button type="button" className="btn btn-quiet" onClick={() => guess(false)}>On time</button>
                </div>
              ) : gi < guessParcels.length - 1 ? (
                <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => setGi(i => i + 1)}>Next parcel</button>
              ) : (
                <>
                  <div className="panel panel-info"><b>You called {hits} of {guessParcels.length} from distance alone</b>
                    Look back: in these 6, the long trips arrived late and the short ones on time. Nobody told you a rule. You saw parcels with their answers and a pattern started to show: long trips tend to run late. Next come 8 more parcels, and the pattern gets messier.</div>
                  <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Next: turn the pattern into a rule</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 'rule' && (
        <div className="stack" style={{ gap: 16 }}>
          <div className="stack" style={{ gap: 6 }}>
            <p className="lead" style={{ color: 'var(--ink)', fontWeight: 650, margin: 0 }}>The delivery team asks: give us a rough number. Past what distance would you bet a parcel is late?</p>
            <p style={{ margin: 0 }}>Drag the black line to your number. Parcels past it, you call late. Parcels before it, you call on time.</p>
          </div>
          <div className="play">
            <div className="stage card stack">
              <span className="kicker">8 past parcels, and how each one arrived</span>
              <Line rows={trainParcels} cut={cut} sides rule={lineRule(cut)} onCut={setCut}
                label={`Your line, at ${cut} km. Drag it, or use the arrow keys. It calls ${mine} of 8 parcels right.`} />
              <Legend />
            </div>
            <div className="card stack">
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                <p className="h2" aria-live="polite" style={{ margin: 0 }}>{mine} of 8 parcels called right</p>
                <span className="chip">Aim for {best.score}</span>
              </div>
              <span className="small">Your line: late past {cut} km.</span>
              {hint && !atBest && <span className="small" role="status">Try the gap between the near parcels and the far ones.</span>}
              {moved && atBest && (
                <div className="panel panel-good"><b>{best.score} of 8. You hit the target.</b>No single line gets all 8. 2 parcels break the pattern, and real data always has a few odd ones out.</div>
              )}
              {moved && atBest && (
                <div className="panel panel-info"><b>Your line is a model</b>A rule learned from examples: it takes what you know about a parcel, its distance, and gives an answer, late or on time.</div>
              )}
              <button type="button" className="btn btn-primary btn-wide" disabled={!moved || !atBest} onClick={next}>Hand it to the machine</button>
            </div>
          </div>
        </div>
      )}

      {step === 'machine' && (
        <div className="stack" style={{ gap: 16 }}>
          <div className="stack" style={{ gap: 6 }}>
            <p className="lead" style={{ color: 'var(--ink)', fontWeight: 650, margin: 0 }}>You checked 8 parcels by hand, using distance alone. The machine can use more than distance.</p>
            <p style={{ margin: 0 }}>It reads 10,000 past parcels, with their weather and weekday too. On each try it tests a better rule on all 10,000 and keeps the one that gets fewer wrong. Its first try knows nothing yet and calls every parcel on time, so it starts out worse than your line.</p>
          </div>
          <div className="play">
            <div className="stage stack">
              <Artefacts version={round} art={[
                { kind: 'table', title: '10,000 past parcels. Each row is one parcel.', cols: ['parcel ID', 'distance', 'weather', 'weekday', 'late?'], label: 4,
                  rows: [['F-10233', '31 km', 'dry', 'Mon', 'yes'], ['F-10234', '6 km', 'rain', 'Mon', 'no'], ['F-10235', '19 km', 'rain', 'Tue', 'yes'], ['F-10236', '44 km', 'dry', 'Tue', 'yes'], ['F-10237', '13 km', 'dry', 'Wed', 'no']] },
                { kind: 'curve', title: 'Training on the 10,000 past parcels', x: 'tries', y: '% of parcels it gets wrong',
                  series: [{ name: 'past parcels it gets wrong', pts: machine.wrong.slice(0, Math.max(1, round)), tone: 'good' }],
                  says: `It got ${first}% of parcels wrong on the first try, ${machine.wrong[Math.max(0, round - 1)]}% now.` },
              ]} />
            </div>
            <div className="card stack">
              {!trained ? <p className="lead">Training… try {round} of {machine.wrong.length}</p> : (
                <>
                  <div className="panel panel-good">
                    <b>It found a rule</b>
                    <table className="small" style={{ borderCollapse: 'collapse', margin: '4px 0 8px' }}>
                      <tbody>
                        <tr><th scope="row" style={{ textAlign: 'left', paddingRight: 16 }}>Dry days</th><td>late past {machine.cutDry} km</td></tr>
                        <tr><th scope="row" style={{ textAlign: 'left', paddingRight: 16 }}>Rain</th><td>late past {machine.cutRain} km</td></tr>
                      </tbody>
                    </table>
                    It gets {last}% of past parcels wrong, down from {first}%. It noticed rain makes parcels late sooner. Your line ignored the weather.
                  </div>
                  <Saw lines={[
                    'Each past parcel, with how it really arrived, is an example.',
                    'Distance, weather and weekday, the columns it reads, are features.',
                    'The late? column, the answer it learns to give, is the label.',
                    `The tries that took it from ${first}% wrong to ${last}% are training.`,
                  ]} />
                  <button type="button" className="btn btn-primary btn-wide" ref={shipRef} onClick={next}>Pick a rule to ship</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 'trap' && (
        <div className="stack" style={{ gap: 16 }}>
          {!revealed ? (
            <div className="stack" style={{ gap: 6 }}>
              <p className="lead" style={{ color: 'var(--ink)', fontWeight: 650, margin: 0 }}>The delivery team starts using one rule on Monday. You have 2 to choose from.</p>
              <p style={{ margin: 0 }}>An intern wrote a second rule: 3 late zones, fitted around every past parcel. It calls all {wigTrain} past parcels right. Your line calls {lineTrain}.</p>
            </div>
          ) : (
            <div className="stack" style={{ gap: 6 }}>
              <p className="lead" style={{ color: 'var(--ink)', fontWeight: 650, margin: 0 }}>Monday comes. Both rules meet 8 new parcels they have never seen.</p>
            </div>
          )}
          <div className="play">
            <div className="stage card stack">
              <span className="kicker">{revealed ? 'Monday: 8 new parcels' : 'Both rules on the 8 past parcels'}</span>
              <Line rows={revealed ? newParcels : trainParcels} cut={yourCut} zones={wigglyZones}
                label={`Your line at ${yourCut} km, and the intern's rule with 3 late zones, on the ${revealed ? 'new' : 'past'} parcels.`} />
              <Legend marks={false} />
              <Scores rows={revealed ? newParcels : trainParcels} rules={both} />
            </div>
            <div className="card stack">
              {!revealed ? (
                <>
                  <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)', margin: 0 }}>Which rule do you ship?</p>
                  <span className="small">There is no penalty either way. You will see Monday&apos;s parcels next.</span>
                  <div className="opts" role="group" aria-label="Which rule to ship">
                    <button type="button" className="opt" aria-pressed={ship === 'line'} onClick={() => setShip('line')}><span>Your line, {lineTrain} of 8 past parcels right</span></button>
                    <button type="button" className="opt" aria-pressed={ship === 'wiggly'} onClick={() => setShip('wiggly')}><span>The intern&apos;s rule, {wigTrain} of 8 past parcels right</span></button>
                  </div>
                  <button type="button" className="btn btn-primary btn-wide" disabled={!ship} onClick={() => { setRevealed(true); announce(`Monday. On new parcels your line calls ${lineNew} of 8 right, the intern's rule ${wigNew} of 8.`); }}>Ship it and skip to Monday</button>
                </>
              ) : (
                <>
                  <div className="panel panel-info">
                    <b>Your line: {lineNew} of 8. The intern&apos;s rule: {wigNew} of 8.</b>
                    On the past parcels the intern&apos;s rule was perfect, {wigTrain} of 8. On new parcels it called {wigNew} of 8 right. Your line called {lineTrain} of 8 on the past parcels and {lineNew} of 8 on the new ones.
                    {ship === 'line' ? ' You shipped your line, so the delivery team warned the right customers more often.' : ` You shipped the intern's rule, so the delivery team got ${8 - wigNew} of 8 parcels wrong on Monday.`}
                  </div>
                  <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)', margin: 0 }}>What counts is how a rule does on parcels it has never seen.</p>
                  <Saw lines={[
                    'The 8 past parcels both rules learned from are the training data.',
                    'The intern\'s rule fitted them so tightly it failed on new ones. That is overfitting.',
                    'Monday\'s parcels played the part of holdout rows: parcels kept out of training to test a rule before it ships, also called a test set.',
                    'Each answer a rule gives for a new parcel is a prediction.',
                  ]} />
                  <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Continue</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 'tycho' && (
        <div className="stack" style={{ gap: 16 }}>
          <TychoMap />
          <div className="row"><button type="button" className="btn btn-primary btn-wide" onClick={next}>Next: your job</button></div>
        </div>
      )}

      {step === 'memo' && (
        <div className="stack" style={{ gap: 16 }}>
          <p className="lead" style={{ color: 'var(--ink)', fontWeight: 650, margin: 0 }}>{story.premise}</p>
          <div className="play">
            <div className="stage card stack">
              <p style={{ margin: 0 }}>Your job is to take rules like the one you just built and run them for real. You gather the data, train the model, put it where people use it, and keep an eye on it once it is live.</p>
              <div className="row" style={{ gap: 8 }}><span className="chip">Week 1 of 13</span><span className="chip">Models live: 0 of 6</span></div>
              <div className="stack" style={{ gap: 6 }}>
                <b>What is ahead</b>
                <ol className="small" style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 4 }}>
                  {course.units.map(u => <li key={u.id}><strong>{u.title}.</strong> {AHEAD[u.id] ?? u.subtitle}</li>)}
                </ol>
              </div>
              <p className="small" style={{ margin: 0 }}>A note on names: Google renamed Vertex AI to Agent Platform. Older docs and videos use the old name; this game uses the new one.</p>
            </div>
            <div className="card stack">
              <span className="kicker">Your first ticket</span>
              <p style={{ margin: 0 }}>Tycho Market, the online shop, loses money on every order a customer returns.</p>
              <p className="lead" style={{ margin: 0, fontWeight: 800, color: 'var(--ink)' }}>They want to know which orders are likely to be returned, before the warehouse packs them.</p>
              <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={onDone}>Take the first ticket</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
