import { Fragment, useEffect, useState } from 'react';
import { define, termPattern } from '../content/glossary';

/**
 * Text with each glossary term underlined once. Tap a term for its plain meaning.
 * With `card`, the text sits inside a tappable option, card or row: the term text then does nothing of its own, so a tap
 * anywhere on the card selects it, and the meaning opens only from the small "i" beside the term.
 */
export function Gloss({ text, card }: { text: string; card?: boolean }) {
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
    if (card) {
      // A click on the "i" opens the meaning and still reaches the card, so the option is picked too (round 2: the "i"
      // ate the click and Check stayed grey). Keys on the "i" stay with it, so Enter opens the meaning only.
      const toggle = () => setOpen(o => (o === i ? null : i));
      out.push(
        <Fragment key={at}>
          <span className="term-wrap"><span className="term term-in-card">{word}</span>
            <span role="button" tabIndex={0} className="term-info" aria-label={`What is ${word}?`} aria-expanded={open === i}
              onClick={toggle} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); toggle(); } }} />{tail}</span>
          {open === i && <span className="def" role="note"> {define(word)} </span>}
        </Fragment>,
      );
      last = at + word.length + tail.length;
      continue;
    }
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
