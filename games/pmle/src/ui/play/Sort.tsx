import { useState, type DragEvent } from 'react';
import { Gloss } from '../Gloss';
import { stableShuffle } from './Order';
import type { PlayProps } from './types';
import './play.css';

type Placed = Record<string, number | null>;

/** The option a sort lands on: null until every card has a bucket, then correct if all are right, else the play's wrong option. */
export function sortPick(items: { id: string; bucket: string }[], buckets: string[], placed: Placed, correct: string, wrong: string): string | null {
  if (items.some(i => placed[i.id] == null)) return null;
  return items.every(i => buckets[placed[i.id]!] === i.bucket) ? correct : wrong;
}

/**
 * Put each card in a bucket: drag it, or tap the name of the box it belongs in. One tap places it. Sorting is the working only: it never
 * picks an option. The player picks the move from the options below it.
 */
export function Sort({ play, qkey }: PlayProps<'sort'>) {
  const cards = stableShuffle(play.items, qkey);
  const [placed, setPlaced] = useState<Placed>(() =>
    Object.fromEntries(play.items.map(i => [i.id, null])));
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const put = (id: string, b: number) => {
    const next = { ...placed, [id]: b };
    setPlaced(next);
    // The card moved to another box: keep the keyboard on it.
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`[data-sort-put="${id}:${b}"]`)?.focus());
  };
  const left = cards.filter(c => placed[c.id] == null).length;
  const card = (c: (typeof cards)[number]) => {
    const at = placed[c.id];
    // One tap on a box name puts the card there. No cycling: every box is its own button, so the keyboard needs Tab then Enter or Space.
    return (
      <div key={c.id} className="sort-card" data-sort-card={c.id} draggable role="group"
        aria-label={`${c.text} (${at == null ? 'not sorted yet' : `in ${play.buckets[at]}`})`}
        onDragStart={e => { setDrag(c.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.id); }}
        onDragEnd={() => { setDrag(null); setOver(null); }}>
        <Gloss text={c.text} card />
        <span className="sort-to">
          {play.buckets.map((name, b) => (
            <button key={name} type="button" className="sort-put" data-here={at === b || undefined} aria-pressed={at === b}
              aria-label={`Put "${c.text}" in ${name}`} data-sort-put={`${c.id}:${b}`} onClick={() => put(c.id, b)}>
              {name}
            </button>
          ))}
        </span>
      </div>
    );
  };
  const zone = (b: number) => ({
    onDragOver: (e: DragEvent) => { e.preventDefault(); setOver(b); },
    onDragLeave: () => setOver(o => (o === b ? null : o)),
    onDrop: (e: DragEvent) => { e.preventDefault(); const id = drag ?? e.dataTransfer.getData('text/plain'); if (id) put(id, b); setDrag(null); setOver(null); },
  });
  return (
    <div className="stack" style={{ gap: 10 }}>
      <p className="lead"><Gloss text={play.prompt} /></p>
      {left > 0 && <div className="sort-pool" role="group" aria-label="Cards to sort">{cards.filter(c => placed[c.id] == null).map(card)}</div>}
      <div className="sort-buckets">
        {play.buckets.map((name, b) => (
          <div key={name} className="sort-bucket" role="group" aria-label={name} data-over={over === b || undefined} {...zone(b)}>
            <span className="sort-name">{name}</span>
            {cards.filter(c => placed[c.id] === b).map(card)}
          </div>
        ))}
      </div>
      <span className="small" aria-live="polite">
        {left > 0 ? `Tap the box each card belongs in, or drag it there. ${left} to go.`
          : 'Every card has a box. Tap another box on a card to move it. Then pick your move below.'}
      </span>
    </div>
  );
}
