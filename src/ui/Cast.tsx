import type { Owner } from '../engine/types';

export type Speaker = Owner | 'ops';

export const cast: Record<Speaker, { name: string; role: string; fg: string; bg: string; wants: string }> = {
  dana: { name: 'Dana', role: 'CEO', fg: '#4338CA', bg: '#E0E7FF', wants: 'fast' },
  priya: { name: 'Priya', role: 'CFO', fg: '#9D2E6B', bg: '#F9E3EF', wants: 'cheap' },
  theo: { name: 'Theo', role: 'Security', fg: '#334155', bg: '#E2E8F0', wants: 'locked down' },
  job: { name: 'The job', role: 'What the business needs', fg: '#16181D', bg: '#EEF1F5', wants: 'it works' },
  ops: { name: 'On call', role: 'Ottero operations', fg: '#16181D', bg: '#EEF1F5', wants: '' },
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

export function Logo({ size = 46 }: { size?: number }) {
  return (
    <svg width={size} height={size * 14 / 46} viewBox="0 0 46 14" aria-hidden="true">
      <line x1="7" y1="7" x2="39" y2="7" stroke="#16181D" strokeWidth="2" />
      <circle cx="7" cy="7" r="5" fill="#16181D" /><circle cx="18" cy="7" r="5" fill="#16181D" /><circle cx="29" cy="7" r="5" fill="#16181D" />
      <circle cx="39" cy="7" r="5" fill="#F6F8FB" stroke="#2F6FEB" strokeWidth="2.5" strokeDasharray="3 2" />
    </svg>
  );
}

export function Check({ ok, size = 20 }: { ok: boolean; size?: number }) {
  return ok
    ? <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#17733A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
    : <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#B3261E" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>;
}
