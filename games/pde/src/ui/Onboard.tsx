import { useEffect, useRef, useState } from 'react';
import type { Idea, Sim } from '../engine/types';
import type { Confidence } from '../engine/recall';
import { AttemptBeat, IncidentBeat } from './Beats';
import { Diagram } from './Diagram';
import { useMotion } from './motion';
import type { Seat } from '../engine/game';
import { Avatar } from './Cast';
import { Tutorial } from './Tutorial';

type Step = 'learn' | 'find' | 'fix' | 'keep' | 'seat';

// Dana's message. The numbers are the clue: they add up to the total, so each app saw only its share.
const message: { t: string; num?: string }[] = [
  { t: 'We sold ' }, { t: '801', num: 'total' }, { t: ' orders this hour. Shipping says it got ' }, { t: '412', num: 'ship' },
  { t: '. Rewards says it got ' }, { t: '389', num: 'rew' }, { t: '. Both apps are up. Nothing is down.' },
];

export function Onboard({ idea, onFixed, onKept, onSeat, onLeave }: {
  idea: Idea;
  onFixed: (firstTryCorrect: boolean) => void;
  onKept: (variantId: string, correct: boolean, conf: Confidence) => void;
  onSeat: (s: Seat) => void;
  onLeave: () => void;
}) {
  const { announce } = useMotion();
  const [step, setStep] = useState<Step>('learn');
  const [skipped, setSkipped] = useState(false);
  const [found, setFound] = useState<string[]>([]);
  const [miss, setMiss] = useState<string | null>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, [step]);
  const keepVariant = idea.incidents.find(v => v.id === 'fanout-freight')!;
  const both = found.includes('ship') && found.includes('rew');

  const tap = (num?: string) => {
    if (!num) return;
    if (num === 'total') { setMiss('801 is what Checkout sold. It is right. Look at what each app got.'); return; }
    setMiss(null);
    setFound(prev => {
      const next = prev.includes(num) ? prev : [...prev, num];
      if (next.length === 2 && prev.length === 1) announce('Found it. 412 plus 389 is 801. The two apps split the orders between them.');
      return next;
    });
  };

  const before = idea.attempt.before;
  const findSim: Sim = {
    ...before,
    nodes: before.nodes.map(n => (n.id === 'ship' ? { ...n, meter: found.includes('ship') ? '412 orders' : 'count unknown', tone: found.includes('ship') ? 'warn' : undefined }
      : n.id === 'rew' ? { ...n, meter: found.includes('rew') ? '389 orders' : 'count unknown', tone: found.includes('rew') ? 'warn' : undefined } : n)),
    edges: before.edges.map(e => (e.from === 'sub' ? { ...e, tone: both ? 'warn' : undefined } : e)),
    log: both ? before.log : undefined,
  };
  const steps: [Step, string][] = [['find', 'Find it'], ['fix', 'Fix it'], ['keep', 'Keep it']];

  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      {step === 'learn' && <Tutorial onDone={sk => { setSkipped(sk); setStep('find'); }} />}
      {step !== 'seat' && step !== 'learn' && (
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>
            <div className="small" style={{ fontWeight: 650 }}>Your first incident · Tycho Market</div>
            <h1 className="h2" ref={h1} tabIndex={-1}>{step === 'find' ? 'Half the orders are missing' : step === 'fix' ? 'Fix it so both apps see every order' : 'Keep it: same tools, a different problem'}</h1>
          </div>
          <div className="beats" aria-label={`Step ${steps.findIndex(s => s[0] === step) + 1} of 3`}>
            {steps.map(([s, l], i) => {
              const cur = steps.findIndex(x => x[0] === step);
              return <span key={s} className="beat" data-on={i < cur ? 'done' : i === cur ? 'now' : 'later'}><i /><span>{l}</span></span>;
            })}
          </div>
        </div>
      )}

      {step === 'find' && (
        <div className="play">
          <div className="stage">
            <Diagram sim={findSim} frames={[before]} label={`Checkout publishes to the orders topic. Shipping and Rewards both read one subscription, orders-sub. ${both ? 'Shipping got 412, Rewards got 389.' : ''}`} version={found.join()} />
          </div>
          <div className="card stack">
            <span className="small">{skipped ? 'Monday, your first day. This is how Tycho Market really runs.' : 'Monday, your first day. The tour showed how it should work. This is how Tycho Market really runs.'}</span>
            <div className="speaker">
              <Avatar who="dana" size={52} />
              <div>
                <div className="who">Dana, CEO</div>
                <p className="bubble">
                  {message.map((m, i) => m.num
                    ? <button key={i} type="button" className="phrase" aria-pressed={found.includes(m.num)} data-state={found.includes(m.num) ? 'right' : undefined} onClick={() => tap(m.num)}>{m.t}</button>
                    : <span key={i}>{m.t}</span>)}
                </p>
              </div>
            </div>
            <p className="lead" style={{ color: 'var(--ink)', fontWeight: 800 }}>Both apps should see every order. Tap the numbers that show what went wrong.</p>
            {miss && <div className="panel panel-plain">{miss}</div>}
            {both ? (
              <>
                <div className="panel panel-info"><b>412 + 389 = 801</b>Nothing was lost. The two apps split the orders between them, because they read the same subscription.</div>
                <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => setStep('fix')}>Continue</button>
              </>
            ) : <span className="small">{found.length} of 2 found</span>}
          </div>
        </div>
      )}

      {step === 'fix' && (
        <AttemptBeat a={idea.attempt} qkey="onboard-fix-a" runLabel="Run it" onDone={c => { onFixed(c); setStep('keep'); }} />
      )}

      {step === 'keep' && (
        <IncidentBeat v={keepVariant} today why="Same tools, a different problem. This is how ideas come back." onDone={(c, conf) => { onKept(keepVariant.id, c, conf); setStep('seat'); }} />
      )}

      {step === 'seat' && <SeatPick onSeat={onSeat} onLeave={onLeave} h1={h1} />}
    </div>
  );
}

function SeatPick({ onSeat, onLeave, h1 }: { onSeat: (s: Seat) => void; onLeave: () => void; h1: React.RefObject<HTMLHeadingElement | null> }) {
  const seats: { id: Seat; title: string; body: string }[] = [
    { id: 'engineer', title: 'Build data systems', body: 'Data engineer, or moving into it.' },
    { id: 'analyst', title: 'Work with the data', body: 'Analyst or data scientist.' },
    { id: 'manager', title: 'Lead the people who build', body: 'Product or engineering manager.' },
  ];
  return (
    <div className="card stack" style={{ maxWidth: 760, margin: '0 auto', width: '100%' }}>
      <span className="kicker">That was the whole game, at small scale</span>
      <h1 className="h1" ref={h1} tabIndex={-1}>You found it, fixed it, and kept it.</h1>
      <p className="lead">Every level works like that, on Tycho's Google Cloud. Each idea comes back as an incident just before you would forget it. At the end of the unit you build a whole pipeline from blank and see how it ranks against every design that could work.</p>
      <p className="lead" style={{ color: 'var(--ink)', fontWeight: 800 }}>What are you aiming for?</p>
      <span className="small">Everyone plays the same path. Your answer only changes how the results card you can share describes you. It stays on this device.</span>
      <div className="opts">
        {seats.map(s => (
          <button key={s.id} type="button" className="opt" onClick={() => onSeat(s.id)}>
            <span><span style={{ display: 'block' }}>{s.title}</span><small>{s.body}</small></span>
          </button>
        ))}
      </div>
      <button type="button" className="linkbtn" onClick={onLeave}>Skip for now</button>
    </div>
  );
}
