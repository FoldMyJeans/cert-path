import { EAR_HALF, MARK_BOX, MARK_ON, MOOSE_HALF, T_PATH } from './mark';
import type { Owner } from '../engine/types';
import { Portrait } from '../../../../shared/cast/Portrait';
import { CASTS } from '../../../../shared/cast/casts';
import type { Mood } from '../../../../shared/cast/types';
import { useMotion } from './motion';

export type Speaker = Owner | 'ops';

export const cast: Record<Speaker, { name: string; role: string; fg: string; bg: string; wants: string }> = {
  dana: { name: 'Dana', role: 'CEO', fg: '#4338CA', bg: '#E0E7FF', wants: 'fast' },
  priya: { name: 'Priya', role: 'CFO', fg: '#9D2E6B', bg: '#F9E3EF', wants: 'cheap' },
  theo: { name: 'Theo', role: 'Security', fg: '#334155', bg: '#E2E8F0', wants: 'locked down' },
  job: { name: 'The job', role: 'what the business needs', fg: '#16181D', bg: '#EEF1F5', wants: 'it works' },
  ops: { name: 'On call', role: 'Tycho operations', fg: '#16181D', bg: '#EEF1F5', wants: '' },
};

/** The three people are the shared cartoon cast; the job and On call stay icons. Mood follows that person's check, never alone. */
export function Avatar({ who, size = 48, mood = 'calm' }: { who: Speaker; size?: number; mood?: Mood }) {
  const { reduced } = useMotion();
  const c = cast[who];
  if (who === 'dana' || who === 'priya' || who === 'theo')
    return <span style={{ flex: 'none', display: 'inline-flex' }}><Portrait spec={CASTS.pde[who]} size={size} mood={mood} animate={!reduced} /></span>;
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" style={{ flex: 'none' }}>
      <rect width="56" height="56" rx="28" fill={c.bg} />
      {who === 'job' && <><circle cx="28" cy="28" r="15" fill="none" stroke={c.fg} strokeWidth="2.5" /><circle cx="28" cy="28" r="8" fill="none" stroke={c.fg} strokeWidth="2.5" /><circle cx="28" cy="28" r="2.5" fill={c.fg} /></>}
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
    ? <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#17733A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
    : <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#B3261E" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>;
}
