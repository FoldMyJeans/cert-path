import { Gloss } from '../Gloss';
import type { PlayProps } from './types';

/**
 * Spot the fault. The rows are parts of a system, or lines of a report, that could each be the problem; the player
 * taps the one they think it is. Each row stands for the move that fixes it, so the pick is still 1 of the options.
 * The rows are radios, so Tab reaches the group and the arrow keys move between rows.
 */
export function Spot({ play, options, pick, setPick, qkey }: PlayProps<'spot'>) {
  const at = play.items.find(i => i.option === pick);
  const name = options.find(o => o.id === pick)?.label;
  return (
    <div className="stack" style={{ gap: 10 }}>
      <p className="lead"><Gloss text={play.prompt} /></p>
      <div className="stack" role="radiogroup" aria-label="Tap the part at fault" style={{ gap: 0, border: '1px solid var(--line-strong)', borderRadius: 14, overflow: 'hidden' }}>
        {play.items.map((it, i) => {
          const on = at?.id === it.id;
          // A label around a radio, not a button: a row's text can hold glossary buttons, and a button may not sit in a button.
          return (
            <label key={it.id} style={{ position: 'relative', display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 14px', minHeight: 48, borderTop: i ? '1px solid var(--line)' : 0,
              background: on ? 'var(--red-surface)' : 'var(--card)', boxShadow: on ? 'inset 4px 0 0 var(--red-text)' : undefined, cursor: 'pointer', fontSize: 16, lineHeight: '22px', color: 'var(--ink)', fontWeight: on ? 750 : 550 }}>
              <input type="radio" name={`spot-${qkey}`} checked={on} onChange={() => setPick(it.option)}
                style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} onFocus={e => e.currentTarget.parentElement?.style.setProperty('outline', '2px solid var(--blue)')} onBlur={e => e.currentTarget.parentElement?.style.removeProperty('outline')} />
              <span aria-hidden style={{ flex: 'none', width: 22, height: 22, borderRadius: 6, border: `2px solid ${on ? 'var(--red-text)' : 'var(--line-strong)'}`, background: on ? 'var(--red-text)' : 'transparent', color: '#fff', fontSize: 14, lineHeight: '18px', textAlign: 'center', fontWeight: 800 }}>{on ? '!' : ''}</span>
              <span><Gloss text={it.text} /></span>
            </label>
          );
        })}
      </div>
      <span className="small" aria-live="polite">{pick && !at ? 'You picked a different move below.' : at && name ? <>The move that fixes that: <b>{name}</b></> : 'Tap the row you think is at fault.'}</span>
    </div>
  );
}
