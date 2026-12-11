import { useEffect, useRef, useState } from 'react';
import type { Sim, SimEdge, SimNode, Tone } from '../engine/types';
import { Diagram } from './Diagram';
import { Check } from './Cast';
import { Speech } from './Beats';
import { useMotion } from './motion';
import { Route } from './Route';
import { stops } from '../content/course';

// "From a mess to an answer": the tour before the first level. It assumes the player knows nothing.
// One city, one file, one question. Each word is named only after the player has seen it work.
// Facts: T1 (SAFE_CAST gives NULL), T2 (AVG skips NULL), T3 (CSV loads into a table with a schema),
// T4 (buckets hold objects), T5 (datasets hold tables), T6 (Data Studio, was Looker Studio), T7 (columns read set the cost).

const n = (id: string, label: string, meter?: string, tone?: Tone, dashed?: boolean): SimNode => ({ id, label, meter, tone, dashed });
const e = (from: string, to: string, flow = 2, tone?: Tone): SimEdge => ({ from, to, flow, tone });

type Step = 'count' | 'ride' | 'clean' | 'load' | 'ask' | 'show' | 'map';
const steps: [Step, string][] = [['count', 'Count'], ['ride', 'Ride'], ['clean', 'Clean'], ['load', 'Load'], ['ask', 'Ask'], ['show', 'Show'], ['map', 'The map']];
const order = steps.map(s => s[0]);
const TOUR_KEY = 'tycho.adp.tour';

/** The pipeline grows one solid box per step. Everything not built yet is dashed. */
function pipeline(upTo: number, extra: { meter?: Partial<Record<string, string>>; flow?: boolean; stale?: boolean } = {}): Sim {
  const parts: [string, string, string][] = [
    ['docks', 'Docks', '60 stations'], ['file', 'Ride files', 'one a day'], ['clean', 'Clean', 'copies out'],
    ['table', 'rides table', 'one row a ride'], ['dash', 'Dashboard', 'for the city'],
  ];
  // A part not built yet has no name: the player meets each word only once they have seen what it does.
  const nodes = parts.map(([id, label, meter], i) => i < upTo || i === 0
    ? n(id, label, extra.meter?.[id] ?? meter, i >= upTo ? 'idle' : id === 'dash' && extra.stale ? 'warn' : undefined, i >= upTo)
    : n(id, `Step ${i + 1}`, 'not built yet', 'idle', true));
  const edges = parts.slice(1).map(([id], i) => e(parts[i][0], id, i + 1 < upTo && extra.flow ? 2 : 0));
  return { nodes, edges };
}

interface Row { id: number; from: string; to: string; start: string; minutes: number | 'N/A' | null; email: string; copy?: boolean }
const rows: Row[] = [
  { id: 5530, from: 'Harbour St', to: 'Union Sq', start: '07:41', minutes: 12, email: 'maya.l@example.com' },
  { id: 5531, from: 'Harbour St', to: 'Mill Lane', start: '07:52', minutes: 18, email: 'tom.r@example.com' },
  { id: 5531, from: 'Harbour St', to: 'Mill Lane', start: '07:52', minutes: 18, email: 'tom.r@example.com', copy: true },
  { id: 5532, from: 'Park Ave', to: 'Harbour St', start: '08:03', minutes: 9, email: 'ana.p@example.com' },
  { id: 5533, from: 'Harbour St', to: 'Union Sq', start: '08:10', minutes: 15, email: 'kai.w@example.com' },
  { id: 5534, from: 'Mill Lane', to: 'Park Ave', start: '08:14', minutes: 11, email: 'lena.o@example.com' },
  { id: 5535, from: 'Harbour St', to: 'Union Sq', start: '08:12', minutes: 14, email: 'sam.d@example.com' },
  { id: 5536, from: 'Harbour St', to: 'Park Ave', start: '08:20', minutes: 'N/A', email: 'ivo.b@example.com' },
];
const COPY = 2, BAD = 7;

type Q = { id: string; label: string; line: string; cols: [string, string]; result: [string, number][]; right: boolean; reply: string };
const questions: Q[] = [
  { id: 'station', label: 'for each station', line: 'GROUP BY start_station', cols: ['start_station', 'rides'], right: true,
    result: [['Harbour St', 2120], ['Union Sq', 640], ['Mill Lane', 410], ['Park Ave', 380]],
    reply: 'In November, 2,120 rides left Harbour St before 9 and only 530 ended there. It loses about 50 bikes a morning from 30 docks. That is the station that runs out.' },
  { id: 'end', label: 'for each end station', line: 'GROUP BY end_station', cols: ['end_station', 'rides'], right: false,
    result: [['Union Sq', 1980], ['Mill Lane', 870], ['Park Ave', 740], ['Harbour St', 530]],
    reply: 'That counts bikes arriving. A station runs out where bikes leave, not where they land.' },
  { id: 'length', label: 'for each ride length', line: 'GROUP BY minutes', cols: ['minutes', 'rides'], right: false,
    result: [['9', 610], ['12', 880], ['14', 970], ['18', 760]],
    reply: 'True, but it does not say where. The city asked which stations run out.' },
];

function Done({ items }: { items: [string, boolean][] }) {
  return (
    <div className="stack" style={{ gap: 6 }} aria-label="Done when">
      <span className="small" style={{ fontWeight: 800 }}>Done when</span>
      {items.map(([t, ok]) => (
        <span key={t} className="row" style={{ gap: 8, flexWrap: 'nowrap', color: ok ? 'var(--green-text)' : 'var(--body)', fontWeight: 650, fontSize: 15 }}>
          {ok ? <Check ok size={20} /> : <span aria-hidden="true" style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid var(--line-strong)', flex: 'none' }} />}
          {t}<span className="sr">{ok ? ', done' : ', not yet'}</span>
        </span>
      ))}
    </div>
  );
}

function Named({ terms }: { terms: [string, string][] }) {
  return (
    <div className="panel panel-info">
      <span className="kicker" style={{ color: '#12366F' }}>New words</span>
      {terms.map(([t, d]) => <span key={t} style={{ display: 'block', marginTop: 4 }}><strong>{t}:</strong> {d}</span>)}
    </div>
  );
}

const fmt = (m: Row['minutes'], blank: boolean) => (m === 'N/A' ? (blank ? null : 'N/A') : m);

export function Tutorial({ onDone }: { onDone: (r: { skipped: boolean; blankFirst: boolean | null }) => void }) {
  const { announce } = useMotion();
  // A reload in the middle of the tour comes back to the same step, with what the steps before it built.
  const [at] = useState(() => { const v = sessionStorage.getItem(TOUR_KEY) as Step | null; return v && order.includes(v) ? order.indexOf(v) : 0; });
  const past = (s: Step) => at > order.indexOf(s);
  const [step, setStep] = useState<Step>(order[at]);
  const [told, setTold] = useState(at > 0 ? 3 : 0); // the three counts appear one at a time
  const [rode, setRode] = useState(past('ride'));
  const [opened, setOpened] = useState(past('ride'));
  const [raw, setRaw] = useState(!past('ride'));
  const [picked, setPicked] = useState<number | null>(null);
  const [removed, setRemoved] = useState(past('clean'));
  const [fix, setFix] = useState<null | 'zero' | 'blank'>(past('clean') ? 'blank' : null);
  const [firstFix, setFirstFix] = useState<null | 'zero' | 'blank'>(past('clean') ? 'blank' : null);
  const [loaded, setLoaded] = useState(past('load') ? 39870 : 0);
  const [q, setQ] = useState<Q | null>(past('ask') ? questions[0] : null);
  const [tried, setTried] = useState<string[]>(past('ask') ? [questions[0].id] : []);
  const [pinned, setPinned] = useState(past('show'));
  useEffect(() => { sessionStorage.setItem(TOUR_KEY, step); }, [step]);
  const finish = (r: { skipped: boolean; blankFirst: boolean | null }) => { sessionStorage.removeItem(TOUR_KEY); onDone(r); };
  const [mapBeat, setMapBeat] = useState(0);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, [step]);

  // The file shows as raw text for a moment, then snaps into a grid: the same rows, two ways.
  useEffect(() => {
    if (!opened) return;
    const t = setTimeout(() => setRaw(false), 1400);
    return () => clearTimeout(t);
  }, [opened]);

  // The row counter runs up while the file loads.
  useEffect(() => {
    if (step !== 'load' || loaded === 0 || loaded >= 39870) return;
    const t = setTimeout(() => setLoaded(v => Math.min(39870, v + 6645)), 120);
    return () => clearTimeout(t);
  }, [step, loaded]);

  const idx = order.indexOf(step);
  const next = () => setStep(order[idx + 1]);

  const blank = fix === 'blank';
  const kept = rows.filter((_, i) => !(removed && i === COPY));
  const nums = kept.map(r => (r.minutes === 'N/A' ? (fix === 'zero' ? 0 : fix === 'blank' ? null : 'N/A') : r.minutes));
  const avg = nums.some(v => v === 'N/A') ? null : (() => { const v = nums.filter((x): x is number => typeof x === 'number'); return v.reduce((a, b) => a + b, 0) / v.length; })();
  const cleaned = removed && fix === 'blank';
  // What the two fixes would give on the rows as they stand now, copy removed or not, so the words always match the footer.
  const known = kept.map(r => r.minutes).filter((x): x is number => typeof x === 'number');
  const sum = known.reduce((a, b) => a + b, 0);
  const zeroAvg = (sum / (known.length + 1)).toFixed(1), blankAvg = (sum / known.length).toFixed(1);

  const upTo = { count: 0, ride: rode ? (opened ? 2 : 1) : 0, clean: cleaned ? 3 : 2, load: loaded >= 39870 ? 4 : 3, ask: 4, show: pinned ? 5 : 4, map: 5 }[step];
  const sim = pipeline(upTo, {
    flow: step === 'show' && pinned, // nothing flows on the map step: the point there is that nobody loaded last night's file
    stale: step === 'map' && mapBeat >= 1,
    meter: { table: loaded ? `${Math.min(loaded, 39870).toLocaleString('en-US')} rows` : undefined, dash: step === 'map' && mapBeat >= 1 ? 'rides to 30 Nov' : undefined },
  });

  const title: Record<Step, string> = {
    count: 'One count, three answers',
    ride: 'Data starts somewhere',
    clean: 'Find the rows the city would not count',
    load: 'Put the rides where you can ask about them',
    ask: 'Answer the city\'s question',
    show: 'Give the city something to look at',
    map: 'That is the whole job',
  };

  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="small" style={{ fontWeight: 650 }}>From a mess to an answer · about 4 minutes</div>
          <h1 className="h2" ref={h1} tabIndex={-1}>{title[step]}</h1>
        </div>
        <div className="row" style={{ gap: 16 }}>
          <div className="beats" aria-label={`Step ${idx + 1} of ${steps.length}`}>
            {steps.map(([s, l], i) => <span key={s} className="beat" data-on={i < idx ? 'done' : i === idx ? 'now' : 'later'}><i /><span>{l}</span></span>)}
            <span className="beat-count" aria-hidden="true">{idx + 1} of {steps.length}</span>
          </div>
          {step !== 'map' && <button type="button" className="linkbtn" onClick={() => finish({ skipped: true, blankFirst: null })}>I know the basics, skip</button>}
        </div>
      </div>

      <div className="play">
        <div className="stage stack" style={{ gap: 12 }}>
          {step === 'count' ? (
            <div className="card stack counts" aria-live="polite">
              <span className="kicker">Rides last month, according to</span>
              {[['Gus, operations', '41,200'], ['Bea, finance', '38,950'], ['The app', '44,010']].map(([who, v], i) => (
                <div key={who} className="countrow" data-on={i < told || undefined}>
                  <span>{who}</span><b className="bill">{i < told ? v : '?'}</b>
                </div>
              ))}
            </div>
          ) : (
            // On the grid and the query steps the data is the task, so the pipeline steps aside and returns on the next step, one box more solid.
            step === 'clean' || step === 'ask' ? null : <div className="tour-pipe">
              <Diagram sim={sim} frames={[pipeline(5)]} key="tour" version={`${step}-${upTo}-${mapBeat}`}
                label={`Tycho Bikes. ${sim.nodes.map(x => `${x.label}${x.dashed ? ', not built yet' : x.meter ? `: ${x.meter}` : ''}`).join('. ')}.`} />
            </div>
          )}

          {step === 'ride' && rode && !opened && (
            <div className="card record" aria-label="Ride 5535">
              <span className="small" style={{ fontWeight: 800 }}>One ride</span>
              <dl>
                <dt>ride</dt><dd>5535</dd><dt>from</dt><dd>Harbour St</dd><dt>to</dt><dd>Union Sq</dd>
                <dt>start</dt><dd>08:12</dd><dt>minutes</dt><dd>14</dd>
              </dl>
            </div>
          )}

          {((step === 'ride' && opened) || step === 'clean') && (
            <div className="card grid-card">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="small mono" style={{ fontWeight: 700 }}>rides_2026-11-30.csv · 8 of 1,329 rows</span>
                {step === 'ride' && <button type="button" className="linkbtn" onClick={() => setRaw(r => !r)}>{raw ? 'Show as a grid' : 'Show as text'}</button>}
              </div>
              {raw && step === 'ride' ? (
                <pre className="sql mono" aria-label="The file as text">{'ride,from,to,start,minutes,email\n' + rows.map(r => `${r.id},${r.from},${r.to},${r.start},${r.minutes},${r.email}`).join('\n')}</pre>
              ) : (
                <div className="tscroll">
                  <table className="ridegrid">
                    <thead><tr><th scope="col" data-num>ride</th><th scope="col">from</th><th scope="col">to</th><th scope="col">start</th><th scope="col" data-num>minutes</th><th scope="col">email</th></tr></thead>
                    <tbody>
                      {rows.map((r, i) => {
                        const gone = removed && i === COPY;
                        const bad = (i === COPY && !removed) || (i === BAD && fix !== 'blank');
                        const shown = i === BAD && fix === 'zero' ? 0 : fmt(r.minutes, blank);
                        const cells = [r.id, r.from, r.to, r.start, shown ?? 'blank', r.email];
                        const flagged = picked === i;
                        return (
                          <tr key={i} data-struck={gone || undefined} data-picked={flagged || undefined} data-tone={step === 'clean' && fix && i === BAD ? (fix === 'blank' ? 'good' : 'warn') : undefined}>
                            {cells.map((c, j) => (
                              <td key={j} data-null={(j === 4 && shown === null) || undefined} data-num={(j === 0 || j === 4) && typeof c === 'number' || undefined}>
                                {j === 0 && step === 'clean' && !gone
                                  ? <button type="button" className="rowbtn" aria-pressed={flagged} onClick={() => { const j = i === COPY - 1 ? COPY : i; setPicked(j); announce(j === COPY ? 'Ride 5531 again.' : i === BAD ? 'Ride 5536. Minutes says N/A.' : `Ride ${r.id} looks fine.`); }}>{c}<span className="sr">{bad && removed === false && i === COPY ? '' : ''}, check this row</span></button>
                                  : c}
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              {step === 'clean' && (
                <div className="summary mono" role="status">
                  <span>Rides <b>{kept.length}</b></span>
                  <span>Average minutes <b data-tone={avg === null ? 'bad' : fix === 'zero' ? 'warn' : 'good'}>{avg === null ? 'cannot work it out' : avg.toFixed(1)}</b></span>
                  {avg === null && <span className="small" style={{ fontFamily: 'Figtree, sans-serif' }}>N/A is not a number.</span>}
                </div>
              )}
              {step === 'clean' && <p className="small" style={{ margin: '8px 4px 0' }}>The email column is personal. Nothing here needs it; the last stop, the City Window, decides who may see it.</p>}
            </div>
          )}

          {step === 'load' && (
            <div className="card stack" style={{ gap: 10 }}>
              <span className="small mono" style={{ fontWeight: 700 }}>tycho-bikes-raw / rides_2026-11-*.csv · 30 files</span>
              <span className="small" style={{ fontWeight: 800 }}>The table's columns, and what each may hold</span>
              <div className="schema mono">
                {[['ride_id', 'number'], ['start_station', 'text'], ['end_station', 'text'], ['start_time', 'time'], ['minutes', 'number'], ['email', 'text']].map(([c, t]) => (
                  <span key={c}><b>{c}</b> {t}</span>
                ))}
              </div>
              {loaded > 0 && <span className="h2 bill" aria-live="off">bikes.rides · {Math.min(loaded, 39870).toLocaleString('en-US')} rows</span>}
            </div>
          )}

          {step === 'ask' && (
            <div className="card stack" style={{ gap: 10 }}>
              <pre className="sql mono" aria-label="The query">
                <b>SELECT</b> {q ? q.cols[0] : '?'}, <b>COUNT</b>(*) <b>AS</b> rides{'\n'}<b>FROM</b> bikes.rides{'\n'}<b>WHERE</b> start_time <b>BETWEEN</b> '07:00' <b>AND</b> '09:00'{'\n'}{q ? <b>{q.line}</b> : <span className="chip-slot">GROUP BY ?</span>}
              </pre>
              {q && (
                <>
                  <div className="qstats"><span className="qread" data-tone="good">Read 2 of 6 columns</span><span>0.4 s</span></div>
                  <div className="tscroll"><table className="ridegrid"><thead><tr><th>{q.cols[0]}</th><th data-num>{q.cols[1]}</th></tr></thead>
                    <tbody>{q.result.map(([k, v]) => <tr key={k}><td>{k}</td><td data-num>{v.toLocaleString('en-US')}</td></tr>)}</tbody></table></div>
                </>
              )}
            </div>
          )}

          {(step === 'show' && pinned) || step === 'map' ? (
            <figure className="art art-tile" data-tone={step === 'map' && mapBeat >= 1 ? 'warn' : undefined} style={{ margin: 0 }}
              aria-label={`Dashboard tile: morning rides out, by station. Harbour St 2,120. ${step === 'map' && mapBeat >= 1 ? 'Still rides to 30 November. Yesterday\'s file is not loaded.' : 'Rides to 30 November.'}`}>
              <div className="tile-top"><span className="tile-title">Morning rides out, by station</span>
                <span className="tile-fresh" data-tone={step === 'map' && mapBeat >= 1 ? 'warn' : undefined}>{step === 'map' && mapBeat >= 1 ? 'Wed 7:00 · still rides to 30 Nov' : 'Rides to 30 Nov'}</span></div>
              <div className="tile-bars" aria-hidden="true">
                {questions[0].result.map(([k, v]) => <div key={k} className="tile-bar"><span className="tb-k">{k}</span><span className="tb-v" style={{ width: `${(v / 2120) * 100}%`, background: k === 'Harbour St' ? 'var(--ink)' : undefined }} /><span className="tb-n">{v.toLocaleString('en-US')}</span></div>)}
              </div>
            </figure>
          ) : null}
        </div>

        <div className="card stack">
          {step === 'count' && (
            <>
              <Speech who="nell" bust text="Morning. I am Nell. I run Tycho Bikes, and until today I also ran the numbers. The city asked one question: how many rides did we have last month?" />
              {told < 3
                ? <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => { setTold(3); announce('Gus says 41,200. Bea says 38,950. The app says 44,010.'); }}>Ask the team</button>
                : <>
                  <Speech who="nell" mood="worried" text="Same month. Same bikes. Before you say who is right, look at what they counted. The city's contract is up in 12 weeks." />
                  <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Look at the rides</button>
                </>}
            </>
          )}

          {step === 'ride' && (
            <>
              {!rode ? (
                <>
                  <p className="lead">Tycho Bikes has 900 bikes at 60 stations in Port Alder. A rider just docked at Union Sq.</p>
                  <button type="button" className="btn btn-primary btn-wide" onClick={() => { setRode(true); announce('Ride 5535 saved.'); }}>End the ride</button>
                </>
              ) : !opened ? (
                <>
                  <p className="lead">The dock wrote down the ride: where, when, how long. That one row of facts is what every answer in this game is made of.</p>
                  <Named terms={[['Record', 'one row of facts about one thing. Here, ride 5535.'], ['File', 'data saved in one piece. Here, one day of rides.']]} />
                  <p className="lead">The docks save each day's rides in one file.</p>
                  <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => { setOpened(true); announce('Yesterday\'s file. 1,329 rides.'); }}>Open a day's file</button>
                </>
              ) : (
                <>
                  <p className="lead">The same rides, first as plain text, then as a grid. Each line is one ride. Commas split the facts.</p>
                  <Named terms={[
                    ['CSV', 'a file where each line is one record and commas split the values.'],
                    ['Row', 'one record laid out across the grid.'],
                    ['Column', 'one kind of fact, the same for every row. Here, minutes.'],
                  ]} />
                </>
              )}
              <Done items={[['See one ride as data', rode], ['Open a day\'s file', opened]]} />
              {opened && <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Continue</button>}
            </>
          )}

          {step === 'clean' && (
            <>
              <p className="lead">Two of these rows would give the city a wrong answer. Tap a ride number to check its row.</p>
              {picked !== null && picked !== COPY && picked !== BAD && <div className="panel panel-plain"><b>Ride {rows[picked].id} looks fine</b>A real ride with a real time. Keep looking.</div>}
              {picked === COPY && !removed && (
                <div className="panel panel-warn"><b>Ride 5531, twice</b>Two rows, same ride, same time, same minutes. The dock lost signal and sent it again.
                  <button type="button" className="btn btn-ink" style={{ marginTop: 10 }} onClick={() => { setRemoved(true); setPicked(null); announce('Copy removed. 7 rides.'); }}>Remove the copy</button></div>
              )}
              {removed && <div className="panel panel-good"><b>Copy removed</b>The count went from 8 to 7. Every copy left in makes the count too big.</div>}
              {removed && !cleaned && <Named terms={[['Duplicate', 'the same record twice. It makes every count too big.']]} />}
              {(picked === BAD || fix === 'zero') && fix !== 'blank' && (
                <div className="panel panel-warn"><b>Ride 5536: minutes says N/A</b>That is text, in a column of numbers. So nothing can be added up. What do you put there?
                  {fix === null && (
                    <div className="opts" role="group" aria-label="Fix for N/A" style={{ marginTop: 10 }}>
                      <button type="button" className="opt" aria-label="Make it 0" onClick={() => { setFix('zero'); setFirstFix(f => f ?? 'zero'); announce(`Average ${zeroAvg} minutes.`); }}><span className="mark" aria-hidden="true" /><span>Make it 0</span></button>
                      <button type="button" className="opt" aria-label="Leave it blank" onClick={() => { setFix('blank'); setFirstFix(f => f ?? 'blank'); announce(`Average ${blankAvg} minutes.`); }}><span className="mark" aria-hidden="true" /><span>Leave it blank</span></button>
                    </div>
                  )}
                  {fix === 'zero' && <>
                    <span style={{ display: 'block', marginTop: 8 }}>The average dropped to <strong>{zeroAvg}</strong>. Nobody rode for 0 minutes, so the 0 pulls every average down. Without the 0, these rows average {blankAvg}.</span>
                    <button type="button" className="btn btn-ink" style={{ marginTop: 10 }} autoFocus onClick={() => { setFix('blank'); announce(`Average ${blankAvg} minutes.`); }}>Leave it blank instead</button>
                  </>}
                </div>
              )}
              {fix === 'blank' && <div className="panel panel-good"><b>Left blank: {blankAvg} minutes</b>Blank means we do not know. The average skips it. {firstFix === 'zero' ? 'You tried 0 first. ' : ''}{`On these rows a 0 would say ${zeroAvg}, and nobody rides for 0 minutes.`}</div>}
              {cleaned && (
                <>
                  <Speech who="ines" mood="pleased" text="For the record, that is a count I would stand behind. Every ride once. Unknowns left unknown." />
                  <Named terms={[
                    ['Duplicate', 'the same record twice. It makes every count too big.'],
                    ['Null', 'a blank that means "we do not know". Averages skip it. In BigQuery tables it shows as NULL.'],
                    ['Data type', 'what a column may hold: numbers, text or times. N/A is text, so it does not fit a number column.'],
                    ['Cleaning', 'fixing records so the answers are true. Clean before you count.'],
                  ]} />
                  <p className="small" style={{ margin: 0 }}>Eight rows, so you cleaned them by hand before loading. At Tycho's full size, in the Intake, every row loads first and SQL cleans them inside BigQuery.</p>
                  <p className="lead">The same two fixes ran on the whole month. Cleaned, November had <b>39,870</b> rides. Now all three counts make sense:</p>
                  <ul className="reconcile">
                    <li><b>The app, 44,010.</b> It counted every copy the docks resent.</li>
                    <li><b>Gus, 41,200.</b> He counted every bike that left a dock, and 1,330 of those were his own vans moving bikes.</li>
                    <li><b>Bea, 38,950.</b> She counted payments, and 920 rides were free with a first ride code.</li>
                  </ul>
                </>
              )}
              <Done items={[['Every ride counts once', removed], ['The average is a real number', fix === 'blank']]} />
              {cleaned && <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Continue</button>}
            </>
          )}

          {step === 'load' && (
            <>
              <p className="lead">The month's 30 files sit in cloud storage. You can open them, but you cannot ask them questions fast. Load the rides into a table.</p>
              {loaded === 0
                ? <>
                  <Named terms={[
                    ['Bucket', 'a place in the cloud that holds files. Google\'s is Cloud Storage. Here, tycho-bikes-raw.'],
                    ['Load', 'copy a file\'s rows into a table.'],
                  ]} />
                  <button type="button" className="btn btn-primary btn-wide" onClick={() => { setLoaded(6645); announce('Loading. 39,870 rides in the table.'); }}>Load into a table</button>
                </>
                : <Named terms={[
                  ['Table', 'rows and columns a computer can search fast. One row per ride.'],
                  ['Schema', 'a table\'s list of columns and the type of each.'],
                  ['Warehouse', 'where tables live so people can ask them questions. Google\'s is BigQuery.'],
                ]} />}
              <Done items={[['Every ride is in a table', loaded >= 39870]]} />
              {loaded >= 39870 && <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Continue</button>}
            </>
          )}

          {step === 'ask' && (
            <>
              <Speech who="ines" text="Which stations run out of bikes in the morning? That is what the contract is about." />
              <p className="lead">The question is half written. Count morning rides out, 7:00 to 9:00. Pick how to split the count.</p>
              <div className="opts" role="group" aria-label="Split the count">
                {questions.map(x => (
                  <button key={x.id} type="button" className="opt" aria-pressed={q?.id === x.id} disabled={tried.includes(x.id) && !x.right && q?.id !== x.id && !!q?.right}
                    onClick={() => { setQ(x); setTried(t => [...t, x.id]); announce(`${x.result.map(([k, v]) => `${k} ${v.toLocaleString("en-US")}`).join(', ')}. ${x.reply}`); }}>
                    <span className="mark" aria-hidden="true" /><span>{x.label}</span>
                  </button>
                ))}
              </div>
              {q && <div className={`panel ${q.right ? 'panel-good' : 'panel-warn'}`}><b>{q.right ? 'That answers it' : 'Not the question'}</b>{q.reply}</div>}
              {q?.right && <Named terms={[
                ['Query', 'a question asked of a table. It reads the rows and gives back an answer.'],
                ['SQL', 'the language the query is written in. You just wrote one by picking.'],
                ['Dataset', 'a folder of tables. In bikes.rides, the dataset is bikes.'],
              ]} />}
              <Done items={[['Answer the city\'s question', !!q?.right]]} />
              {q?.right && <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Continue</button>}
            </>
          )}

          {step === 'show' && (
            <>
              <p className="lead">Ines will not run a query every morning. Give her something to look at.</p>
              {!pinned
                ? <button type="button" className="btn btn-primary btn-wide" onClick={() => { setPinned(true); announce('Pinned. The dashboard shows morning rides by station. Data flows from the docks to the dashboard.'); }}>Pin it as a chart</button>
                : <>
                  <p className="lead">The rides now flow all the way from the docks to a chart the city can open.</p>
                  <Named terms={[
                    ['Dashboard', 'charts people check without writing a query. Google\'s free one is Data Studio (it used to be called Looker Studio).'],
                    ['Pipeline', 'the path data takes from where it is made to where it is used. You just built one.'],
                  ]} />
                </>}
              <Done items={[['The city can see the answer', pinned]]} />
              {pinned && <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Continue</button>}
            </>
          )}

          {step === 'map' && (
            <>
              {mapBeat === 0 && (
                <>
                  <p className="lead">It is Wednesday 2 December, 7:00. Yesterday's file landed in the bucket overnight. Look at the chart.</p>
                  <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => { setMapBeat(1); announce('The chart still stops at 30 November. Yesterday\'s file is not loaded.'); }}>Check the chart</button>
                </>
              )}
              {mapBeat === 1 && (
                <>
                  <div className="panel panel-warn"><b>Still 30 November</b>The file is in the bucket, but nobody loaded it. Tomorrow there is another file. And the day after. Someone has to do this every night. And the file has riders' emails in it. Should the city see those?</div>
                  <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => setMapBeat(2)}>Show me the job</button>
                </>
              )}
              {mapBeat === 2 && (
                <>
                  <p className="lead">You did the first two stops by hand. The game is the whole route, done so it holds up.</p>
                  <div className="panel panel-info"><b>How the game works</b>Each stop is a part of the exam. Each level is one thing going wrong at Tycho Bikes. You try a fix first, then see what it does. Ideas come back later as incidents, so you keep them.</div>
                  <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => finish({ skipped: false, blankFirst: firstFix === 'blank' })}>Open your first level</button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {step === 'map' && mapBeat === 2 && (
        <div className="card stack" style={{ animation: 'rise var(--t-base) var(--ease-out) both' }}>
          <span className="kicker">The analyst's route</span>
          <Route stops={stops} built={0} here={0} label="The four stops of the job, then City Hall" />
          <p className="small" style={{ margin: 0 }}>Sections from Google's Associate Data Practitioner exam guide. Unofficial, not affiliated with Google.</p>
        </div>
      )}
    </div>
  );
}
