import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { glossary } from '../content/glossary';
import { newWords } from './terms';

describe('new words', () => {
  const words = newWords(course);
  // Was 4. The owner's rule that every term an option relies on is taught in the scene first (teachingindex.test.ts)
  // moves those terms into the brief, so the cap is 8. Lower it again if levels are split.
  it('every level brief brings at most 8 new words, each with a definition', () => {
    const over = [...words].filter(([, w]) => w.length > 8).map(([id, w]) => `${id}: ${w.join(', ')}`);
    expect(over).toEqual([]);
    for (const w of words.values()) for (const t of w) expect(glossary[t]).toBeTruthy();
  });
});
