import { useState } from 'react';
import { Gloss } from '../Gloss';
import type { PlayProps } from './types';
import './play.css';

/** A stable shuffle: the same key always gives the same order, so a reload shows the same puzzle. */
export function stableShuffle<T>(items: T[], key: string): T[] {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Blocks to start from: shuffled by key, and never already in the right order. */
export function startOrder(ids: string[], answer: string[], key: string): string[] {
  const s = stableShuffle(ids, key);
  return s.join('|') === answer.join('|') ? [...s.slice(1), s[0]] : s;
}

/** The option an order lands on: the right order is the correct option, any other is the play's wrong option. */
export const orderPick = (seq: string[], answer: string[], correct: string, wrong: string): string =>
  seq.join('|') === answer.join('|') ? correct : wrong;

/**
 * Put the steps in order: drag a block, or move it with its up and down buttons. The blocks start shuffled and
 * never solved. Nothing is picked until the player moves a block or says the order stands.
 */
export function Order({ play, pick, setPick, qkey, correct }: PlayProps<'order'>) {
  const ids = play.blocks.map(b => b.id);
  const decided = pick === correct || pick === play.wrong;
  const [seq, setSeq] = useState(() => (pick === correct ? play.answer : startOrder(ids, play.answer, qkey)));
  const [touched, setTouched] = useState(decided);
  const [drag, setDrag] = useState<number | null>(null);
  const text = (id: string) => play.blocks.find(b => b.id === id)!.text;
  const commit = (next: string[]) => { setSeq(next); setTouched(true); setPick(orderPick(next, play.answer, correct, play.wrong)); };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= seq.length || from === to) return;
    const next = [...seq];
    const [b] = next.splice(from, 1);
    next.splice(to, 0, b);
    commit(next);
    // Keep focus on the block that moved, so the keyboard player can keep moving it.
    // At the top or bottom that arrow is disabled, so the other one takes the focus.
    const way = from < to ? 'down' : 'up', back = from < to ? 'up' : 'down';
    const atEdge = from < to ? to === seq.length - 1 : to === 0;
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`[data-order-move="${b}-${atEdge ? back : way}"]`)?.focus());
  };
  const elsewhere = !!pick && !decided;
  return (
    <div className="stack" style={{ gap: 10 }}>
      <p className="lead"><Gloss text={play.prompt} /></p>
      <ol className="order" aria-label="Steps, first to last">
        {seq.map((id, i) => (
          <li key={id} className="order-block" draggable data-drag={drag === i || undefined}
            onDragStart={e => { setDrag(i); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); }}
            onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
            onDrop={e => { e.preventDefault(); if (drag !== null) move(drag, i); setDrag(null); }}
            onDragEnd={() => setDrag(null)}>
            <span className="order-num" aria-hidden>{i + 1}</span>
            <span className="order-text"><Gloss text={text(id)} /></span>
            <span className="order-moves">
              <button type="button" className="iconbtn" data-order-move={`${id}-up`} disabled={i === 0} aria-label={`Move up: ${text(id)}`} onClick={() => move(i, i - 1)}>↑</button>
              <button type="button" className="iconbtn" data-order-move={`${id}-down`} disabled={i === seq.length - 1} aria-label={`Move down: ${text(id)}`} onClick={() => move(i, i + 1)}>↓</button>
            </span>
          </li>
        ))}
      </ol>
      <span className="small" aria-live="polite">
        {elsewhere ? 'You picked a different move below.'
          : touched ? <>Your order is set. Move a block again to change it, or run it.</>
          : <>Drag a block, or use its arrows, to put the steps in order. <button type="button" className="linkbtn" onClick={() => commit(seq)}>Keep this order</button></>}
      </span>
    </div>
  );
}
