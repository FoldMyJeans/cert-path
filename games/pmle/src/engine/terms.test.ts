import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { glossary } from '../content/glossary';
import { newWords } from './terms';

describe('new words', () => {
  const words = newWords(course);
  it('every level brief brings at most 4 new words, each with a definition', () => {
    const over = [...words].filter(([, w]) => w.length > 4).map(([id, w]) => `${id}: ${w.join(', ')}`);
    expect(over).toEqual([]);
    for (const w of words.values()) for (const t of w) expect(glossary[t]).toBeTruthy();
  });
});
