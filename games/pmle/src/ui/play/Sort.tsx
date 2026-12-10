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

/** A tap moves a card to the next bucket, round and round; a card not yet sorted goes to the first. */
export const nextBucket = (at: number | null, n: number): number => (at == null ? 0 : (at + 1) % n);

/**
 * Put each card in a bucket: drag it, or tap it to move it through the buckets. Sorting is the working only: it never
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
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`[data-sort-card="${id}"]`)?.focus());
  };
  const left = cards.filter(c => placed[c.id] == null).length;
  const card = (c: (typeof cards)[number]) => {
    const at = placed[c.id];
    const to = play.buckets[nextBucket(at, play.buckets.length)];
    return (
      <button key={c.id} type="button" className="sort-card" data-sort-card={c.id} draggable
        aria-label={`${c.text} (${at == null ? 'not sorted yet' : `in ${play.buckets[at]}`}). Press to move it to ${to}.`}
        onDragStart={e => { setDrag(c.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.id); }}
        onDragEnd={() => { setDrag(null); setOver(null); }}
        onClick={() => put(c.id, nextBucket(at, play.buckets.length))}>
        <Gloss text={c.text} card />
      </button>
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
        {left > 0 ? `Tap a card to move it to the next box, or drag it. ${left} to go.`
          : 'Every card has a box. Tap one to move it again. Then pick your move below.'}
      </span>
    </div>
  );
}
