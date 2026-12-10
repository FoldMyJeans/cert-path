import { useState } from 'react';
import { Gloss } from '../Gloss';
import type { PlayProps } from './types';

/**
 * Drag across a few stops and watch the numbers move before committing. Each stop stands for 1 option, so the
 * player feels the trade off instead of reading about it. Nothing is picked until the slider has been moved.
 */
export function Slider({ play, options, pick, setPick }: PlayProps<'slider'>) {
  const n = play.stops.length;
  const fromPick = play.stops.findIndex(s => s.option === pick);
  const [at, setAt] = useState(fromPick >= 0 ? fromPick : Math.min(Math.max(play.start ?? 0, 0), n - 1));
  const [moved, setMoved] = useState(fromPick >= 0);
  const stop = play.stops[at];
  const set = (i: number) => { setAt(i); setPick(play.stops[i].option ?? null); };
  const name = options.find(o => o.id === stop.option)?.label;
  const elsewhere = !!pick && pick !== stop.option;
  return (
    <div className="stack" style={{ gap: 10 }}>
      <p className="lead"><Gloss text={play.prompt} /></p>
      <label className="stack" style={{ gap: 4 }}>
        <span className="small">{play.label}: <b style={{ color: 'var(--ink)' }}>{stop.value}</b></span>
        <input type="range" min={0} max={n - 1} step={1} value={at} aria-valuetext={`${stop.value}. ${stop.readout.map(r => `${r.label} ${r.value}`).join('. ')}`}
          onChange={e => { setMoved(true); set(Number(e.target.value)); }} style={{ width: '100%' }} />
        <span className="row small" aria-hidden style={{ justifyContent: 'space-between' }}>{play.stops.map(s => <span key={s.value}>{s.value}</span>)}</span>
      </label>
      <table className="small" style={{ borderCollapse: 'collapse', width: '100%', tableLayout: 'fixed' }} aria-live="polite">
        <tbody>
          {stop.readout.map(r => (
            <tr key={r.label} style={{ borderTop: '1px solid var(--line)' }}>
              <td style={{ padding: '6px 0', width: '42%', verticalAlign: 'top' }}>{r.label}</td>
              {/* A short value stays on one line; a long one wraps inside the panel instead of pushing it wider. */}
              <td style={{ padding: '6px 0', textAlign: 'right', whiteSpace: r.value.length <= 14 ? 'nowrap' : 'normal', overflowWrap: 'anywhere', paddingLeft: 12, fontWeight: 800, color: 'var(--ink)' }}>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <span className="small">{elsewhere ? 'You picked a different move below.' : !moved ? 'Move the slider to pick.' : name ? <>You are on: <b>{name}</b></> : 'No move on the table stops here. Try another spot.'}</span>
    </div>
  );
}
