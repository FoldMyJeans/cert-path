import { EAR_HALF, MARK_BOX, MARK_ON, MOOSE_HALF, T_PATH } from './mark';
import type { Owner } from '../engine/types';

export type Speaker = Owner | 'depot';

// Tycho Bikes. Flat busts: circles, one body shape, one prop each. Colours are never the meaning colours
// (blue done, green right, red incident, amber warning), so a face never reads as a verdict.
export const cast: Record<Speaker, { name: string; role: string; fg: string; bg: string; wants: string; concern: string }> = {
  ines: { name: 'Ines', role: 'Port Alder transport office', fg: '#1E3A5F', bg: '#DCE6F1', wants: 'right', concern: 'is the answer right' },
  gus: { name: 'Gus', role: 'Operations', fg: '#A2470F', bg: '#FCE6D8', wants: 'on time', concern: 'is it ready in time' },
  nell: { name: 'Nell', role: 'Founder', fg: '#5B4636', bg: '#EFE6DC', wants: 'simple', concern: 'can we run it ourselves' },
  bea: { name: 'Bea', role: 'Finance', fg: '#6E3A93', bg: '#EFE5F7', wants: 'cheap', concern: 'what it costs' },
  kofi: { name: 'Kofi', role: 'Rider support and privacy', fg: '#2F3A9E', bg: '#E3E6FA', wants: 'safe', concern: 'who can see it' },
  depot: { name: 'Depot', role: 'Tycho Bikes night log', fg: '#16181D', bg: '#EEF1F5', wants: '', concern: '' },
};

const body = (c: string) => <path d="M10 52c2-11 9-16 18-16s16 5 18 16z" fill={c} />;

/** Flat geometric busts built from circles and one body shape, each with one prop. */
export function Avatar({ who, size = 48 }: { who: Speaker; size?: number }) {
  const c = cast[who];
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" style={{ flex: 'none' }}>
      <rect width="56" height="56" rx="28" fill={c.bg} />
      {who === 'nell' && <><circle cx="35" cy="12" r="4.5" fill={c.fg} /><circle cx="28" cy="22" r="10" fill={c.fg} />{body(c.fg)}<path d="M38 50V34" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><circle cx="38" cy="33" r="3.4" fill="none" stroke="#fff" strokeWidth="2.4" /></>}
      {who === 'gus' && <><circle cx="28" cy="23" r="10" fill={c.fg} /><path d="M17 20a11 9 0 0 1 22 0h4v2.5H17z" fill="#5A2507" />{body(c.fg)}<circle cx="21" cy="45" r="3.4" fill="none" stroke="#fff" strokeWidth="2" /><path d="M23.5 47.5l4 4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" /></>}
      {who === 'bea' && <><rect x="16.5" y="14" width="23" height="21" rx="9" fill="#3F1F57" /><circle cx="28" cy="23" r="9" fill={c.fg} /><path d="M14 52c2-10 7-15 14-15s12 5 14 15z" fill={c.fg} /><path d="M33 40h7v10q0 2-2 2h-5z" fill="#fff" /><path d="M35 43h3M35 46h3" stroke={c.fg} strokeWidth="1.2" /></>}
      {who === 'kofi' && <><circle cx="28" cy="23" r="10" fill={c.fg} /><path d="M16 23a12 12 0 0 1 24 0" fill="none" stroke="#11164F" strokeWidth="2.6" /><circle cx="16.5" cy="24" r="3.2" fill="#11164F" /><path d="M16.5 27q1 5 6 5" fill="none" stroke="#11164F" strokeWidth="1.8" />{body(c.fg)}</>}
      {who === 'ines' && <><circle cx="28" cy="22" r="10" fill={c.fg} /><path d="M21 33l7 4 7-4v5H21z" fill="#0F2238" /><path d="M11 52c1-10 7-14 17-14s16 4 17 14z" fill={c.fg} /><rect x="31" y="40" width="10" height="12" rx="1.5" fill="#fff" /><path d="M33.5 45.5l2 2 3.5-4" fill="none" stroke={c.fg} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></>}
      {who === 'depot' && <><path d="M14 34h7l4-12 6 20 4-8h7" fill="none" stroke={c.fg} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></>}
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
