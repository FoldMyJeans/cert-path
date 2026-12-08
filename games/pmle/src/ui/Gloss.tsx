import { Fragment, useState } from 'react';
import { define, termPattern } from '../content/glossary';

/** Text with each glossary term underlined once. Tap a term for its plain meaning. */
export function Gloss({ text }: { text: string }) {
  // The open term is kept with its text, so a reused Gloss on a new question starts closed.
  const [opened, setOpened] = useState<{ text: string; at: number } | null>(null);
  const open = opened?.text === text ? opened.at : null;
  const setOpen = (f: (o: number | null) => number | null) => { const n = f(open); setOpened(n === null ? null : { text, at: n }); };
  const seen = new Set<string>();
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  termPattern.lastIndex = 0;
  while ((m = termPattern.exec(text))) {
    const word = m[0];
    const key = word.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const at = m.index;
    out.push(text.slice(last, at));
    const i = at;
    out.push(
      <Fragment key={at}>
        <button type="button" className="term" aria-expanded={open === i} onClick={() => setOpen(o => (o === i ? null : i))}>{word}</button>
        {open === i && <span className="def" role="note"> {define(word)} </span>}
      </Fragment>,
    );
    last = at + word.length;
  }
  out.push(text.slice(last));
  return <>{out}</>;
}
