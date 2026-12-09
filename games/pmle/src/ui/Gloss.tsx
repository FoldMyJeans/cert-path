import { Fragment, useEffect, useState } from 'react';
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
    // Punctuation right after a term stays on its line, so a full stop never wraps alone.
    const tail = /^[.,;:!?)]+/.exec(text.slice(at + word.length))?.[0] ?? '';
    out.push(
      <Fragment key={at}>
        <span className="term-wrap"><button type="button" className="term" aria-expanded={open === i} onClick={() => setOpen(o => (o === i ? null : i))}>{word}</button>{tail}</span>
        {open === i && <span className="def" role="note"> {define(word)} </span>}
      </Fragment>,
    );
    last = at + word.length + tail.length;
  }
  out.push(text.slice(last));
  return <>{out}</>;
}

/**
 * One underline per term per screen: the first time a term appears, top to bottom, it can be tapped for its meaning;
 * later mentions on the same screen read as plain words. Watches the page, so it follows every step change.
 */
export function useOneUnderlinePerScreen() {
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      const seen = new Set<string>();
      document.querySelectorAll<HTMLButtonElement>('main button.term, dialog button.term').forEach(b => {
        const k = (b.textContent ?? '').trim().toLowerCase();
        const repeat = seen.has(k) && b.getAttribute('aria-expanded') !== 'true';
        seen.add(k);
        if (repeat) { b.dataset.repeat = ''; b.tabIndex = -1; } else if ('repeat' in b.dataset) { delete b.dataset.repeat; b.removeAttribute('tabindex'); }
      });
    };
    const obs = new MutationObserver(() => { if (!raf) raf = window.setTimeout(run, 0); });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    run();
    return () => { obs.disconnect(); if (raf) clearTimeout(raf); };
  }, []);
}
