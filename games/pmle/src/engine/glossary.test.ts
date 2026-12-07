import { describe, expect, it } from 'vitest';
import { termPattern } from '../content/glossary';

const terms = (s: string) => [...s.matchAll(new RegExp(termPattern.source, 'gi'))].map(m => m[1]);

describe('glossary matching', () => {
  it('matches whole words only', () => {
    expect(terms('The models were retrained')).toEqual([]);
    expect(terms('The model learns the label from each example')).toEqual(['model', 'label', 'example']);
  });
  it('takes the longest term', () => {
    expect(terms('Keep held back rows out of it')).toEqual(['held back rows']);
  });
});
