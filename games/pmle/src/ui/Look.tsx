import { useMemo, useState } from 'react';
import type { Icon, Look } from '../engine/types';
import { Gloss } from './Gloss';

// Simple line drawings on a 24 box. Stroke only, so they take the text color.
const PATHS: Record<Icon, string> = {
  table: 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v14M15 5v14',
  photo: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9.5a1.5 1.5 0 1 0 .01 0',
  doc: 'M6 3h9l4 4v14H6zM15 3v4h4M9 11h7M9 14h7M9 17h5',
  chat: 'M4 5h16v10H10l-4 4v-4H4zM8 9h8M8 12h5',
  chip: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M12 3v4M15 3v4M9 17v4M12 17v4M15 17v4M3 9h4M3 12h4M3 15h4M17 9h4M17 12h4M17 15h4',
  box: 'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10',
  gears: 'M12 8.5a3.5 3.5 0 1 0 .01 0M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
  clock: 'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
  key: 'M8 10a4 4 0 1 0 .01 0M11.5 12H21M18 12v3M15 12v2',
  chart: 'M4 4v16h16M7 15l4-5 3 3 5-6',
  server: 'M4 4h16v6H4zM4 14h16v6H4zM7 7h1M7 17h1M11 7h6M11 17h6',
  person: 'M12 4a4 4 0 1 0 .01 0M4 21c0-4 4-6 8-6s8 2 8 6',
  people: 'M9 5a3.5 3.5 0 1 0 .01 0M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M17 6a3 3 0 1 0 .01 0M18 14c2.5.5 4 2 4 5',
  lock: 'M6 11h12v10H6zM9 11V7a3 3 0 0 1 6 0v4M12 15v2',
  search: 'M10.5 4a6.5 6.5 0 1 0 .01 0M15.5 15.5L21 21',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14',
  number: 'M5 9h15M4 15h15M10 4L8 20M16 4l-2 16',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',
  check: 'M12 3a9 9 0 1 0 .01 0M8 12l3 3 5-6',
  split: 'M12 3v7M12 10L5 17M12 10l7 7M5 17v4M19 17v4',
  copies: 'M8 8h12v12H8zM4 4h12v2M4 4v12h2',
  flow: 'M3 6h5v4H3zM10 14h5v4h-5zM17 6h4v4h-4zM8 8h3v8M15 16h4v-6',
  cloud: 'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z',
  coin: 'M12 3a9 9 0 1 0 .01 0M14.5 9c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6v1.5M12 16.5V18',
  tree: 'M12 3l6 8h-4l5 6H5l5-6H6zM12 17v4',
  brain: 'M11 4.5a3 3 0 0 0-5 1.5 3 3 0 0 0-2 5 3 3 0 0 0 1 5 3 3 0 0 0 4 3.5 2 2 0 0 0 2-1.5zM13 4.5a3 3 0 0 1 5 1.5 3 3 0 0 1 2 5 3 3 0 0 1-1 5 3 3 0 0 1-4 3.5 2 2 0 0 1-2-1.5zM8 9.5c1 0 2 .5 3 1.5M16 9.5c-1 0-2 .5-3 1.5M8 15c1 0 2-.5 3-1.5M16 15c-1 0-2-.5-3-1.5',
  dial: 'M4 7h16M4 17h16M9 4v6M15 14v6',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  card: 'M3 6h18v12H3zM3 10h18M6 15h4',
  sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4',
  book: 'M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z',
  cart: 'M3 4h3l2 11h11l2-8H7M9 19.5a1 1 0 1 0 .01 0M18 19.5a1 1 0 1 0 .01 0',
  truck: 'M2 6h12v10H2zM14 10h4l3 3v3h-7M6 18.5a1.5 1.5 0 1 0 .01 0M17 18.5a1.5 1.5 0 1 0 .01 0',
  stack: 'M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 .01 0',
  arrows: 'M4 8h14l-3-3M20 16H6l3 3',
  gauge: 'M4 17a8 8 0 1 1 16 0M12 17l4-6M6.5 11.5l1 .8M12 9v1M17.5 11.5l-1 .8',
  gamepad: 'M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.5H9A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4zM7 10.5v3M5.5 12h3M15.5 11.5h.01M18 13h.01',
  clinic: 'M4 4h16v16H4zM12 8v8M8 12h8',
};

export function LookIcon({ icon, size = 28 }: { icon: Icon; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[icon]} />
    </svg>
  );
}

const Arrow = () => (
  <svg className="look-arrow" width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><path d="M1 7h18M14 2l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** One tool as a machine: what you hand it, the tool, what you get back, then an everyday comparison. */
function LookRow({ l }: { l: Look }) {
  return (
    <li className="look">
      <div className="look-machine" role="img" aria-label={`${l.name}: you give it ${l.gives.text}, you get back ${l.gets.text}.`}>
        <span className="look-end"><LookIcon icon={l.gives.icon} /><span>{l.gives.text}</span></span>
        <Arrow />
        <span className="look-tool"><LookIcon icon={l.icon} size={30} /><b>{l.name}</b></span>
        <Arrow />
        <span className="look-end"><LookIcon icon={l.gets.icon} /><span>{l.gets.text}</span></span>
      </div>
      <p className="look-like"><b>Like </b><Gloss text={l.like} /></p>
      {l.link && <a className="small look-link" href={l.link.url} target="_blank" rel="noopener noreferrer">{l.link.label}</a>}
    </li>
  );
}

/** The wrong answers for a "what comes out" tap: what other tools give back, never this tool's own. Fixed per tool. */
export function outChoices(l: Look, pool: Look[], n = 3): string[] {
  const seed = [...l.name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const others = [...new Set(pool.map(p => p.gets.text))].filter(t => t !== l.gets.text && t !== l.gives.text);
  const picked: string[] = [];
  for (let i = 0; picked.length < n - 1 && i < others.length; i++) picked.push(others[(seed + i * 7) % others.length]);
  const all = [...new Set(picked)];
  all.splice(seed % (all.length + 1), 0, l.gets.text);
  return all;
}

/**
 * A tool met for the first time, as 1 tap instead of a read: what goes in and the tool are shown, and the player taps
 * what comes out. Any tap shows the answer and the everyday comparison. It does not count toward anything.
 */
export function LookTap({ l, pool }: { l: Look; pool: Look[] }) {
  const [tap, setTap] = useState<string | null>(null);
  const choices = useMemo(() => outChoices(l, pool), [l, pool]);
  const right = tap === l.gets.text;
  return (
    <div className="looktap stack" style={{ gap: 6, padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 12, background: 'var(--page)' }}>
      <div className="row" style={{ gap: 8, alignItems: 'center' }}>
        <span className="chip" style={{ height: 22, padding: '0 8px', fontSize: 12, background: 'var(--blue-surface)', borderColor: 'var(--blue-surface)', color: 'var(--blue-deep)' }}>new</span>
        <LookIcon icon={l.icon} size={22} /><b style={{ fontSize: 15, color: 'var(--ink)' }}>{l.name}</b>
      </div>
      <span className="small" style={{ display: 'flex', gap: 6, alignItems: 'center' }}><LookIcon icon={l.gives.icon} size={18} /><span>Takes {l.gives.text.charAt(0).toLowerCase() + l.gives.text.slice(1)}.{!tap && ' What does it give back?'}</span></span>
      {!tap ? (
        <div className="row" role="group" aria-label={`What ${l.name} gives back`} style={{ gap: 6, flexWrap: 'wrap' }}>
          {choices.map(c => <button key={c} type="button" className="btn btn-quiet" style={{ minHeight: 36, padding: '4px 12px', fontSize: 14, lineHeight: '18px', textAlign: 'left' }} onClick={() => setTap(c)}>{c}</button>)}
        </div>
      ) : (
        <>
          <span className="small" style={{ display: 'flex', gap: 6, alignItems: 'center', color: 'var(--ink)' }}><LookIcon icon={l.gets.icon} size={18} /><span><b>{right ? 'Right: it gives back ' : 'It gives back '}{l.gets.text.charAt(0).toLowerCase() + l.gets.text.slice(1)}.</b></span></span>
          <p className="small" role="status" style={{ margin: 0 }}><b>Like </b><Gloss text={l.like} />{l.link && <> <a className="look-link" href={l.link.url} target="_blank" rel="noopener noreferrer">{l.link.label}</a></>}</p>
        </>
      )}
    </div>
  );
}

/** The tools on the table, pictured, beside the setup. Open on a first meeting, folded on a replay. */
export function LookCard({ looks, open }: { looks: Look[]; open: boolean }) {
  return (
    <details className="lookcard" open={open}>
      <summary><b>Picture it</b><span className="small">: what goes in, what comes out</span></summary>
      <ul className="looks">{looks.map(l => <LookRow key={l.name} l={l} />)}</ul>
    </details>
  );
}
