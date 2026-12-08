import { EAR_HALF, MARK_BOX, MARK_ON, MOOSE_HALF, T_PATH } from './mark';
import type { Owner } from '../engine/types';
import { Portrait } from '../../../../shared/cast/Portrait';
import { CASTS } from '../../../../shared/cast/casts';
import type { Mood } from '../../../../shared/cast/types';
import { useMotion } from './motion';

export type Speaker = Owner | 'depot';

// Tycho Bikes. The name, role and concern of each person; their faces come from the shared cast kit.
export const cast: Record<Speaker, { name: string; role: string; fg: string; bg: string; wants: string; concern: string }> = {
  ines: { name: 'Ines', role: 'Port Alder transport office', fg: '#1E3A5F', bg: '#DCE6F1', wants: 'right', concern: 'is the answer right' },
  gus: { name: 'Gus', role: 'Operations', fg: '#A2470F', bg: '#FCE6D8', wants: 'on time', concern: 'is it ready in time' },
  nell: { name: 'Nell', role: 'Founder', fg: '#5B4636', bg: '#EFE6DC', wants: 'simple', concern: 'can we run it ourselves' },
  bea: { name: 'Bea', role: 'Finance', fg: '#6E3A93', bg: '#EFE5F7', wants: 'cheap', concern: 'what it costs' },
  kofi: { name: 'Kofi', role: 'Rider support and privacy', fg: '#4A5A14', bg: '#EDF2DA', wants: 'safe', concern: 'who can see it' },
  depot: { name: 'Depot', role: 'Tycho Bikes night log', fg: '#16181D', bg: '#EEF1F5', wants: '', concern: '' },
};

/** The five people are the shared cartoon cast; the night log stays an icon. Mood follows that person's check, never alone. */
export function Avatar({ who, size = 48, mood = 'calm', variant = 'badge' }: { who: Speaker; size?: number; mood?: Mood; variant?: 'badge' | 'bust' }) {
  const { reduced } = useMotion();
  if (who !== 'depot') return <span style={{ flex: 'none', display: 'inline-flex' }}><Portrait spec={CASTS.adp[who]} size={size} mood={mood} variant={variant} animate={!reduced} /></span>;
  const c = cast[who];
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" style={{ flex: 'none' }}>
      <rect width="56" height="56" rx="28" fill={c.bg} />
      <path d="M14 34h7l4-12 6 20 4-8h7" fill="none" stroke={c.fg} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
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
    ? <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#17733A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
    : <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#B3261E" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>;
}
