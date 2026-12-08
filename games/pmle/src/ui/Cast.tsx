import { EAR_HALF, MARK_BOX, MARK_ON, MOOSE_HALF, T_PATH } from './mark';
import type { Owner } from '../engine/types';
import { Portrait } from '../../../../shared/cast/Portrait';
import { CASTS } from '../../../../shared/cast/casts';
import type { Mood } from '../../../../shared/cast/types';
import { useMotion } from './motion';

export type Speaker = Owner | 'ops';

/** Kepler, Tycho's machine learning team. Each person owns one launch check and keeps one voice. */
export const cast: Record<Speaker, { name: string; role: string; fg: string; bg: string; wants: string; concern: string }> = {
  job: { name: 'The ticket', role: 'what the division asked for', fg: '#16181D', bg: '#EEF1F5', wants: 'what was asked', concern: 'what it must predict' },
  quality: { name: 'Mirae', role: 'research scientist', fg: '#5B21B6', bg: '#EDE9FE', wants: 'right on data it never saw', concern: 'how often it is right' },
  speed: { name: 'Tobi', role: 'product engineer', fg: '#9A3412', bg: '#FFEDD5', wants: 'the answer in time', concern: 'how fast it answers' },
  cost: { name: 'Oskar', role: 'finance partner', fg: '#334155', bg: '#E2E8F0', wants: 'cheapest that passes', concern: 'what it costs' },
  risk: { name: 'Yara', role: 'model risk', fg: '#9D2E6B', bg: '#F9E3EF', wants: 'fair, explainable, private, safe', concern: 'who it could harm' },
  ops: { name: 'On call', role: 'Kepler operations', fg: '#16181D', bg: '#EEF1F5', wants: '', concern: '' },
};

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
