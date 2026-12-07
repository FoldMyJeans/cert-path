import { Fragment, useState } from 'react';
import { define, termPattern } from '../content/glossary';

/** Text with each glossary term underlined once. Tap a term for its plain meaning. */
export function Gloss({ text }: { text: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const seen = new Set<string>();
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  termPattern.lastIndex = 0;
  while ((m = termPattern.exec(text))) {
    const word = m[0];
    const key = word.toLowerCase();
    // An idiom is not a term: "for the record" is Ines speaking, not a row of data.
    if (key === 'record' && /for the $/i.test(text.slice(Math.max(0, m.index - 8), m.index))) continue;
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
