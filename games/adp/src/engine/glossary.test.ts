import { describe, expect, it } from 'vitest';
import { termPattern } from '../content/glossary';

const terms = (s: string) => [...s.matchAll(new RegExp(termPattern.source, 'gi'))].map(m => m[1]);

describe('glossary matching', () => {
  it('matches whole words only', () => {
    expect(terms('The tables were reloaded')).toEqual([]);
    expect(terms('Load the CSV into a table')).toEqual(['Load', 'CSV', 'table']);
  });
  it('takes the longest term', () => {
    expect(terms('Use BigQuery Data Transfer Service')).toEqual(['BigQuery Data Transfer Service']);
    expect(terms('Grant BigQuery Data Viewer on it')).toEqual(['BigQuery Data Viewer']);
  });
});
