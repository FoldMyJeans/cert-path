import { useEffect, useMemo, useRef, useState } from 'react';
import { Speech } from './Beats';
import { Check } from './Cast';
import { Artefacts } from './Artefacts';
import { useMotion } from './motion';
import { bestLine, guessParcels, lineRule, machineRounds, newParcels, right, trainParcels, wigglyRule, wigglyZones, type Parcel } from '../content/tour';
import { story } from '../content/story';

// "How a model learns": about three minutes, before level 1. The player is the model first,
// then draws a rule, then watches the machine draw one, then falls into overfitting before it has a name.
// Every count on screen is computed from the rows in content/tour.ts.

type Step = 'guess' | 'rule' | 'machine' | 'trap' | 'memo';
const steps: [Step, string][] = [['guess', 'Guess'], ['rule', 'Your rule'], ['machine', 'The machine'], ['trap', 'New parcels'], ['memo', 'The job']];

const W = 640, H = 150, L = 24, R = 24;
const X = (km: number) => L + (km / 50) * (W - L - R);

/** Parcels on a distance line. Late ones are squares, on time ones are circles: shape, not only colour. */
function Line({ rows, cut, zones, guessOf, label }: { rows: Parcel[]; cut?: number; zones?: [number, number][]; guessOf?: (p: Parcel) => boolean; label: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {cut !== undefined && <rect x={X(cut)} y={14} width={X(50) - X(cut)} height={86} fill="#FFF4F2" />}
      {zones?.map(([a, b], i) => <rect key={i} x={X(a)} y={14} width={X(b) - X(a)} height={86} fill="#FFF4F2" stroke="#E0483B" strokeDasharray="4 3" />)}
      <line x1={L} x2={W - R} y1={100} y2={100} stroke="#C9CFD8" strokeWidth={2} />
      {[0, 10, 20, 30, 40, 50].map(k => <g key={k}><line x1={X(k)} x2={X(k)} y1={100} y2={106} stroke="#C9CFD8" /><text x={X(k)} y={124} textAnchor="middle" fontSize={13} fill="#5A6270">{k} km</text></g>)}
      {cut !== undefined && <>
        <line x1={X(cut)} x2={X(cut)} y1={8} y2={106} stroke="#16181D" strokeWidth={3} />
        <text x={X(cut) + 6} y={26} fontSize={13} fontWeight={800} fill="#B3261E">late past here</text>
      </>}
      {rows.map((p, i, all) => {
        // Up to three rows of dots; a parcel takes the first row where neither it nor a dashed ring around it touches another.
        const row: number[] = [];
        for (let j = 0; j <= i; j++) {
          const free = (r: number) => !all.slice(0, j).some((q, k) => row[k] === r && Math.abs(X(q.km) - X(all[j].km)) < 32);
          row[j] = [j % 2, 1 - (j % 2), 2].find(free) ?? j % 2;
        }
        const y = 84 - row[i] * 31;
        const wrong = guessOf ? guessOf(p) !== p.late : false;
        const c = p.late ? '#B3261E' : '#17733A';
        return (
          <g key={p.id} transform={`translate(${X(p.km)} ${y})`}>
            {p.late ? <rect x={-9} y={-9} width={18} height={18} rx={3} fill={c} /> : <circle r={9} fill="#fff" stroke={c} strokeWidth={3} />}
            {wrong && <circle r={15} fill="none" stroke="#16181D" strokeWidth={2} strokeDasharray="3 3" />}
          </g>
        );
      })}
    </svg>
  );
}

function Legend() {
  return (
    <p className="small row" style={{ gap: 16, margin: '6px 0 0' }}>
      <span><svg width="14" height="14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="2" fill="#B3261E" /></svg> arrived late</span>
      <span><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="#fff" stroke="#17733A" strokeWidth="2.5" /></svg> on time</span>
      <span><svg width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="#16181D" strokeWidth="1.5" strokeDasharray="3 2" /></svg> the rule got it wrong</span>
    </p>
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

  // Step 1: guess
  const [gi, setGi] = useState(0);
  const [guesses, setGuesses] = useState<boolean[]>([]);
  const shown = guessParcels[gi];
  const answered = guesses.length > gi;
  const hits = guesses.filter((g, i) => g === guessParcels[i].late).length;
  const guess = (late: boolean) => {
    if (answered) return;
    const ok = late === shown.late;
    setGuesses(g => [...g, late]);
    announce(`${shown.late ? 'Late' : 'On time'}. ${ok ? 'You got it.' : 'Not this one.'} ${hits + (ok ? 1 : 0)} of ${gi + 1} right.`);
  };

  // Step 2: your rule
  const best = useMemo(() => bestLine(trainParcels), []);
  // The slider survives a reload too, so a later step still uses the player's own line.
  const [cut, setCut] = useState(() => { try { const c = Number(sessionStorage.getItem('tycho.pmle.tour.cut')); return c > 0 ? c : 42; } catch { return 42; } });
  // A slider restored after a reload counts as moved, so its result and the next button show at once.
  const [moved, setMoved] = useState(() => { try { return !!sessionStorage.getItem('tycho.pmle.tour.cut'); } catch { return false; } });
  useEffect(() => { if (moved) try { sessionStorage.setItem('tycho.pmle.tour.cut', String(cut)); } catch { /* the slider starts over */ } }, [cut, moved]);
  const mine = right(lineRule(cut), trainParcels);
  const atBest = mine === best.score;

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
  const shipRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (step === 'machine' && trained) announce(`Training done. Wrong on ${machine.wrong[machine.wrong.length - 1]} percent of parcels, down from ${machine.wrong[0]}.`); }, [trained, step]);
  // Once training finishes the button appears: move focus to it, since the heading focus came earlier.
  useEffect(() => { if (step === 'machine' && trained) shipRef.current?.focus(); }, [trained, step]);

  // Step 4: the trap
  const yourCut = atBest ? cut : 20;
  const [ship, setShip] = useState<'line' | 'wiggly' | null>(null);
  const [revealed, setRevealed] = useState(false);
  const lineTrain = right(lineRule(yourCut), trainParcels), wigTrain = right(wigglyRule, trainParcels);
  const lineNew = right(lineRule(yourCut), newParcels), wigNew = right(wigglyRule, newParcels);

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
        <div className="play">
          <div className="stage card stack" style={{ alignItems: 'center', textAlign: 'center', gap: 10 }}>
            <span className="kicker">Parcel {gi + 1} of {guessParcels.length} · {shown.id}</span>
            <div className="row" style={{ gap: 28, justifyContent: 'center' }}>
              <div><div className="small">Distance</div><div className="h1" style={{ fontSize: 48 }}>{shown.km} km</div></div>
              <div><div className="small">Weather</div><div className="h1" style={{ fontSize: 48 }}>{shown.rain ? 'Rain' : 'Dry'}</div></div>
            </div>
            {answered && (
              <div className={`panel ${guesses[gi] === shown.late ? 'panel-good' : 'panel-warn'}`} style={{ alignSelf: 'stretch' }}>
                <b>It arrived {shown.late ? 'late' : 'on time'}</b>{guesses[gi] === shown.late ? 'You called it.' : 'Not this one. Keep going: you learn from the misses.'}
              </div>
            )}
            <p className="lead" aria-live="off" style={{ fontWeight: 800, color: 'var(--ink)' }}>Right so far: {hits} of {guesses.length}</p>
          </div>
          <div className="card stack">
            <Speech who="quality" text={gi === 0 ? 'Tycho Freight wants to know which parcels will be late, before they leave. Guess this one. You only see distance and weather.' : hits >= 4 ? 'More right than wrong now. What are you going on?' : 'Each answer teaches you something. Keep guessing.'} />
            {!answered ? (
              <div className="row">
                <button type="button" className="btn btn-primary" autoFocus={gi > 0} onClick={() => guess(true)}>Late</button>
                <button type="button" className="btn btn-quiet" onClick={() => guess(false)}>On time</button>
              </div>
            ) : gi < guessParcels.length - 1 ? (
              <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => setGi(i => i + 1)}>Next parcel</button>
            ) : (
              <>
                <div className="panel panel-info"><b>You just learned from examples</b>{hits >= 4
                  ? 'Nobody told you a rule. You saw parcels with their answers and started to see a pattern: long trips run late.'
                  : 'Nobody told you a rule, and some answers were still guesses. Look back at the late ones: most were long trips. That is a pattern, and the next step turns it into a rule.'}</div>
                <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Write the pattern down</button>
              </>
            )}
          </div>
        </div>
      )}

      {step === 'rule' && (
        <div className="play">
          <div className="stage card stack">
            <span className="kicker">Eight past parcels, by distance</span>
            <Line rows={trainParcels} cut={cut} guessOf={moved ? lineRule(cut) : undefined} label={`Eight parcels on a distance line. Your line is at ${cut} km. It gets ${mine} of 8 right.`} />
            <Legend />
            <label className="stack" style={{ gap: 6 }}>
              <span style={{ fontWeight: 800 }}>Your line: late past {cut} km</span>
              <input type="range" min={0} max={50} step={1} value={cut} className="slider" aria-label="Your line, in km"
                aria-valuetext={`${cut} km. ${mine} of 8 right.`}
                onChange={ev => { setCut(+ev.target.value); setMoved(true); }} />
            </label>
          </div>
          <div className="card stack">
            <Speech who="quality" text="Write your pattern as a rule. Past this distance, late. Before it, on time. Drag the line until it gets the most parcels right." />
            <p className="h2" aria-live="polite">{moved ? `${mine} of 8 right` : 'Drag the line to see how many it gets right.'}</p>
            {moved && atBest && <div className="panel panel-good"><b>{best.score} of 8 is the best a straight line can do</b>Two parcels break the pattern. No line gets all eight. That is normal: real data has odd ones out.</div>}
            {moved && !atBest && <span className="small">Keep sliding. The best line gets {best.score} of 8.</span>}
            {atBest && moved && <div className="panel panel-info"><b>That rule is a model</b>A model is a rule learned from examples. It takes what you know about a parcel and gives an answer.</div>}
            <button type="button" className="btn btn-primary btn-wide" disabled={!moved || !atBest} onClick={next}>Hand it to the machine</button>
          </div>
        </div>
      )}

      {step === 'machine' && (
        <div className="play">
          <div className="stage stack">
            <Artefacts version={round} art={[
              { kind: 'table', title: 'Past parcels: 10,000 rows like these', cols: ['parcel', 'distance', 'weather', 'weekday', 'late?'], label: 4,
                rows: [['F-10233', '31 km', 'dry', 'Mon', 'yes'], ['F-10234', '6 km', 'rain', 'Mon', 'no'], ['F-10235', '19 km', 'rain', 'Tue', 'yes'], ['F-10236', '44 km', 'dry', 'Tue', 'yes'], ['F-10237', '13 km', 'dry', 'Wed', 'no']] },
              { kind: 'curve', title: 'Training: share of parcels it gets wrong', x: 'rounds of trying rules', y: '% wrong',
                series: [{ name: 'wrong, on the 10,000 past parcels', pts: machine.wrong.slice(0, Math.max(1, round)), tone: 'good' }],
                says: `Wrong on ${machine.wrong[0]} percent at the start, ${machine.wrong[Math.max(0, round - 1)]} percent now.` },
            ]} />
          </div>
          <div className="card stack">
            <Speech who="quality" text="You checked 8 parcels by hand. The machine checks 10,000 in a second. It tries a line, counts its misses, moves the line, and keeps what misses less." />
            {!trained ? <p className="lead">Training… round {round} of {machine.wrong.length}</p> : (
              <>
                <div className="panel panel-good"><b>It found a rule</b>Late past {machine.cutDry} km on dry days, past {machine.cutRain} km in rain. Wrong on {machine.wrong[machine.wrong.length - 1]} percent of past parcels, down from {machine.wrong[0]}. It used the rain. You mostly did not.</div>
                <div className="panel panel-plain">
                  <b>Now the words</b>
                  <span style={{ display: 'block' }}><strong>Example:</strong> one row, one past parcel.</span>
                  <span style={{ display: 'block' }}><strong>Features:</strong> the columns the model looks at: distance, weather, weekday.</span>
                  <span style={{ display: 'block' }}><strong>Label:</strong> the answer it learns to give: late or not. Marked in the table.</span>
                  <span style={{ display: 'block' }}><strong>Training:</strong> trying rules on examples until the misses stop falling.</span>
                </div>
                <button type="button" className="btn btn-primary btn-wide" ref={shipRef} onClick={next}>Ship a rule</button>
              </>
            )}
          </div>
        </div>
      )}

      {step === 'trap' && (
        <div className="play">
          <div className="stage card stack">
            <span className="kicker">{revealed ? 'Eight new parcels, never seen by either rule' : 'Two rules on the eight past parcels'}</span>
            <div>
              <span className="small" style={{ fontWeight: 800 }}>Your line: {revealed ? lineNew : lineTrain} of 8 right</span>
              <Line rows={revealed ? newParcels : trainParcels} cut={yourCut} guessOf={lineRule(yourCut)} label={`Your line at ${yourCut} km gets ${revealed ? lineNew : lineTrain} of 8 right.`} />
            </div>
            <div>
              <span className="small" style={{ fontWeight: 800 }}>The wiggly rule: {revealed ? wigNew : wigTrain} of 8 right</span>
              <Line rows={revealed ? newParcels : trainParcels} zones={wigglyZones} guessOf={wigglyRule} label={`The wiggly rule marks three late zones. It gets ${revealed ? wigNew : wigTrain} of 8 right.`} />
            </div>
            <Legend />
          </div>
          <div className="card stack">
            {!revealed ? (
              <>
                <Speech who="cost" text={`An intern wrote a second rule. Three late zones, and it gets all ${wigTrain} past parcels right. Yours gets ${lineTrain}. Freight starts using one on Monday.`} />
                <p className="lead" style={{ fontWeight: 800, color: 'var(--ink)' }}>Which rule do you ship?</p>
                <div className="opts" role="group" aria-label="Which rule to ship">
                  <button type="button" className="opt" aria-pressed={ship === 'line'} onClick={() => setShip('line')}><span>Your line, {lineTrain} of 8</span></button>
                  <button type="button" className="opt" aria-pressed={ship === 'wiggly'} onClick={() => setShip('wiggly')}><span>The wiggly rule, {wigTrain} of 8</span></button>
                </div>
                <button type="button" className="btn btn-primary btn-wide" disabled={!ship} onClick={() => { setRevealed(true); announce(`Monday. On new parcels your line gets ${lineNew} of 8, the wiggly rule ${wigNew} of 8.`); }}>Ship it. Fast forward to Monday</button>
              </>
            ) : (
              <>
                <div className={`panel ${ship === 'line' && lineNew >= wigNew ? 'panel-good' : 'panel-warn'}`}>
                  <b>Monday: your line {lineNew} of 8, the wiggly rule {wigNew} of 8</b>
                  {ship === 'line'
                    ? `You shipped your line. On parcels it never saw it got ${lineNew} of 8, ${lineNew > wigNew ? 'more than' : lineNew === wigNew ? 'as many as' : 'fewer than'} the wiggly rule: dispatch planned ${8 - lineNew} of 8 wrong.`
                    : `You shipped the wiggly rule. It learned the old parcels by heart, odd ones included, and new parcels have their own odd ones: dispatch planned ${8 - wigNew} of 8 wrong.`}
                </div>
                <div className="panel panel-plain">
                  <b>Now the words</b>
                  <span style={{ display: 'block' }}><strong>Overfitting:</strong> a model that learned its examples by heart, quirks and all, and fails on new rows.</span>
                  <span style={{ display: 'block' }}><strong>Held back rows:</strong> rows you never train on, kept to test the model before it ships. Often called the test set.</span>
                  <span style={{ display: 'block' }}><strong>Prediction:</strong> the model's answer for a row it has not seen.</span>
                </div>
                <Speech who="quality" text={`${wigTrain} of 8 on rows it learned from. ${wigNew} of 8 on rows it never saw. Only the second number counts.`} />
                <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Continue</button>
              </>
            )}
          </div>
        </div>
      )}

      {step === 'memo' && (
        <div className="play">
          <div className="stage card stack">
            <span className="kicker">Every model, every level</span>
            <ol className="loopmap">
              {[['Data', 'Examples with answers. Bad rows make bad models.'], ['Train', 'Try rules on the training rows, keep what misses least. Judge it on rows held back.'], ['Serve', 'Answer new rows, fast enough, cheap enough.'], ['Watch', 'The world changes. Notice before the customers do.']].map(([t, d], i) => (
                <li key={t}><span className="loopnum">{i + 1}</span><strong>{t}</strong><span>{d}</span></li>
              ))}
            </ol>
            <p className="small" style={{ margin: 0 }}>Every level is one of these four going wrong.</p>
          </div>
          <div className="card stack">
            <span className="kicker">Memo from the board</span>
            <p className="lead" style={{ color: 'var(--ink)', fontWeight: 650 }}>{story.premise}</p>
            <div className="row" style={{ gap: 8 }}><span className="chip">Week 1 of 13</span><span className="chip">Models live: 0 of 6</span></div>
            <Speech who="job" text="Asked: tell us which orders will come back as returns. Tycho Market." />
            <div className="panel panel-good"><span className="row" style={{ gap: 8, flexWrap: 'nowrap' }}><Check ok /><b style={{ margin: 0 }}>You know what a model is</b></span>A rule learned from examples, judged on rows it never saw. The rest of the game is doing that at Tycho, on Google Cloud.</div>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={onDone}>Take the first ticket</button>
          </div>
        </div>
      )}
    </div>
  );
}
