import { useEffect, useRef, useState } from 'react';
import { LookIcon } from './Look';
import { useMotion } from './motion';
import { course } from '../content/course';
import type { Icon } from '../engine/types';

// "Who you build for": the five businesses, met once before level 1, so "Market" or "Care" later
// reads as a place the player has been, not a plain word. Tap a business: the line from Kepler draws to it.
interface Business { id: string; name: string; icon: Icon; what: string; problem: string; model: string; units: string[]; x: number; y: number }

export const BUSINESSES: Business[] = [
  { id: 'market', name: 'Market', icon: 'cart', what: 'the online shop', problem: 'Every order a customer returns costs it $11.', model: 'A model that spots a likely return before the order is packed.', units: ['lowcode', 'pipeline'], x: 50, y: 13 },
  { id: 'freight', name: 'Freight', icon: 'truck', what: 'the delivery service', problem: 'A notebook claims 99% on late parcels. Nothing scores 99%.', model: 'A warning for parcels that will arrive late.', units: ['data'], x: 87, y: 42 },
  { id: 'play', name: 'Play', icon: 'gamepad', what: 'the games studio', problem: 'The first quote to train its model cost more than Kepler does in a month.', model: 'A model that picks the next level for each player.', units: ['train'], x: 74, y: 86 },
  { id: 'bank', name: 'Bank', icon: 'card', what: 'the bank that runs the cards', problem: 'A card swipe gives a model 100 milliseconds to answer.', model: 'A fraud check at checkout.', units: ['serve'], x: 26, y: 86 },
  { id: 'care', name: 'Care', icon: 'clinic', what: 'the clinics', problem: 'If its model is wrong for one group of patients, someone gets hurt.', model: 'A model that orders the refill and triage queue.', units: ['monitor'], x: 13, y: 42 },
];
const HUB = { x: 50, y: 52 };

const unitLine = (ids: string[]) => ids.map(id => {
  const i = course.units.findIndex(u => u.id === id);
  return `unit ${i + 1}, ${course.units[i].title.replace(/^the /i, '')}`;
}).join(', and again in ');

export function TychoMap({ again = false }: { again?: boolean }) {
  const { announce } = useMotion();
  const [met, setMet] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  // The lines are drawn in real pixels, so each one draws in as one even stroke at any width.
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 500, h: 340 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const px = (x: number) => (x / 100) * size.w, py = (y: number) => (y / 100) * size.h;
  const shown = BUSINESSES.find(b => b.id === open);
  const meet = (b: Business) => {
    setOpen(b.id);
    if (!met.includes(b.id)) {
      setMet(m => [...m, b.id]);
      announce(`Tycho ${b.name}, ${b.what}. ${met.length + 1} of 5 met.`);
    }
  };
  const pick = (id: string) => {
    if (answer) return;
    setAnswer(id);
    announce(id === 'bank' ? 'Right. Tycho Bank runs the cards.' : `Not quite. Tycho Bank runs the cards.`);
  };
  return (
    <div className="stack" style={{ gap: 16 }}>
      <p className="lead" style={{ margin: 0 }}>{again ? 'Tycho is five businesses, and Kepler, your team, builds a model for each. Tap one to see what it needs.' : <>You are joining Kepler, a new machine learning team at Tycho. Tycho is five businesses, and Kepler builds a model for each. Later levels call them by their short names. Tap each one to meet it.</>}</p>
      <div className="play">
        <div className="stage card stack">
          <div className="tmap" ref={box} role="group" aria-label="Tycho's five businesses, with Kepler in the middle">
            <svg className="tmap-lines" viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
              {BUSINESSES.map(b => (
                <g key={b.id}>
                  <line x1={px(HUB.x)} y1={py(HUB.y)} x2={px(b.x)} y2={py(b.y)} className="tmap-dash" />
                  <line x1={px(HUB.x)} y1={py(HUB.y)} x2={px(b.x)} y2={py(b.y)} pathLength={1} className="tmap-link" data-on={met.includes(b.id) || undefined} />
                </g>
              ))}
            </svg>
            <div className="tmap-hub" style={{ left: `${HUB.x}%`, top: `${HUB.y}%` }}>
              <LookIcon icon="people" size={26} /><b>Kepler</b><span className="small">your team</span>
            </div>
            {BUSINESSES.map(b => (
              <button key={b.id} type="button" className="tmap-node" style={{ left: `${b.x}%`, top: `${b.y}%` }}
                data-met={met.includes(b.id) || undefined} aria-pressed={open === b.id} onClick={() => meet(b)}>
                <LookIcon icon={b.icon} size={26} />
                <span className="tmap-name"><span className="small">Tycho</span> <b>{b.name}</b></span>
              </button>
            ))}
          </div>
          <div className="small" aria-hidden="true">{met.length} of 5 met</div>
        </div>
        <div className="card stack" aria-live="polite">
          {shown ? (
            <div key={shown.id} className="stack tmap-card" style={{ gap: 8 }}>
              <span className="kicker">Tycho {shown.name}, {shown.what}</span>
              <p style={{ margin: 0 }}>{shown.problem}</p>
              <p style={{ margin: 0 }}><b>Kepler builds:</b> {shown.model}</p>
              <p className="small" style={{ margin: 0 }}>You meet it in {unitLine(shown.units)}. Later it is just "{shown.name}".</p>
            </div>
          ) : <p className="small" style={{ margin: 0 }}>Tap a business on the map to see what it needs from Kepler.</p>}
          {met.length === 5 && (
            <div className="stack" style={{ gap: 8, marginTop: 8 }}>
              <b>Quick check: a card swipe must get an answer in 100 milliseconds. Whose model is that?</b>
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                {BUSINESSES.map(b => (
                  <button key={b.id} type="button" className="btn btn-quiet" disabled={!!answer}
                    data-state={answer ? (b.id === 'bank' ? 'right' : answer === b.id ? 'wrong' : undefined) : undefined}
                    onClick={() => pick(b.id)}>{b.name}</button>
                ))}
              </div>
              {answer && <div className={`panel ${answer === 'bank' ? 'panel-good' : 'panel-warn'}`}>{answer === 'bank'
                ? 'Right. Tycho Bank runs the cards, so its fraud check has the tightest clock in the course.'
                : `That is Tycho ${BUSINESSES.find(b => b.id === answer)!.name}, ${BUSINESSES.find(b => b.id === answer)!.what}. Tycho Bank runs the cards, so its fraud check has the tightest clock.`}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** The same map, reopened from the path screen, for a player who skipped the tour or forgot a name. */
export function TychoDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="tmap-title" style={{ maxWidth: 'min(980px, calc(100vw - 32px))' }}>
      <div className="stack" style={{ padding: 24, gap: 16 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 className="h2" id="tmap-title" style={{ margin: 0 }}>Who you build for</h2>
          <button type="button" className="btn btn-quiet" autoFocus onClick={() => { ref.current?.close(); onClose(); }}>Close</button>
        </div>
        <TychoMap again />
      </div>
    </dialog>
  );
}
