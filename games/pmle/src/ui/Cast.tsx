import { EAR_HALF, MARK_BOX, MARK_ON, MOOSE_HALF, T_PATH } from './mark';
import type { Owner } from '../engine/types';
import { Portrait } from '../../../../shared/cast/Portrait';
import { CASTS } from '../../../../shared/cast/casts';
import type { Mood } from '../../../../shared/cast/types';
import { useMotion } from './motion';
import { useEffect, useRef } from 'react';

export type Speaker = Owner | 'ops';

/** Kepler, Tycho's machine learning team. Each person owns one launch check and keeps one voice. */
export const cast: Record<Speaker, { name: string; role: string; title: string; fg: string; bg: string; wants: string; concern: string }> = {
  job: { name: 'The ticket', role: 'what the team asked for', title: 'the ticket', fg: '#16181D', bg: '#EEF1F5', wants: 'what was asked', concern: 'what it must predict' },
  quality: { name: 'Mirae', role: 'research scientist', title: 'the research scientist', fg: '#5B21B6', bg: '#EDE9FE', wants: 'right on data it never saw', concern: 'how often it is right' },
  speed: { name: 'Tobi', role: 'product engineer', title: 'the product engineer', fg: '#9A3412', bg: '#FFEDD5', wants: 'the answer in time', concern: 'how fast it answers' },
  cost: { name: 'Oskar', role: 'finance partner', title: 'the finance partner', fg: '#334155', bg: '#E2E8F0', wants: 'cheapest that passes, losses counted', concern: 'what it costs' },
  risk: { name: 'Yara', role: 'model risk', title: 'the model risk lead', fg: '#9D2E6B', bg: '#F9E3EF', wants: 'fair, explainable, private, safe', concern: 'who it could harm' },
  ops: { name: 'On call', role: 'Kepler operations', title: 'on call', fg: '#16181D', bg: '#EEF1F5', wants: '', concern: '' },
};

/** A person named the first unit's way, role first: "the research scientist (Mirae)". The ticket and On call have no name to add. */
export const roleFirst = (w: Speaker): string => (w === 'job' || w === 'ops' ? cast[w].title : `${cast[w].title} (${cast[w].name})`);
/** The same, at the start of a sentence or a label. */
export const RoleFirst = (w: Speaker): string => { const t = roleFirst(w); return t.charAt(0).toUpperCase() + t.slice(1); };

/** Flat geometric busts: circles and one body shape. */
/** The four people are the shared cartoon cast; the ticket and On call stay icons. Mood follows that person's check, never alone. */
export function Avatar({ who, size = 48, mood = 'calm', variant = 'badge' }: { who: Speaker; size?: number; mood?: Mood; variant?: 'badge' | 'bust' }) {
  const { reduced } = useMotion();
  const c = cast[who];
  if (who === 'quality' || who === 'speed' || who === 'cost' || who === 'risk')
    return <span style={{ flex: 'none', display: 'inline-flex' }}><Portrait spec={CASTS.pmle[who]} size={size} mood={mood} variant={variant} animate={!reduced} /></span>;
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" style={{ flex: 'none' }}>
      <rect width="56" height="56" rx="28" fill={c.bg} />
      {who === 'job' && <><rect x="16" y="13" width="24" height="30" rx="3" fill="none" stroke={c.fg} strokeWidth="2.5" /><path d="M21 21h14M21 27h14M21 33h9" stroke={c.fg} strokeWidth="2.5" strokeLinecap="round" /></>}
      {who === 'ops' && <><path d="M14 34h7l4-12 6 20 4-8h7" fill="none" stroke={c.fg} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></>}
    </svg>
  );
}

/** The Tycho moose: the outline is a Y, the blue T inside is the brow and nose bridge. */
export function Logo({ size = 30 }: { size?: number }) {
  const c = MARK_ON.light;
  const half = <><path d={MOOSE_HALF} fillRule="evenodd" /><path d={EAR_HALF} /></>;
  return (
    <svg width={size} height={size * MARK_BOX.h / MARK_BOX.w} viewBox={`0 0 ${MARK_BOX.w} ${MARK_BOX.h}`} aria-hidden="true">
      <g fill={c.moose}>{half}<g transform={`translate(${MARK_BOX.w} 0) scale(-1 1)`}>{half}</g></g>
      <path d={T_PATH} fill={c.t} />
    </svg>
  );
}

export function Check({ ok, size = 20 }: { ok: boolean; size?: number }) {
  return ok
    ? <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#17733A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}><path d="M4 12l5 5L20 6" /></svg>
    : <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#B3261E" strokeWidth="3" strokeLinecap="round" aria-hidden="true" style={{ flexShrink: 0 }}><path d="M6 6l12 12M18 6L6 18" /></svg>;
}

/** The level header's "Team" button: the 4 people who ask for things, with what each cares about. Open on demand, so it costs nothing to skip. */
export function TeamCard() {
  const people: Speaker[] = ['quality', 'speed', 'cost', 'risk'];
  const box = useRef<HTMLDetailsElement>(null);
  // A click or tap anywhere outside, or Escape, closes the card.
  useEffect(() => {
    const close = (ev: PointerEvent | KeyboardEvent) => {
      const d = box.current;
      if (!d?.open) return;
      if (ev instanceof KeyboardEvent ? ev.key === 'Escape' : !d.contains(ev.target as Node)) d.open = false;
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, []);
  return (
    <details className="teamcard" ref={box}>
      <summary className="btn btn-quiet">Team</summary>
      <div className="teamcard-panel card stack" role="group" aria-label="Your team">
        <b>Who asks you for things</b>
        {people.map(w => (
          <div key={w} className="row" style={{ gap: 10, alignItems: 'flex-start', flexWrap: 'nowrap' }}>
            <Avatar who={w} size={36} />
            <span className="small"><strong>{cast[w].name}, {cast[w].role}.</strong> Watches {cast[w].concern}.</span>
          </div>
        ))}
        <span className="small">Tickets come from the teams Kepler builds for, and On call posts alerts when something breaks.</span>
      </div>
    </details>
  );
}
