import { useEffect, useRef, useState } from 'react';
import type { Course, IncidentVariant, Level } from '../engine/types';
import type { Confidence, Memory } from '../engine/recall';
import { pickVariant, strength } from '../engine/recall';
import { IncidentBeat, Speech } from './Beats';
import { Artefacts } from './Artefacts';
import { tile } from '../content/kit';
import { Route } from './Route';
import { stops } from '../content/course';
import { useMotion } from './motion';

// Week 12, hearing day. A 5:00 to 9:00 shift with one incident at each place the player built,
// then the hearing in four lines, then Monday, week 13. The story ends where it started: a number the city can check.

export interface ShiftCall { level: Level; variant: IncidentVariant; place: string }

/** One incident per unit: the weakest idea the player has learned there, in fresh wording. */
export function hearingShift(course: Course, memories: Memory[], now: Date): ShiftCall[] {
  return course.units.flatMap(u => {
    const mems = memories.filter(m => u.levels.some(l => l.idea.id === m.ideaId));
    const pool = mems.length ? mems : [];
    const weakest = [...pool].sort((a, b) => strength(a, now) - strength(b, now))[0];
    const level = weakest ? u.levels.find(l => l.idea.id === weakest.ideaId)! : u.levels[0];
    return [{ level, variant: pickVariant(level.idea.incidents, weakest?.seen ?? []), place: u.title }];
  });
}

const times = ['5:00', '6:00', '7:30', '8:40'];

/** What the player built at each place: whether its launch passes every check, and its one line. */
export interface Place { place: string; passed: boolean; line: string }

/** The hearing's outcome rests on what was built and on how the morning went. */
export function verdict(places: Place[], held: number, calls: number): 'renewed' | 'year' | 'probation' {
  if (places.some(p => !p.passed)) return 'probation';
  return held >= calls - 1 ? 'renewed' : 'year';
}

export function FinaleScreen({ shift, places, freshOf, onAnswer, onFinish, onLeave }: {
  shift: ShiftCall[];
  /** Whether a call is new ground, met for the first time: then a miss is not a lapse. */
  freshOf?: (c: ShiftCall) => boolean;
  places: Place[];
  onAnswer: (c: ShiftCall, correct: boolean, conf: Confidence) => void;
  onFinish: (held: number) => void;
  onLeave: () => void;
}) {
  const { announce } = useMotion();
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(0);
  const [line, setLine] = useState(0);
  const h1 = useRef<HTMLHeadingElement>(null);
  const phase = i < shift.length ? 'shift' : line < 4 ? 'hearing' : 'monday';
  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, [i, phase]);
  const c = shift[i];
  const n = shift.length;
  const short = places.filter(p => !p.passed).map(p => p.place.replace(/^The /, 'the '));
  const out = verdict(places, held, n);
  const lastPlace = places[places.length - 1];

  const hearing: string[] = [
    'For the record, the contract has two tests. No station empty more than 15 minutes in rush hour. Every district counted on its own.',
    lastPlace?.passed
      ? 'I am not going to ask for your numbers. I opened my own screen this morning, from the window you built.'
      : 'I asked for my own screen into your numbers. The window you built does not pass its checks yet, so today I have to take your word.',
    held === n
      ? 'My count matches yours, district by district. And this morning nothing broke that you did not catch.'
      : `My count matches yours. But ${n - held} of this morning\'s ${n} calls went wrong before they were fixed. I wrote down each one.`,
    out === 'renewed'
      ? 'The contract is renewed for three years. For the record, this is the first time I checked a number without having to trust anyone.'
      : out === 'year'
        ? 'Renewed for one year, not three. The system holds. This morning, the people running it did not, quite. I will be back in the spring.'
        : `Renewed for six months, on one condition: ${short.join(' and ')} must pass every check by then. Then we talk about three years.`,
  ];

  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className="iconbtn" aria-label="Leave hearing day" onClick={onLeave}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <div>
            <div className="small" style={{ fontWeight: 650 }}>Week 12 · Hearing day</div>
            <h1 className="h2" ref={h1} tabIndex={-1}>
              {phase === 'shift' ? `${times[i] ?? ''}, ${c.place}` : phase === 'hearing' ? 'City Hall, 10:00' : 'Monday, week 13'}
            </h1>
          </div>
        </div>
        {phase === 'shift' && <span className="chip">{i + 1} of {n} before the hearing</span>}
      </div>

      {phase === 'shift' && (
        <IncidentBeat key={c.variant.id} v={c.variant} fresh={freshOf?.(c)}
          why={`The hearing is at 10:00. ${c.place} has to hold until then.`}
          onDone={(ok, conf) => {
            onAnswer(c, ok, conf);
            if (ok) setHeld(h => h + 1);
            if (i + 1 === n) announce('Shift done. City Hall at 10:00.');
            setI(i + 1);
          }} />
      )}

      {phase === 'hearing' && (
        <div className="play">
          <div className="stage stack">
            <Artefacts art={[
              tile('Empty over 15 minutes, rush hour', '0 stations', { tone: 'good', sub: 'all 60 stations, 6 districts', fresh: 'Updated 6:02' }),
              tile('Rides by district, week 12', '9,940', { bars: [['Harbour', 2210], ['Old Town', 1890], ['East Side', 1640], ['Mill', 1520], ['Union', 1430], ['Park', 1250]], fresh: 'Same table Ines reads' }),
            ]} />
            <Route stops={stops} built={places.length} label="The route, and City Hall" hall={line >= 3 ? (out === 'probation' ? 'probation' : 'renewed') : undefined} />
          </div>
          <div className="card stack">
            <Speech who="ines" bust mood={line >= 3 ? (out === 'probation' ? 'worried' : 'pleased') : 'calm'} text={hearing[0]} more={hearing.slice(1, line + 1)} />
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => { setLine(line + 1); if (line < 3) announce(hearing[line + 1]); }}>{line < 3 ? 'Next' : 'Leave City Hall'}</button>
          </div>
        </div>
      )}

      {phase === 'monday' && (
        <div className="stack" style={{ gap: 16 }}>
          <div className="card stack">
            <span className="kicker">What you built for Port Alder</span>
            <div className="places">
              {places.map(p => (
                <div key={p.place} className="place" data-ok={String(p.passed)}>
                  <b>{p.place}</b>
                  <span>{p.passed ? p.line : 'Not passing every check yet. Its launch is on the route.'}</span>
                </div>
              ))}
            </div>
            <Route stops={stops} built={places.length} label="The route, and City Hall" hall={out === 'probation' ? 'probation' : 'renewed'} />
          </div>
          <div className="play">
            <div className="stage stack">
              <Artefacts art={[tile('Bikes on the street', '940', { tone: 'good', sub: '40 more than week 1', fresh: 'Monday 5:00' })]} />
            </div>
            <div className="card stack">
              <Speech who="gus" mood={out === 'probation' ? 'calm' : 'pleased'} text="Vans left at 5:00. The board told them where to go before I did." />
              <Speech who="bea" mood={out === 'probation' ? 'calm' : 'pleased'} text="What we did not spend on bigger machines bought 40 bikes. They are on the east side." />
              <Speech who="kofi" mood={out === 'probation' ? 'calm' : 'pleased'} text="Nobody outside Tycho can see a rider's name. I checked. Twice." />
              <Speech who="nell" bust mood={out === 'probation' ? 'worried' : 'pleased'} text={out === 'probation' ? `Six months. Fix ${short.join(' and ')} first, then the city gets its three years.` : 'Four places, and I can run every one of them myself. Count them. That is the job.'} />
              <div className="panel panel-good"><b>{out === 'probation' ? 'The story waits on your fix. The exam does not.' : 'The game is done. The exam is next.'}</b>On call keeps every idea you built coming back just before you would forget it. Set an exam date on the path and it plans the rest.</div>
              <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onFinish(held)}>Back to the route</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
