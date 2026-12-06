import type { Owner } from '../engine/types';

export type Speaker = Owner | 'ops';

export const cast: Record<Speaker, { name: string; role: string; fg: string; bg: string; wants: string }> = {
  dana: { name: 'Dana', role: 'CEO', fg: '#4338CA', bg: '#E0E7FF', wants: 'fast' },
  priya: { name: 'Priya', role: 'CFO', fg: '#9D2E6B', bg: '#F9E3EF', wants: 'cheap' },
  theo: { name: 'Theo', role: 'Security', fg: '#334155', bg: '#E2E8F0', wants: 'locked down' },
  job: { name: 'The job', role: 'what the business needs', fg: '#16181D', bg: '#EEF1F5', wants: 'it works' },
  ops: { name: 'On call', role: 'Tycho operations', fg: '#16181D', bg: '#EEF1F5', wants: '' },
};

/** Flat geometric busts: circles and one body shape. */
export function Avatar({ who, size = 48 }: { who: Speaker; size?: number }) {
  const c = cast[who];
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" style={{ flex: 'none' }}>
      <rect width="56" height="56" rx="28" fill={c.bg} />
      {who === 'dana' && <><circle cx="28" cy="11" r="5" fill={c.fg} /><circle cx="28" cy="23" r="10" fill={c.fg} /><path d="M10 52c2-11 9-16 18-16s16 5 18 16z" fill={c.fg} /></>}
      {who === 'priya' && <><circle cx="28" cy="23" r="10" fill={c.fg} /><circle cx="24" cy="23" r="3.2" fill="none" stroke="#fff" strokeWidth="1.6" /><circle cx="32" cy="23" r="3.2" fill="none" stroke="#fff" strokeWidth="1.6" /><path d="M27.2 23h1.6" stroke="#fff" strokeWidth="1.6" /><path d="M10 52c2-11 9-16 18-16s16 5 18 16z" fill={c.fg} /></>}
      {who === 'theo' && <><circle cx="28" cy="23" r="10" fill={c.fg} /><path d="M17 21a11 10 0 0 1 22 0z" fill="#0F172A" /><path d="M10 52c2-11 9-16 18-16s16 5 18 16z" fill={c.fg} /></>}
      {who === 'job' && <><circle cx="28" cy="28" r="15" fill="none" stroke={c.fg} strokeWidth="2.5" /><circle cx="28" cy="28" r="8" fill="none" stroke={c.fg} strokeWidth="2.5" /><circle cx="28" cy="28" r="2.5" fill={c.fg} /></>}
      {who === 'ops' && <><path d="M14 34h7l4-12 6 20 4-8h7" fill="none" stroke={c.fg} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></>}
    </svg>
  );
}

/** The Tycho mark: three observations on the crossbar of a T, and the next one below, dashed, not observed yet. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M8 14H40M24 14V30" stroke="#16181D" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="8" cy="14" r="5.5" fill="#16181D" /><circle cx="24" cy="14" r="5.5" fill="#16181D" /><circle cx="40" cy="14" r="5.5" fill="#16181D" />
      <circle cx="24" cy="37" r="5.5" stroke="#2F6FEB" strokeWidth="2.6" strokeDasharray="2.5 1.82" />
    </svg>
  );
}

export function Check({ ok, size = 20 }: { ok: boolean; size?: number }) {
  return ok
    ? <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#17733A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
    : <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#B3261E" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>;
}
