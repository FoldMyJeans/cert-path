import { describe, expect, it } from 'vitest';
import { termPattern } from '../content/glossary';

const terms = (s: string) => [...s.matchAll(new RegExp(termPattern.source, 'gi'))].map(m => m[1]);

describe('glossary matching', () => {
  it('matches whole words only', () => {
    expect(terms('The backlog grows while Tracking runs')).toEqual([]);
    expect(terms('Pull, then ack the message')).toEqual(['ack']);
  });
  it('matches names with slashes and takes the longest term', () => {
    expect(terms('Grant Pub/Sub Subscriber on it')).toEqual(['Pub/Sub Subscriber']);
  });
  it('does not call BigQuery Data Viewer a Pub/Sub role', () => {
    expect(terms('BigQuery Data Viewer on the dataset')).not.toContain('Viewer');
  });
});
